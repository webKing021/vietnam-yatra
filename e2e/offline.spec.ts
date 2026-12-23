import { readFileSync, readdirSync } from 'node:fs';
import { expect } from '@playwright/test';
import { test } from './fixtures';
import { useGujarati, waitForOfflineCopy } from './helpers';

// After one visit with internet, the whole app opens in airplane mode.

const SCREENS = [
  { path: '/', selector: '.hero__big', text: /\S/ },
  { path: '/food', selector: '.masthead__title', text: 'Food' },
  { path: '/show', selector: '.masthead__title', text: 'Show' },
  {
    path: '/show/vegetarian',
    selector: '.fullcard__vi',
    text: 'Gia đình chúng tôi ăn chay trường.',
  },
  { path: '/money', selector: '.masthead__title', text: 'Money' },
  { path: '/help', selector: '.masthead__title', text: 'Help' },
];

test('every screen opens in airplane mode after one visit', async ({ page, context }) => {
  await page.goto('/');
  await waitForOfflineCopy(page);
  await context.setOffline(true);

  const failed: string[] = [];
  page.on('requestfailed', (request) => {
    failed.push(`${request.url()}: ${request.failure()?.errorText}`);
  });

  for (const { path, selector, text } of SCREENS) {
    // A fresh load each time, as if the app had been closed and opened again.
    await page.goto(path);
    await expect(page.locator(selector), path).toHaveText(text);

    // Fonts finish loading before moving on, so the next screen doesn't cancel them.
    const broken = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts]
        .filter((face) => face.status === 'error')
        .map((face) => face.family);
    });
    expect(broken, path).toEqual([]);
  }
  expect(failed).toEqual([]);
});

test('all three fonts load in airplane mode', async ({ page, context }) => {
  await useGujarati(page);
  await page.goto('/');
  await waitForOfflineCopy(page);
  await context.setOffline(true);

  // The Show screen uses Gujarati, the poster font and Vietnamese together.
  await page.goto('/show');
  const faces = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].map((face) => ({ family: face.family, status: face.status }));
  });

  const loaded = faces.filter((face) => face.status === 'loaded').map((face) => face.family);
  expect(loaded.join()).toContain('Noto Sans Gujarati');
  expect(loaded.join()).toContain('Shrikhand');
  expect(loaded.join()).toContain('Be Vietnam Pro');
  expect(faces.filter((face) => face.status === 'error')).toEqual([]);
});

test('Manage shows that the phone is ready offline', async ({ page, context }) => {
  await page.goto('/manage');
  await waitForOfflineCopy(page);
  await context.setOffline(true);

  await page.goto('/manage');
  const row = page.locator('.row', { hasText: 'Works offline' });
  await expect(row.locator('.status')).toHaveText('Ready');
  // The rate row's note also says "internet" once the rate is old, so match the row by its name.
  const internet = page.locator('.row', { has: page.getByText('Internet', { exact: true }) });
  await expect(internet.locator('.status')).toHaveText('Off');
});

test('the language switch works in airplane mode and is remembered', async ({ page, context }) => {
  await page.goto('/');
  await waitForOfflineCopy(page);
  await context.setOffline(true);

  await page.goto('/money');
  await page.getByRole('button', { name: 'ગુજરાતી' }).tap();
  await expect(page.locator('.masthead__title')).toHaveText('પૈસા');

  await page.goto('/help');
  await expect(page.locator('.masthead__title')).toHaveText('મદદ');
});

test('the offline copy includes every font file the app uses', () => {
  const worker = readFileSync('dist/sw.js', 'utf8');
  const fonts = readdirSync('dist/assets').filter((name) => name.endsWith('.woff2'));

  expect(fonts.length).toBeGreaterThanOrEqual(9);
  for (const font of fonts) expect(worker, font).toContain(`assets/${font}`);
});
