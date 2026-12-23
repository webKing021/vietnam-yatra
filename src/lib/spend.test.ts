import { afterEach, describe, expect, it } from 'vitest';
import { EXAMPLE_TRIP, trip } from './trip';
import {
  INDIAN_CARD_FEE,
  cardFee,
  cashLeft,
  cashPerDay,
  cashPlan,
  daysLeft,
  newestFirst,
  homeFor,
  readLogEntry,
  readSpendLog,
  roundUpCash,
  totals,
  type LogEntry,
} from './spend';

const LOGGED = { date: '2026-12-06', at: 1, note: '' };

/** A spend in dong, as the form saves it. */
function dongSpend(id: string, dong: number, more: Record<string, unknown> = {}): LogEntry {
  const entry = readLogEntry(id, {
    ...LOGGED,
    kind: 'spend',
    local: dong,
    rate: 250,
    home: homeFor(dong, 250),
    category: 'food',
    payment: 'cash',
    before: false,
    receipt: false,
    ...more,
  });
  if (!entry) throw new Error(`${id} didn't read`);
  return entry;
}

function rupeeSpend(id: string, rupees: number, more: Record<string, unknown> = {}): LogEntry {
  const entry = readLogEntry(id, {
    ...LOGGED,
    kind: 'spend',
    home: rupees,
    category: 'hotel',
    payment: 'card',
    before: true,
    receipt: false,
    ...more,
  });
  if (!entry) throw new Error(`${id} didn't read`);
  return entry;
}

function cash(id: string, kind: 'cash' | 'count', dong: number, at: number): LogEntry {
  const entry = readLogEntry(id, { ...LOGGED, kind, local: dong, at });
  if (!entry) throw new Error(`${id} didn't read`);
  return entry;
}

describe('reading the log', () => {
  it('reads a spend in dong, with its rate', () => {
    expect(dongSpend('a', 250_000)).toMatchObject({
      id: 'a',
      kind: 'spend',
      local: 250_000,
      rate: 250,
      home: 1_000,
      payment: 'cash',
    });
  });

  it('reads a payment in rupees, with no dong and no rate', () => {
    const entry = rupeeSpend('b', 45_000);
    expect(entry).toMatchObject({ kind: 'spend', home: 45_000, before: true });
    expect(entry).not.toHaveProperty('local');
    expect(entry).not.toHaveProperty('rate');
  });

  it('reads cash got and cash counted', () => {
    expect(cash('c', 'cash', 5_000_000, 2)).toMatchObject({ kind: 'cash', local: 5_000_000 });
    expect(cash('d', 'count', 3_000_000, 3)).toMatchObject({ kind: 'count', local: 3_000_000 });
  });

  it('leaves out anything damaged, rather than miscounting it', () => {
    const good = {
      ...LOGGED,
      kind: 'spend',
      local: 100_000,
      rate: 250,
      home: 400,
      category: 'food',
      payment: 'cash',
      before: false,
      receipt: false,
    };
    expect(readLogEntry('ok', good)).toBeDefined();
    const broken: Record<string, unknown>[] = [
      { ...good, date: '6 Dec' },
      { ...good, note: 'x'.repeat(201) },
      { ...good, at: 'yesterday' },
      { ...good, kind: 'refund' },
      { ...good, home: 0 },
      { ...good, home: -5 },
      { ...good, home: 1_000_000_000 },
      { ...good, rate: 5 },
      { ...good, rate: undefined },
      { ...good, category: 'jewellery' },
      { ...good, payment: 'cheque' },
      { ...good, receipt: 'yes' },
      { ...good, kind: 'cash', local: 0 },
    ];
    for (const data of broken)
      expect(readLogEntry('bad', data), JSON.stringify(data)).toBeUndefined();
    expect(readLogEntry('bad', null)).toBeUndefined();
    expect(readLogEntry('bad', 'spend')).toBeUndefined();
  });

  it('reads the whole log, with its budget once one is set', () => {
    const entries = {
      good: { ...LOGGED, kind: 'cash', local: 1_000 },
      bad: { ...LOGGED, kind: 'refund' },
    };
    const log = readSpendLog({ entries, budget: 6_00_000 });
    expect(log.entries.map((entry) => entry.id)).toEqual(['good']);
    expect(log.budget).toBe(6_00_000);
    expect(readSpendLog({ entries, budget: '5 lakh' })).not.toHaveProperty('budget');
    expect(readSpendLog(undefined)).toEqual({ entries: [] });
  });
});

