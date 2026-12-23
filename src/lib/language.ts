import { guDigits } from './gujarati';

/** The languages the app's own words come in. The Vietnamese on the cards never changes. */
export type Lang = 'en' | 'gu';

/** The same words in both languages. */
export interface Words<T = string> {
  gu: T;
  en: T;
}

export function pick<T>(lang: Lang, words: Words<T>): T {
  return lang === 'gu' ? words.gu : words.en;
}

/** Gujarati digits for Gujarati, ordinary digits for English. */
export function digits(lang: Lang, value: string | number): string {
  return lang === 'gu' ? guDigits(value) : String(value);
}

/** Example: 4 nights, or ૪ રાત */
export function nights(lang: Lang, count: number): string {
  if (lang === 'gu') return `${guDigits(count)} રાત`;
  return count === 1 ? '1 night' : `${count} nights`;
}
