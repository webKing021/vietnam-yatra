import { BUILT_IN_DATE, builtInPerHome, decimalsOf } from './currency';
import { digits, type Lang } from './language';

/** An exchange rate: how much local money one unit of the home currency buys, and its day. */
export interface Rate {
  perHome: number;
  /** YYYY-MM-DD */
  date: string;
}

/** The rate a phone uses until it has once reached the rate service. */
export function builtInRate(home: string, local: string): Rate {
  return { perHome: builtInPerHome(home, local), date: BUILT_IN_DATE };
}

/** A rate this many times away from the built-in one is a mistake, not a real rate. */
const FAR_OFF = 3;

export function isSensibleRate(perHome: number, home: string, local: string): boolean {
  const usual = builtInPerHome(home, local);
  return Number.isFinite(perHome) && perHome >= usual / FAR_OFF && perHome <= usual * FAR_OFF;
}

export interface Note {
  value: number;
  gu: string;
  en: string;
  /** The English words for a family that doesn't count in lakhs. */
  plain?: string;
  /** Real size of the polymer note. Larger values are larger notes. */
  widthMm: number;
  heightMm: number;
  /** Close to the real note's colour. Sources name these colours differently, so it's a guide. */
  paper: string;
  ink: string;
}

export const NOTES: readonly Note[] = [
  {
    value: 10_000,
    gu: 'દસ હજાર',
    en: '10 thousand',
    widthMm: 132,
    heightMm: 60,
    paper: '#E6CF85',
    ink: '#3F2F04',
  },
  {
    value: 20_000,
    gu: 'વીસ હજાર',
    en: '20 thousand',
    widthMm: 136,
    heightMm: 65,
    paper: '#A9CBE8',
    ink: '#0F2F52',
  },
  {
    value: 50_000,
    gu: 'પચાસ હજાર',
    en: '50 thousand',
    widthMm: 140,
    heightMm: 65,
    paper: '#E6B4C4',
    ink: '#541B31',
  },
  {
    value: 100_000,
    gu: 'એક લાખ',
    en: '1 lakh',
    plain: '100 thousand',
    widthMm: 144,
    heightMm: 65,
    paper: '#BBD69A',
    ink: '#223C0D',
  },
  {
    value: 200_000,
    gu: 'બે લાખ',
    en: '2 lakh',
    plain: '200 thousand',
    widthMm: 148,
    heightMm: 65,
    paper: '#EAAC8E',
    ink: '#52200D',
  },
  {
    value: 500_000,
    gu: 'પાંચ લાખ',
    en: '5 lakh',
    plain: '500 thousand',
    widthMm: 152,
    heightMm: 65,
    paper: '#8FD0D4',
    ink: '#07363B',
  },
];

export const LARGEST_NOTE_MM = 152;

/** Rounds to what a price in this currency can be: whole rupees, or cents of a euro. */
export function roundMoney(amount: number, code: string): number {
  return Number(amount.toFixed(decimalsOf(code)));
}

/** Local money in the home currency. */
export function toHome(local: number, rate: Rate, home: string): number {
  return roundMoney(local / rate.perHome, home);
}

/** Vietnamese prices use dots between thousands, like 500.000 */
export function formatDong(dong: number): string {
  return String(dong).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Money the way its own country writes it: ₹1,25,000 for rupees, 500.000 đ for dong, and
 * €12.50 for euros. Gujarati gets Gujarati digits, except in dong, which matches the price tags.
 */
export function formatMoney(amount: number, code: string, lang: Lang): string {
  if (code === 'VND') return `${formatDong(Math.round(amount))} đ`;
  const rounded = roundMoney(amount, code);
  const places = Number.isInteger(rounded) ? 0 : 2;
  const shown = new Intl.NumberFormat(code === 'INR' ? 'en-IN' : 'en', {
    style: 'currency',
    currency: code,
    minimumFractionDigits: places,
    maximumFractionDigits: places,
  }).format(rounded);
  return digits(lang, shown);
}

/** The countries that count in lakhs and crores. */
const LAKH_CURRENCIES: readonly string[] = ['INR', 'NPR', 'BDT', 'PKR'];

export function countsInLakhs(home: string): boolean {
  return LAKH_CURRENCIES.includes(home);
}

const THOUSAND = 1_000;
const LAKH = 100_000;
const CRORE = 10_000_000;

/** Up to two decimals, with no trailing zeros: 1.5, 12.25, 3 */
function decimal(value: number): string {
  return String(Number(value.toFixed(2)));
}

/**
 * Dong in the words people count in: 25 thousand, 1.5 lakh and 1.2 crore for a family from
 * India, or 150 thousand and 12 million for others. Gujarati always counts in lakhs.
 */
export function dongInWords(dong: number, lang: Lang, lakhs = true): string {
  const gu = lang === 'gu';
  if (!gu && !lakhs) {
    if (dong >= 999_500) return `${decimal(Math.round(dong / 10_000) / 100)} million dong`;
    if (dong >= THOUSAND) return `${decimal(Math.round(dong / 100) / 10)} thousand dong`;
    return `${dong} dong`;
  }
  // Rounded first, so 99.950 counts as 1 lakh rather than 100 thousand.
  if (dong >= CRORE - 50_000) {
    const crore = decimal(Math.round(dong / 100_000) / 100);
    return gu ? `${digits(lang, crore)} કરોડ ડોંગ` : `${crore} crore dong`;
  }
  if (dong >= LAKH - 500) {
    const lakh = decimal(Math.round(dong / 1_000) / 100);
    return gu ? `${digits(lang, lakh)} લાખ ડોંગ` : `${lakh} lakh dong`;
  }
  if (dong >= THOUSAND) {
    const thousand = decimal(Math.round(dong / 100) / 10);
    return gu ? `${digits(lang, thousand)} હજાર ડોંગ` : `${thousand} thousand dong`;
  }
  return gu ? `${digits(lang, dong)} ડોંગ` : `${dong} dong`;
}

/** Nothing in Vietnam costs less than this, so a smaller number is a typing mistake. */
export const LOWEST_PRICE = 1_000;

/** 999.999.999 dong, more than any price on a trip. */
const LONGEST_PRICE = 9;

export type PadKey =
  '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '000' | '.' | 'delete';

/**
 * What the price pad holds after a key press: digits with no leading zero, and for currencies
 * with cents, one point with up to two digits after it.
 */
export function pressKey(typed: string, key: PadKey): string {
  if (key === 'delete') return typed.slice(0, -1);
  if (key === '.') return typed.includes('.') ? typed : `${typed || '0'}.`;
  if (typed.includes('.')) return /\.\d\d$/.test(typed) || key === '000' ? typed : typed + key;
  const next = typed + key;
  if (/^0/.test(next)) return typed;
  return next.length > LONGEST_PRICE ? typed : next;
}

/** A price from the address, such as /show/price?d=150000, if it is a real one. */
export function readPrice(value: string | undefined): number | undefined {
  if (value === undefined || !/^[1-9]\d{0,8}$/.test(value)) return undefined;
  const dong = Number(value);
  return dong >= LOWEST_PRICE ? dong : undefined;
}