describe('a trip in other money', () => {
  afterEach(() => {
    trip.value = undefined;
  });

  it('has no card fee it cannot know, and rounds cash to two figures', () => {
    expect(cardFee()).toBe(INDIAN_CARD_FEE);
    trip.value = { ...EXAMPLE_TRIP, country: 'other', home: 'GBP', local: 'EUR' };
    expect(cardFee()).toBe(0);
    expect(roundUpCash(1_234)).toBe(1_300);
    expect(roundUpCash(87)).toBe(87);
    // Cents add up without the tiny errors of binary fractions.
    expect(cashLeft([cash('a', 'cash', 0.1, 1), cash('b', 'cash', 0.2, 2)])).toBe(0.3);
  });

  it('counts without a budget, and has no estimate of its own', () => {
    const sums = totals([rupeeSpend('hotel', 500)], undefined, '2026-12-06');
    expect(sums.spent).toBe(500);
    expect(sums.left).toBeUndefined();
    expect(sums.perDay).toBeUndefined();
    expect(cashPerDay([], '2026-12-06', undefined)).toBeUndefined();
  });
});

describe('the budget', () => {
  it('turns local money into home money at the day’s rate, to the cent', () => {
    expect(homeFor(250_000, 250)).toBe(1_000);
    expect(homeFor(30_000, 272.25)).toBe(110.19);
  });

  it('counts the trip from 5 to 17 December, today included', () => {
    expect(daysLeft('2026-11-08')).toBe(13);
    expect(daysLeft('2026-12-05')).toBe(13);
    expect(daysLeft('2026-12-10')).toBe(8);
    expect(daysLeft('2026-12-17')).toBe(1);
    expect(daysLeft('2026-12-18')).toBe(0);
  });

  it('adds payments before the trip, spends on it, and the card fee on card spends in dong', () => {
    const entries = [
      rupeeSpend('flights', 1_20_000),
      dongSpend('lunch', 500_000),
      dongSpend('dinner', 1_000_000, { payment: 'card' }),
      cash('atm', 'cash', 5_000_000, 5),
    ];
    const sums = totals(entries, 5_00_000, '2026-12-06');
    expect(sums.before).toBe(1_20_000);
    expect(sums.trip).toBe(6_000);
    // The flights were paid by card in rupees, so only the dinner pays the foreign card fee.
    expect(sums.cardFees).toBeCloseTo(4_000 * INDIAN_CARD_FEE);
    expect(sums.spent).toBeCloseTo(1_26_000 + 4_000 * INDIAN_CARD_FEE);
    expect(sums.left).toBeCloseTo(5_00_000 - sums.spent);
    expect(sums.daysLeft).toBe(12);
    expect(sums.perDay).toBeCloseTo((sums.left ?? 0) / 12);
  });

  it('says over budget instead of a daily amount, and nothing a day after the trip', () => {
    const over = totals([rupeeSpend('all', 6_00_000)], 5_00_000, '2026-12-06');
    expect(over.left).toBe(-1_00_000);
    expect(over.perDay).toBeUndefined();

    const after = totals([rupeeSpend('some', 1_000)], 5_00_000, '2026-12-18');
    expect(after.daysLeft).toBe(0);
    expect(after.perDay).toBeUndefined();
    expect(after.left).toBe(4_99_000);
  });

  it('lists the newest first', () => {
    const entries = [
      cash('a', 'cash', 1_000, 1),
      cash('c', 'cash', 1_000, 3),
      cash('b', 'cash', 1_000, 2),
    ];
    expect(newestFirst(entries).map((entry) => entry.id)).toEqual(['c', 'b', 'a']);
  });
});

