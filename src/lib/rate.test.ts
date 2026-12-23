import { describe, expect, it } from 'vitest';
import {
  CHECK_EVERY_MS,
  dueForCheck,
  freshness,
  rateAddresses,
  readRateFile,
  readSavedRate,
} from './rate';

const NOON_8_NOV = Date.UTC(2026, 10, 8, 12, 0);
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

describe('the rate file', () => {
  it('reads the rupee to dong rate and its date', () => {
    const file = { date: '2026-11-08', inr: { usd: 0.0113, vnd: 272.24560565 } };
    expect(readRateFile(file, 'INR', 'VND')).toEqual({ perHome: 272.24560565, date: '2026-11-08' });
  });

  it('refuses a file that is broken, or a rate that makes no sense', () => {
    const broken = [
      null,
      'text',
      {},
      { date: '2026-11-08' },
      { date: '2026-11-08', inr: {} },
      { date: '2026-11-08', inr: { vnd: '272' } },
      { date: '8 Nov', inr: { vnd: 272 } },
      { date: '2026-11-08', inr: { vnd: 2.72 } },
      { date: '2026-11-08', inr: { vnd: 27_224 } },
    ];
    for (const file of broken)
      expect(readRateFile(file, 'INR', 'VND'), JSON.stringify(file)).toBeUndefined();
  });

  it('reads any pair of currencies', () => {
    const file = { date: '2026-11-08', gbp: { thb: 43.6, jpy: 206.4 } };
    expect(readRateFile(file, 'GBP', 'THB')).toEqual({ perHome: 43.6, date: '2026-11-08' });
    expect(readRateFile(file, 'GBP', 'EUR')).toBeUndefined();
  });

  it('comes from two copies of the same free service, the Cloudflare one first', () => {
    const addresses = rateAddresses('INR');
    expect(addresses).toHaveLength(2);
    expect(addresses[0]).toContain('currency-api.pages.dev');
    expect(addresses[1]).toContain('cdn.jsdelivr.net');
    for (const address of addresses) {
      expect(address).toMatch(/^https:\/\//);
      expect(address).toContain('/currencies/inr.min.json');
      // No key and no account: nothing secret or personal goes in the address.
      expect(address).not.toMatch(/key|token|\?/i);
    }
  });
});

describe('the rate kept on the phone', () => {
  it('reads back what was saved', () => {
    const saved = {
      perHome: 270.5,
      date: '2026-12-06',
      home: 'INR',
      local: 'VND',
      checkedAt: NOON_8_NOV,
    };
    expect(readSavedRate(saved)).toEqual(saved);
  });

  it('ignores anything damaged', () => {
    for (const bad of [
      null,
      { perHome: 270, date: '2026-12-06', checkedAt: NOON_8_NOV },
      { perHome: 270, date: '2026-12-06', home: 'INR', local: 'VND' },
      { perHome: 9999, date: '2026-12-06', home: 'INR', local: 'VND', checkedAt: NOON_8_NOV },
      { perHome: 270, date: 'yesterday', home: 'INR', local: 'VND', checkedAt: NOON_8_NOV },
      { perHome: 270, date: '2026-12-06', home: 'INR', local: 'VND', checkedAt: 'noon' },
    ]) {
      expect(readSavedRate(bad), JSON.stringify(bad)).toBeUndefined();
    }
  });
});

describe('when a phone asks again', () => {
  it('asks when it has never asked, and once an hour after that', () => {
    expect(dueForCheck(undefined, NOON_8_NOV)).toBe(true);
    expect(dueForCheck(NOON_8_NOV, NOON_8_NOV + 59 * MINUTE)).toBe(false);
    expect(dueForCheck(NOON_8_NOV, NOON_8_NOV + CHECK_EVERY_MS)).toBe(true);
  });

  it('asks again if the phone clock went backwards', () => {
    expect(dueForCheck(NOON_8_NOV, NOON_8_NOV - HOUR)).toBe(true);
  });
});

describe('how fresh the rate is', () => {
  const rate = { perHome: 272, date: '2026-11-08' };

  it('is live for a day after the phone got it', () => {
    expect(freshness(rate, NOON_8_NOV, NOON_8_NOV + 5 * MINUTE)).toEqual({
      kind: 'live',
      minutes: 5,
    });
    expect(freshness(rate, NOON_8_NOV, NOON_8_NOV + 23 * HOUR)).toEqual({
      kind: 'live',
      minutes: 23 * 60,
    });
  });

  it("counts a check made a moment after the screen's clock last ticked as just now", () => {
    expect(freshness(rate, NOON_8_NOV, NOON_8_NOV - 30_000)).toEqual({ kind: 'live', minutes: 0 });
  });

  it('is old after a day, and out of date after three', () => {
    expect(freshness(rate, NOON_8_NOV, NOON_8_NOV + 25 * HOUR)).toEqual({
      kind: 'old',
      days: 1,
      outOfDate: false,
    });
    expect(freshness(rate, NOON_8_NOV, Date.UTC(2026, 10, 12, 1))).toEqual({
      kind: 'old',
      days: 4,
      outOfDate: true,
    });
  });

  it('treats the built-in rate as old from the start, and out of date during the trip', () => {
    expect(freshness(rate, undefined, NOON_8_NOV)).toEqual({
      kind: 'old',
      days: 0,
      outOfDate: false,
    });
    expect(freshness(rate, undefined, Date.UTC(2026, 11, 6, 3))).toMatchObject({
      kind: 'old',
      outOfDate: true,
    });
  });
});
