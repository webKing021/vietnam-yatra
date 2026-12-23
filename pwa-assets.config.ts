import { defineConfig, minimal2023Preset as preset } from '@vite-pwa/assets-generator/config';

// Makes the Android and iPhone icons from public/icon.svg at every build.
// The drawing already fills its square, so no padding or white border is added.
const fill = { background: '#F0A81C', fit: 'contain' } as const;

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...preset,
    transparent: { ...preset.transparent, padding: 0 },
    maskable: { ...preset.maskable, padding: 0, resizeOptions: fill },
    apple: { ...preset.apple, padding: 0, resizeOptions: fill },
  },
  images: ['public/icon.svg'],
});
