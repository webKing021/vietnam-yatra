import type { Page } from '@playwright/test';

/** Waits until this phone holds the full offline copy and the app runs from it. */
export async function waitForOfflineCopy(page: Page): Promise<void> {
  // Resolves once every file is saved, because the helper only activates after that.
  await page.evaluate(() => navigator.serviceWorker.ready);
  // waitForFunction needs a plain true or false. An async function would pass at once.
  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
}

/** Waits until a newer version has fully downloaded and is waiting to switch in. */
export async function waitForWaitingUpdate(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    await registration?.update();
    while (!registration?.waiting) await new Promise((done) => setTimeout(done, 100));
  });
}

/** Opens the app as a phone already switched to Gujarati. */
export async function useGujarati(page: Page): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('yatra.language', 'gu'));
}

/** Reads the width and height stored in a PNG file's header. */
export function pngSize(png: Buffer): { width: number; height: number } {
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

/** How far the screen scrolls sideways. Nothing should. */
export function sidewaysOverflow(page: Page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

/**
 * Visible words on the screen that match the pattern, leaving out the Vietnamese and the
 * language switch, which stay the same in both languages. Labels read aloud count too.
 */
export function wordsMatching(page: Page, pattern: RegExp) {
  return page.evaluate((source) => {
    const match = new RegExp(source);
    const skip = (element: Element | null) =>
      !element || element.closest('[lang="vi"], .lang-switch, .verbatim') !== null;
    const found: string[] = [];

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      const text = node.textContent?.trim() ?? '';
      if (!text || skip(parent) || parent?.getClientRects().length === 0) continue;
      if (match.test(text)) found.push(text);
    }

    for (const element of document.querySelectorAll('[aria-label]')) {
      const label = element.getAttribute('aria-label') ?? '';
      if (!skip(element) && match.test(label)) found.push(`label: ${label}`);
    }
    return found;
  }, pattern.source);
}
