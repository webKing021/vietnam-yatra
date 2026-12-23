import preact from '@preact/preset-vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    preact(),
    VitePWA({
      // The app waits for a safe moment to switch to a new version. See src/pwa.ts.
      registerType: 'prompt',
      injectRegister: false,
      // Icons come from public/icon.svg, using pwa-assets.config.ts.
      pwaAssets: { config: true },
      manifest: {
        name: 'યાત્રા',
        short_name: 'યાત્રા',
        description:
          'An offline trip planner for the whole family, in English and Gujarati, with a guide to Vietnam',
        lang: 'gu',
        dir: 'ltr',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#fce9c6',
        background_color: '#fbf6ec',
        categories: ['travel'],
      },
      workbox: {
        // Everything the app needs is saved on the phone, including every font.
        // Only .woff2 fonts are saved, because every current phone reads them.
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,ico,txt}'],
        // Any address, such as a card opened from a link, opens the app offline.
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        // The first visit is ready offline without reopening the app.
        clientsClaim: true,
      },
    }),
  ],
});
