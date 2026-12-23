import { describe, expect, it } from 'vitest';
import {
  EMPTY_DAY,
  EMPTY_ITEM,
  MOST_ITEMS,
  checkItems,
  dayDocument,
  dayPart,
  familyTime,
  hasRainPlan,
  inTimeOrder,
  itemsFor,
  planDates,
  readDay,
  whereNow,
  withEmptyItem,
  type PlanItem,
} from './plan';

// A made-up day in Sapa.
const BREAKFAST: PlanItem = { ...EMPTY_ITEM, time: '08:00', what: 'Breakfast', kind: 'food' };
const WALK: PlanItem = {
  ...EMPTY_ITEM,
  time: '09:30',
  what: 'Village walk',
  where: 'Example village',
  comfort: 'hard',
  steps: true,
  which: 'clear',
};
const TEA: PlanItem = {
  ...EMPTY_ITEM,
  time: '09:30',
  what: 'Tea at the hotel',
  kind: 'rest',
  comfort: 'easy',
  toilets: true,
  which: 'rain',
};
const LUNCH: PlanItem = { ...EMPTY_ITEM, time: '13:00', what: 'Lunch', kind: 'food' };
const SHOPPING: PlanItem = { ...EMPTY_ITEM, what: 'Shopping, if there is time' };

describe('the trip days', () => {
  it('are the thirteen days from 5 to 17 December', () => {
    const dates = planDates();
    expect(dates).toHaveLength(13);
    expect(dates[0]).toBe('2026-12-05');
    expect(dates[12]).toBe('2026-12-17');
  });
});

describe('readDay', () => {
  it('reads a day as stored', () => {
    const day = readDay({ items: [BREAKFAST, WALK], weather: 'rain', updatedAt: 5 });
    expect(day).toEqual({ items: [BREAKFAST, WALK], weather: 'rain', updatedAt: 5 });
  });

  it('leaves out what it cannot read, and starts on the clear-weather plan', () => {
    const day = readDay({
      items: [{ ...WALK, time: '9.30' }, { what: '' }, 'Lunch', { what: 'Rest', kind: 'nap' }],
      weather: 'storm',
    });
    expect(day.weather).toBe('clear');
    expect(day.items.map((item) => [item.what, item.time, item.kind])).toEqual([
      ['Village walk', '', 'place'],
      ['Rest', '', 'place'],
    ]);
    expect(readDay(undefined)).toEqual(EMPTY_DAY);
  });

  it(`keeps at most ${MOST_ITEMS} items`, () => {
    expect(readDay({ items: Array(20).fill(LUNCH) }).items).toHaveLength(MOST_ITEMS);
  });
});

describe('the plan that is on', () => {
  const day = { items: [LUNCH, SHOPPING, WALK, TEA, BREAKFAST], weather: 'clear' as const };

  it('shows the items in both plans and the clear-weather ones, in time order', () => {
    expect(itemsFor(day).map((item) => item.what)).toEqual([
      'Breakfast',
      'Village walk',
      'Lunch',
      'Shopping, if there is time',
    ]);
  });

  it('swaps in the rain or fog items when the day is switched', () => {
    expect(itemsFor({ ...day, weather: 'rain' }).map((item) => item.what)).toEqual([
      'Breakfast',
      'Tea at the hotel',
      'Lunch',
      'Shopping, if there is time',
    ]);
  });

  it('only offers the switch when the day has a separate plan', () => {
    expect(hasRainPlan(day)).toBe(true);
    expect(hasRainPlan({ items: [BREAKFAST, LUNCH], weather: 'clear' })).toBe(false);
  });

  it('keeps untimed items last, in the order typed', () => {
    expect(inTimeOrder([SHOPPING, LUNCH, BREAKFAST]).map((item) => item.what)).toEqual([
      'Breakfast',
      'Lunch',
      'Shopping, if there is time',
    ]);
  });
});

describe('whereNow', () => {
  const items = [BREAKFAST, WALK, LUNCH, SHOPPING];

  it('says what is happening now and what is next', () => {
    expect(whereNow(items, '09:00')).toEqual({ now: BREAKFAST, next: WALK });
    expect(whereNow(items, '09:30')).toEqual({ now: WALK, next: LUNCH });
  });

  it('has nothing on yet before the first item, and nothing next after the last', () => {
    expect(whereNow(items, '06:00')).toEqual({ next: BREAKFAST });
    expect(whereNow(items, '20:00')).toEqual({ now: LUNCH });
  });
});

describe("the family's time", () => {
  it('is Vietnam time during the trip, and India time before it', () => {
    // 02:00 UTC is 9:00 in Vietnam and 7:30 in India.
    expect(familyTime(new Date('2026-12-09T02:00:00Z'))).toBe('09:00');
    expect(familyTime(new Date('2026-11-20T02:00:00Z'))).toBe('07:30');
  });

  it('names the part of the day, as Gujarati says it', () => {
    expect(
      ['05:00', '11:59', '12:00', '16:59', '17:00', '20:59', '21:00', '03:00'].map(dayPart),
    ).toEqual([
      'morning',
      'morning',
      'afternoon',
      'afternoon',
      'evening',
      'evening',
      'night',
      'night',
    ]);
  });
});

describe('the form on Manage', () => {
  it('starts with one empty row, and adds another as each is filled in', () => {
    expect(withEmptyItem([])).toEqual([EMPTY_ITEM]);
    expect(withEmptyItem([BREAKFAST, EMPTY_ITEM, EMPTY_ITEM])).toEqual([BREAKFAST, EMPTY_ITEM]);
    expect(withEmptyItem(Array(MOST_ITEMS).fill(LUNCH))).toHaveLength(MOST_ITEMS);
  });

  it('asks for a proper time, then for what happens', () => {
    const problems = checkItems([
      { ...BREAKFAST, time: '25:00' },
      { ...LUNCH, what: ' ' },
      EMPTY_ITEM,
      SHOPPING,
    ]);
    expect([...problems]).toEqual([
      [0, 'time'],
      [1, 'what'],
    ]);
  });

  it('saves each filled item, trimmed and in time order', () => {
    const typed = { ...LUNCH, what: ' Lunch ' };
    expect(dayDocument([typed, EMPTY_ITEM, BREAKFAST], 'rain')).toEqual({
      items: [BREAKFAST, LUNCH],
      weather: 'rain',
    });
  });
});
