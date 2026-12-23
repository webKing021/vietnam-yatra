import { readFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, resolve, sep } from 'node:path';
import { expect, type BrowserContext, type Page } from '@playwright/test';
import { test } from './fixtures';
import { waitForOfflineCopy, waitForWaitingUpdate } from './helpers';

// A new version never reloads the screen while someone is using it.
// It switches in when the app goes into the background, or when the app is next opened.

const DIST = resolve('dist');

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
};

/** Serves the built app, and can pretend that a second version has been released. */
class AppServer {
  release: 'first' | 'second' = 'first';
  private server: Server | undefined;

  async start(): Promise<string> {
    this.server = createServer((request, response) => {
      void this.serve(request.url ?? '/').then(({ type, body }) => {
        response.writeHead(200, { 'content-type': type, 'cache-control': 'no-cache' });
        response.end(body);
      });
    });
    await new Promise<void>((done) => this.server?.listen(0, 'localhost', done));
    return `http://localhost:${(this.server.address() as AddressInfo).port}`;
  }

  async stop(): Promise<void> {
    await new Promise((done) => this.server?.close(done));
  }

  private async serve(url: string): Promise<{ type: string; body: Buffer | string }> {
    const path = decodeURIComponent(new URL(url, 'http://localhost').pathname);
    let file = join(DIST, path);
    if (!file.startsWith(DIST + sep) || extname(file) === '') file = join(DIST, 'index.html');

    let body: Buffer | string = await readFile(file).catch(() =>
      readFile(join(DIST, 'index.html')),
    );
    if (this.release === 'second') {
      // The second version marks its page, and its offline helper lists that changed page.
      if (file.endsWith('index.html')) {
        body = body.toString().replace('<head>', '<head><meta name="release" content="second">');
      }
      if (file.endsWith('sw.js')) {
        body = body.toString().replace('url:"index.html",revision:"', '$&second-');
      }
    }
    return { type: TYPES[extname(file)] ?? 'application/octet-stream', body };
  }
}

async function releaseSecondVersion(server: AppServer, page: Page): Promise<void> {
  server.release = 'second';
  await waitForWaitingUpdate(page);
}

async function putAppInBackground(page: Page): Promise<void> {
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

/** Notices when the page asks the waiting version to take over, even if it reloads straight after. */
async function watchSwitchRequest(page: Page): Promise<{ asked: Promise<void> }> {
  let asked = () => {};
  const askedToSwitch = new Promise<void>((done) => (asked = done));
  await page.exposeFunction('reportSwitchRequest', () => asked());
  await page.addInitScript(() => {
    const send = ServiceWorker.prototype.postMessage;
    ServiceWorker.prototype.postMessage = function (this: ServiceWorker, ...message: unknown[]) {
      if ((message[0] as { type?: string } | undefined)?.type === 'SKIP_WAITING') {
        void (window as unknown as { reportSwitchRequest(): Promise<void> }).reportSwitchRequest();
      }
      return (send as (...args: unknown[]) => void).apply(this, message);
    };
  });
  return { asked: askedToSwitch };
}

interface WorkerVersion {
  versionId: string;
  status: string;
}

/**
 * Chrome lets the waiting version take over only once the old background worker is idle,
 * and it never counts a worker as idle while a debugger is attached. Playwright attaches one
 * to every worker, so about one run in three got stuck here for good, though the app had
 * asked to switch. On a phone nothing is attached, and the switch happens at once.
 * This puts the old worker to sleep, as a phone would, if a version is still waiting.
 * WebKit doesn't need it.
 */
async function letOldWorkerSleep(context: BrowserContext, page: Page): Promise<void> {
  const chrome = await context.newCDPSession(page);
  const versions = new Map<string, WorkerVersion>();
  chrome.on('ServiceWorker.workerVersionUpdated', ({ versions: updated }) => {
    for (const version of updated as WorkerVersion[]) versions.set(version.versionId, version);
  });
  await chrome.send('ServiceWorker.enable');
  await expect.poll(() => versions.size).toBeGreaterThan(0);

  const all = [...versions.values()];
  const old = all.find((version) => version.status === 'activated');
  if (old && all.some((version) => version.status === 'installed')) {
    await chrome.send('ServiceWorker.stopWorker', { versionId: old.versionId });
  }
  await chrome.detach();
}

test.describe('updates', () => {
  test.describe.configure({ mode: 'serial' });

  const server = new AppServer();
  let base = '';

  test.beforeAll(async () => {
    base = await server.start();
  });

  test.afterAll(async () => {
    await server.stop();
  });

  test.beforeEach(() => {
    server.release = 'first';
  });

  test('a new version waits while a card is shown, then switches in the background', async ({
    page,
  }) => {
    await page.goto(`${base}/show/vegetarian`);
    await waitForOfflineCopy(page);

    await releaseSecondVersion(server, page);
    // The card stays exactly as it was, with no reload.
    await expect(page.locator('meta[name="release"]')).toHaveCount(0);
    await expect(page.locator('.fullcard__vi')).toBeVisible();

    await putAppInBackground(page);
    await expect(page.locator('meta[name="release"]')).toHaveAttribute('content', 'second');
    await expect(page).toHaveURL(`${base}/show/vegetarian`);
    await expect(page.locator('.fullcard__vi')).toBeVisible();
  });

  test('a waiting version is used as soon as the app is opened again', async ({
    context,
    browserName,
  }) => {
    const first = await context.newPage();
    await first.goto(`${base}/manage`);
    await waitForOfflineCopy(first);

    await releaseSecondVersion(server, first);
    await expect(first.locator('.row', { hasText: 'New version' })).toBeVisible();

    // The phone still has the first copy running, as an iPhone often does in the background.
    const second = await context.newPage();
    const switchRequest = await watchSwitchRequest(second);
    await second.goto(`${base}/`);

    // The app asks for the new version as soon as it opens, without waiting for anything.
    await switchRequest.asked;
    const newVersion = second.locator('meta[name="release"]');
    if (browserName === 'chromium') {
      // The old worker can wake again to serve this page, so it may need more than one nudge.
      await expect(async () => {
        await letOldWorkerSleep(context, second);
        await expect(newVersion).toHaveAttribute('content', 'second', { timeout: 1000 });
      }).toPass({ timeout: 10_000 });
    }
    await expect(newVersion).toHaveAttribute('content', 'second');
  });
});
