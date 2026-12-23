import { expect } from '@playwright/test';
import { test } from './fixtures';
import { pngSize, waitForOfflineCopy } from './helpers';

// The app installs to the home screen on Android and iPhone.

interface ManifestIcon {
  src: string;
  sizes: string;
  type: string;
  purpose?: string;
}

test('the app details have everything a phone needs to install it', async ({ request }) => {
  const manifest = await (await request.get('/manifest.webmanifest')).json();

  expect(manifest).toMatchObject({
    name: 'યાત્રા',
    short_name: 'યાત્રા',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    lang: 'gu',
  });

  const icons: ManifestIcon[] = manifest.icons;
  expect(icons.some((icon) => icon.sizes === '192x192' && !icon.purpose)).toBe(true);
  expect(icons.some((icon) => icon.sizes === '512x512' && !icon.purpose)).toBe(true);
  expect(icons.some((icon) => icon.purpose === 'maskable')).toBe(true);

  for (const icon of icons) {
    const response = await request.get(`/${icon.src}`);
    expect(response.status(), icon.src).toBe(200);
    expect(response.headers()['content-type'], icon.src).toBe('image/png');
    const [width, height] = icon.sizes.split('x').map(Number);
    expect(pngSize(await response.body()), icon.src).toEqual({ width, height });
  }
});

test('the iPhone home-screen icon and name are set', async ({ page, request }) => {
  await page.goto('/');

  const href = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href');
  expect(href).toBeTruthy();
  const icon = await request.get(href as string);
  expect(icon.status()).toBe(200);
  expect(pngSize(await icon.body())).toEqual({ width: 180, height: 180 });

  await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute(
    'content',
    'યાત્રા',
  );
});

test('Chrome on Android sees the app as installable', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chrome reports installability');

  await page.goto('/');
  await waitForOfflineCopy(page);
  const session = await page.context().newCDPSession(page);
  const { installabilityErrors } = await session.send('Page.getInstallabilityErrors');
  // Test browsers run like a private window, which Chrome never installs from. That is
  // about the test browser, not the app, so it is the one reason left out.
  const reasons = installabilityErrors.map((error) => error.errorId);
  expect(reasons.filter((reason) => reason !== 'in-incognito')).toEqual([]);
});
