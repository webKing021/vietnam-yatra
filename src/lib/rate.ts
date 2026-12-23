import { isSensibleRate, type Rate } from './money';

/**
 * Where the phones get the live rate: Currency API, a free, open-source rate service with no
 * key, no account and no usage limit, whose data is public domain. It publishes one small file
 * of rates a day for each currency. The project runs two copies of it and asks apps to fall
 * back to the second when the first doesn't answer. See docs/RESEARCH.md.
 */
export function rateAddresses(home: string): string[] {
  const file = `v1/currencies/${home.toLowerCase()}.min.json`;
  return [
    `https://latest.currency-api.pages.dev/${file}`,
    `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/${file}`,
  ];
}

/** A phone asks again once its rate is this old, whenever it has internet. */
export const CHECK_EVERY_MS = 60 * 60 * 1000;

/** Older than this, the Money screen says the rate may be out of date. */
export const OLD_AFTER_DAYS = 3;

/** Reads the rate service's answer: { "date": "2026-11-08", "inr": { "vnd": 272.24, ... } } */
export function readRateFile(file: unknown, home: string, local: string): Rate | undefined {
  if (typeof file !== 'object' || file === null) return undefined;
  const { date, [home.toLowerCase()]: rates } = file as Record<string, unknown>;
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return undefined;
  if (typeof rates !== 'object' || rates === null) return undefined;
  const perHome = (rates as Record<string, unknown>)[local.toLowerCase()];
  if (typeof perHome !== 'number' || !isSensibleRate(perHome, home, local)) return undefined;
  return { perHome, date };
}

/** The rate as kept on the phone: for which currencies, and when the phone last got it. */
export interface SavedRate extends Rate {
  home: string;
  local: string;
  checkedAt: number;
}

export function readSavedRate(saved: unknown): SavedRate | undefined {
  if (typeof saved !== 'object' || saved === null) return undefined;
  const { perHome, date, home, local, checkedAt } = saved as Record<string, unknown>;
  if (typeof home !== 'string' || typeof local !== 'string') return undefined;
  const rate = readRateFile(
    { date, [home.toLowerCase()]: { [local.toLowerCase()]: perHome } },
    home,
    local,
  );
  return rate && typeof checkedAt === 'number' && Number.isFinite(checkedAt)
    ? { ...rate, home, local, checkedAt }
    : undefined;
}

/** Whether the phone should ask the service again. */
export function dueForCheck(checkedAt: number | undefined, now: number): boolean {
  return checkedAt === undefined || now - checkedAt >= CHECK_EVERY_MS || now < checkedAt;
}

/**
 * How fresh the rate on the screen is.
 * - live: the phone got it from the service within the last day.
 * - old: got longer ago, or the built-in rate. `days` is how old the rate itself is.
 */
export type Freshness =
  { kind: 'live'; minutes: number } | { kind: 'old'; days: number; outOfDate: boolean };

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

function daysSince(date: string, now: number): number {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  return Math.max(0, Math.floor((now - Date.UTC(year, month - 1, day)) / DAY));
}

export function freshness(rate: Rate, checkedAt: number | undefined, now: number): Freshness {
  // The screen's clock ticks once a minute, so it can be a moment behind the check.
  if (checkedAt !== undefined && now - checkedAt < DAY) {
    return { kind: 'live', minutes: Math.max(0, Math.floor((now - checkedAt) / MINUTE)) };
  }
  const days = daysSince(rate.date, now);
  return { kind: 'old', days, outOfDate: days > OLD_AFTER_DAYS };
}
