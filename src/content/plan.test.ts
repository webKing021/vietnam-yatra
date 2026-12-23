import { describe, expect, it } from 'vitest';
import { COMFORTS, PLAN_KINDS, WHICH_PLAN } from '../lib/plan';
import { GUIDE_CITIES, addDays, daysBetween, EXAMPLE_TRIP } from '../lib/trip';
import { checkItems } from '../lib/plan';
import { EXAMPLE_DAYS } from './example';
import { COMFORT_WORDS, KINDS, WEATHER_PLANS, WHICH_WORDS, timeWords } from './plan';
import { WEAR, wearOn } from './wear';

const GUJARATI = /[\u0A80-\u0AFF]/;
const LATIN = /[A-Za-z]/;

function inBoth(words: { gu: string; en: string }, where: string) {
  expect(words.gu, where).toMatch(GUJARATI);
  expect(words.gu, where).not.toMatch(LATIN);
  expect(words.en, where).not.toMatch(GUJARATI);
}

describe('the day plan words', () => {
  it('are in both languages', () => {
    for (const kind of PLAN_KINDS) inBoth(KINDS[kind], kind);
    for (const comfort of COMFORTS) inBoth(COMFORT_WORDS[comfort], comfort);
    for (const which of WHICH_PLAN) inBoth(WHICH_WORDS[which], which);
    inBoth(WEATHER_PLANS.clear, 'clear');
    inBoth(WEATHER_PLANS.rain, 'rain');
  });

  it('give times as the family says them', () => {
    expect(timeWords('08:05')).toEqual({ gu: 'સવારે ૮:૦૫', en: '8:05 am' });
    expect(timeWords('14:30')).toEqual({ gu: 'બપોરે ૨:૩૦', en: '2:30 pm' });
    expect(timeWords('18:00')).toEqual({ gu: 'સાંજે ૬:૦૦', en: '6:00 pm' });
    expect(timeWords('00:15')).toEqual({ gu: 'રાત્રે ૧૨:૧૫', en: '12:15 am' });
    expect(timeWords('12:00')).toEqual({ gu: 'બપોરે ૧૨:૦૦', en: '12:00 pm' });
  });
});

describe('what to wear', () => {
  it('covers every city in both kinds of weather, in both languages', () => {
    for (const city of GUIDE_CITIES) {
      for (const weather of ['clear', 'rain'] as const) {
        const advice = WEAR[city][weather];
        inBoth(advice.feel, `${city} ${weather}`);
        expect(advice.items.length).toBeGreaterThan(1);
        for (const item of advice.items) inBoth(item, `${city} ${weather}`);
      }
    }
  });

  it('keeps Sapa warm and dry underneath', () => {
    expect(WEAR.sapa.clear.items[0]?.en).toBe('Thermals under a warm jacket');
    expect(WEAR.sapa.rain.items.map((item) => item.en)).toContain('A raincoat over the jacket');
  });

  it('speaks only for the season it was written for', () => {
    expect(wearOn('2026-12-09', 'clear')).toBe(WEAR.sapa.clear);
    expect(wearOn('2026-07-09', 'clear')).toBeUndefined();
  });
});

describe('the example trip', () => {
  it('has a plan for every one of its days, with nothing to fix', () => {
    const [first, ...rest] = EXAMPLE_TRIP.stops;
    const from = first?.from ?? '';
    const to = rest.at(-1)?.to ?? '';
    expect(EXAMPLE_DAYS).toHaveLength(daysBetween(from, to) + 1);
    expect(addDays(from, EXAMPLE_DAYS.length - 1)).toBe(to);
    for (const day of EXAMPLE_DAYS) {
      expect(day.items.length).toBeGreaterThan(0);
      expect(checkItems(day.items).size).toBe(0);
    }
  });
});
