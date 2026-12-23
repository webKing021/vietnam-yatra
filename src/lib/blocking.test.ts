import { describe, expect, it } from 'vitest';
import {
  EMPTY_ROW,
  MOST_NUMBERS,
  blockingDocument,
  blockingFormFrom,
  checkBlocking,
  readBlocking,
  withEmptyRow,
} from './blocking';

// Made-up numbers, as someone would type them on Manage.
const CARDS = { what: 'Example Bank cards, Dev', phone: '+91 22 0000 0000' };
const SIM = { what: 'Example Mobile SIM, Asha', phone: '+91 90000 00000' };

describe('reading the numbers', () => {
  it('keeps each number that can be dialled from abroad and says what it blocks', () => {
    expect(readBlocking({ rows: [CARDS, SIM] })).toEqual([CARDS, SIM]);
  });

  it("leaves out a number without its country code, or that doesn't say what it blocks", () => {
    expect(
      readBlocking({
        rows: [
          { what: 'Toll-free', phone: '1800 000 000' },
          { what: '', phone: '+91 90000 00000' },
          CARDS,
          'not a row',
          { what: 42, phone: true },
        ],
      }),
    ).toEqual([CARDS]);
  });

  it('copes with nothing saved, or something odd saved', () => {
    expect(readBlocking(undefined)).toEqual([]);
    expect(readBlocking({ rows: 'no' })).toEqual([]);
    expect(readBlocking({})).toEqual([]);
  });

  it('trims what was typed, and cuts anything too long', () => {
    const [row] = readBlocking({
      rows: [{ what: `  ${'x'.repeat(80)} `, phone: ' +91 90000 00000 ' }],
    });
    expect(row?.what).toHaveLength(60);
    expect(row?.phone).toBe('+91 90000 00000');
  });

  it(`reads at most ${MOST_NUMBERS}`, () => {
    expect(readBlocking({ rows: Array.from({ length: 15 }, () => CARDS) })).toHaveLength(
      MOST_NUMBERS,
    );
  });
});

describe('the form on Manage', () => {
  it('starts from what is saved, keeping a row with a mistake so it can be fixed', () => {
    const bad = { what: 'Toll-free', phone: '1800 000 000' };
    expect(blockingFormFrom({ rows: [CARDS, bad, { what: '', phone: '' }] })).toEqual([CARDS, bad]);
  });

  it('always ends with one empty row for the next number, up to the most there can be', () => {
    expect(withEmptyRow([])).toEqual([EMPTY_ROW]);
    expect(withEmptyRow([CARDS])).toEqual([CARDS, EMPTY_ROW]);
    expect(withEmptyRow([CARDS, EMPTY_ROW, EMPTY_ROW])).toEqual([CARDS, EMPTY_ROW]);
    // A row emptied in the middle stays, so the rows under it don't jump.
    expect(withEmptyRow([EMPTY_ROW, CARDS])).toEqual([EMPTY_ROW, CARDS, EMPTY_ROW]);
    const full = Array.from({ length: MOST_NUMBERS }, () => CARDS);
    expect(withEmptyRow(full)).toEqual(full);
  });

  it('asks for the country code, and for what a number blocks', () => {
    const problems = checkBlocking([
      CARDS,
      { what: 'Bank', phone: '1800 000 000' },
      { what: '', phone: '+91 90000 00000' },
      EMPTY_ROW,
    ]);
    expect([...problems]).toEqual([
      [1, 'phone'],
      [2, 'what'],
    ]);
  });

  it('saves the filled rows, trimmed, in the order typed', () => {
    expect(
      blockingDocument([
        { what: ' Example Bank cards, Dev ', phone: ' +91 22 0000 0000' },
        EMPTY_ROW,
        SIM,
      ]),
    ).toEqual({ rows: [CARDS, SIM] });
  });
});
