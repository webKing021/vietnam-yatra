import type { ComponentChildren } from 'preact';
import { digits, pick, type Lang, type Words } from '../lib/language';
import { morph } from '../lib/morph';
import { language, setLanguage } from '../state/language';

/** Shows the words in the language chosen on this phone. */
export function T({ gu, en }: Words<ComponentChildren>) {
  return <>{pick(language.value, { gu, en })}</>;
}

/** The same choice, for places that need plain text, such as labels read aloud. */
export function t(words: Words): string {
  return pick(language.value, words);
}

/** Gujarati digits in Gujarati, ordinary digits in English. */
export function n(value: string | number): string {
  return digits(language.value, value);
}

export function Vi({ children }: { children: ComponentChildren }) {
  return (
    <span class="vi" lang="vi">
      {children}
    </span>
  );
}

const SWITCH_TO: Record<Lang, { lang: Lang; label: string; mark: string }> = {
  en: { lang: 'gu', label: 'ગુજરાતી', mark: 'અ' },
  gu: { lang: 'en', label: 'English', mark: 'A' },
};

/**
 * One tap changes every screen. The button is written in the language it switches to,
 * so someone who reads only ગુજરાતી finds it without reading any English.
 */
export function LanguageSwitch() {
  const target = SWITCH_TO[language.value];
  return (
    <button
      type="button"
      class="lang-switch"
      lang={target.lang}
      onClick={() => morph(() => setLanguage(target.lang))}
    >
      <span class="lang-switch__mark" aria-hidden="true">
        {target.mark}
      </span>
      {target.label}
    </button>
  );
}