describe('cash in hand', () => {
  it('is cash got less cash spent, and card spends leave it alone', () => {
    const entries = [
      cash('atm', 'cash', 5_000_000, 1),
      { ...dongSpend('lunch', 300_000), at: 2 },
      { ...dongSpend('dinner', 1_000_000, { payment: 'card' }), at: 3 },
      { ...rupeeSpend('hotel', 9_000), at: 4 },
    ];
    expect(cashLeft(entries)).toBe(4_700_000);
  });

  it('starts again from each count, in the order things happened', () => {
    const entries = [
      { ...dongSpend('late', 200_000), at: 40 },
      cash('atm', 'cash', 5_000_000, 10),
      { ...dongSpend('early', 300_000), at: 20 },
      cash('count', 'count', 4_000_000, 30),
    ];
    // 5.000.000 - 300.000, then counted at 4.000.000, then 200.000 more spent.
    expect(cashLeft(entries)).toBe(3_800_000);
  });

  it('can go below zero when cash wasn’t entered', () => {
    expect(cashLeft([dongSpend('lunch', 300_000)])).toBe(-300_000);
  });
});

describe('the cash plan', () => {
  const ESTIMATE = 2_000_000;

  it('uses the estimate until two full trip days are logged', () => {
    const entries = [{ ...dongSpend('day1', 3_000_000), date: '2026-12-05' }];
    expect(cashPerDay(entries, '2026-11-08', ESTIMATE)).toEqual({
      local: ESTIMATE,
      fromLog: false,
    });
    expect(cashPerDay(entries, '2026-12-06', ESTIMATE)).toEqual({
      local: ESTIMATE,
      fromLog: false,
    });
  });

  it('then uses the family’s own cash spending, from full days only', () => {
    const entries = [
      { ...dongSpend('day1', 1_000_000), date: '2026-12-05' },
      { ...dongSpend('day2', 2_000_000), date: '2026-12-06' },
      { ...dongSpend('card', 9_000_000, { payment: 'card' }), date: '2026-12-06' },
      { ...dongSpend('today', 5_000_000), date: '2026-12-07' },
    ];
    expect(cashPerDay(entries, '2026-12-07', ESTIMATE)).toEqual({
      local: 1_500_000,
      fromLog: true,
    });
  });

  it('keeps the estimate if no cash spends were logged', () => {
    expect(cashPerDay([], '2026-12-10', ESTIMATE)).toEqual({ local: ESTIMATE, fromLog: false });
  });

  it('rounds up to a whole lakh, the way cash is taken out', () => {
    expect(roundUpCash(1)).toBe(100_000);
    expect(roundUpCash(600_000)).toBe(600_000);
    expect(roundUpCash(1_450_001)).toBe(1_500_000);
  });

  it('plans each city in full before the trip', () => {
    const plan = cashPlan(ESTIMATE, '2026-11-08');
    expect(plan.map((city) => [city.stop.id, city.days, city.need, city.now, city.done])).toEqual([
      ['da-nang', 3, 6_000_000, false, false],
      ['sapa', 4, 8_000_000, false, false],
      ['hanoi', 5, 10_000_000, false, false],
    ]);
  });

  it('counts the days left in this city, and marks cities already left', () => {
    const plan = cashPlan(ESTIMATE, '2026-12-09');
    expect(plan.map((city) => [city.stop.id, city.days, city.now, city.done])).toEqual([
      ['da-nang', 0, false, true],
      ['sapa', 3, true, false],
      ['hanoi', 5, false, false],
    ]);
  });

  it('moves to the next city on the day of the journey', () => {
    const plan = cashPlan(ESTIMATE, '2026-12-08');
    expect(plan.find((city) => city.now)?.stop.id).toBe('sapa');
    expect(plan[0]?.done).toBe(true);
  });

  it('keeps a day of cash for the last morning, and is all done after the trip', () => {
    const last = cashPlan(ESTIMATE, '2026-12-17');
    expect(last[2]).toMatchObject({ now: true, done: false, days: 1, need: ESTIMATE });
    expect(cashPlan(ESTIMATE, '2026-12-18').every((city) => city.done)).toBe(true);
  });
});
