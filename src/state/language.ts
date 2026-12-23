import { effect, signal } from '@preact/signals';
import type { Lang } from '../lib/language';

const STORAGE_KEY = 'yatra.language';

function readSavedLanguage(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'gu' ? 'gu' : 'en';
  } catch {
    return 'en';
  }
}

/**
 * English, unless this phone has been switched to Gujarati. The choice stays on the phone,
 * offline too.
 */
export const language = signal<Lang>(readSavedLanguage());

export function setLanguage(next: Lang): void {
  language.value = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage can be blocked. The choice still works until the app closes.
  }
}

// The page says which language it is in, so the phone picks the right font and voice.
effect(() => {
  document.documentElement.lang = language.value;
});
