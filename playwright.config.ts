import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/test';

// Every test runs as two phones:
// - android: the Chrome already installed on this PC, at Android phone size.
// - iphone: Playwright's WebKit, the engine inside iPhone Safari. It is close, not identical,
//   so the real iPhone stays the final check.
export const phones: PlaywrightTestConfig = {
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'list',
  projects: [
    {
      name: 'android',
      use: {
        channel: 'chrome',
        viewport: { width: 412, height: 915 },
        deviceScaleFactor: 2,
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: 'iphone',
      use: { ...devices['iPhone 15'] },
    },
  ],
};

// Runs against the production build on this PC.
export default defineConfig({
  ...phones,
  webServer: {
    command: 'node node_modules/vite/bin/vite.js preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
  },
  use: {
    baseURL: 'http://localhost:4173',
    locale: 'gu-IN',
  },
});
