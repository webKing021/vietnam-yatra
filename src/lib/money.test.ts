import { describe, expect, it } from 'vitest';
import { guDigits } from './gujarati';
import {
  builtInRate,
  dongInWords,
  formatDong,
  formatMoney,
  isSensibleRate,
  pressKey,
  readPrice,
  roundMoney,
  toHome,
  type PadKey,
} from './money';

const AT_250 = { perHome: 250, date: '2026-11-08' };

describe('toHome', () => {
  it.each([
    [10_000, 40],
    [20_000, 80],
    [50_000, 200],
    [100_000, 400],
    [150_000, 600],
    [500_000, 2000],
  ])('%i dong is ₹%i at 250 dong a rupee', (dong, rupees) => {
    expect(toHome(dong, AT_250, 'INR')).toBe(rupees);
  });

  it('rounds to the nearest rupee', () => {
    expect(toHome(100_000, { perHome: 272.25, date: '2026-11-08' }, 'INR')).toBe(367);
    expect(toHome(1_000, { perHome: 272.25, date: '2026-11-08' }, 'INR')).toBe(4);
  });

  it('has a built-in rate that is sensible and dated', () => {
    const { perHome, date } = builtInRate('INR', 'VND');
    expect(isSensibleRate(perHome, 'INR', 'VND')).toBe(true);
    expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('refuses rates that are typing mistakes or nonsense', () => {
    for (const bad of [0, 27, 90, 900, 2722, Number.NaN, Infinity, -270]) {
      expect(isSensibleRate(bad, 'INR', 'VND'), String(bad)).toBe(false);
    }
    for (const good of [150, 270, 272.25, 500])
      expect(isSensibleRate(good, 'INR', 'VND')).toBe(true);
  });
});

describe('formatting', () => {
  it('writes dong the way Vietnamese prices are written', () => {
    expect(formatDong(500_000)).toBe('500.000');
    expect(formatDong(10_000)).toBe('10.000');
    expect(formatDong(1_500_000)).toBe('1.500.000');
    expect(formatDong(500)).toBe('500');
  });

  it('writes rupees with Indian grouping in English', () => {
    expect(formatMoney(369, 'INR', 'en')).toBe('₹369');
    expect(formatMoney(1845, 'INR', 'en')).toBe('₹1,845');
    expect(formatMoney(125_000, 'INR', 'en')).toBe('₹1,25,000');
  });

  it('writes rupees with Gujarati digits and Indian grouping in Gujarati', () => {
    expect(formatMoney(369, 'INR', 'gu')).toBe('₹૩૬૯');
    expect(formatMoney(1845, 'INR', 'gu')).toBe('₹૧,૮૪૫');
    expect(formatMoney(125_000, 'INR', 'gu')).toBe('₹૧,૨૫,૦૦૦');
  });

  it('writes other money with its own sign, and cents only when there are some', () => {
    expect(formatMoney(12.5, 'EUR', 'en')).toBe('€12.50');
    expect(formatMoney(12, 'EUR', 'en')).toBe('€12');
    expect(formatMoney(12.5, 'EUR', 'gu')).toBe('€૧૨.૫૦');
    expect(formatMoney(1234.4, 'JPY', 'en')).toBe('¥1,234');
    expect(formatMoney(150_000, 'VND', 'gu')).toBe('150.000 đ');
    expect(roundMoney(10.126, 'USD')).toBe(10.13);
    expect(roundMoney(10.6, 'INR')).toBe(11);
  });

  it('changes only the digits', () => {
    expect(guDigits('5 to 12')).toBe('૫ to ૧૨');
  });
});

describe('dong in the words the family counts in', () => {
  it.each([
    [500, '500 dong', '૫૦૦ ડોંગ'],
    [1_000, '1 thousand dong', '૧ હજાર ડોંગ'],
    [12_500, '12.5 thousand dong', '૧૨.૫ હજાર ડોંગ'],
    [25_000, '25 thousand dong', '૨૫ હજાર ડોંગ'],
    [99_400, '99.4 thousand dong', '૯૯.૪ હજાર ડોંગ'],
    [99_950, '1 lakh dong', '૧ લાખ ડોંગ'],
    [100_000, '1 lakh dong', '૧ લાખ ડોંગ'],
    [150_000, '1.5 lakh dong', '૧.૫ લાખ ડોંગ'],
    [125_000, '1.25 lakh dong', '૧.૨૫ લાખ ડોંગ'],
    [500_000, '5 lakh dong', '૫ લાખ ડોંગ'],
    [2_350_000, '23.5 lakh dong', '૨૩.૫ લાખ ડોંગ'],
    [10_000_000, '1 crore dong', '૧ કરોડ ડોંગ'],
    [12_500_000, '1.25 crore dong', '૧.૨૫ કરોડ ડોંગ'],
  ])('%i dong', (dong, en, gu) => {
    expect(dongInWords(dong, 'en')).toBe(en);
    expect(dongInWords(dong, 'gu')).toBe(gu);
  });
});

describe('dong for a family that does not count in lakhs', () => {
  it.each([
    [500, '500 dong'],
    [25_000, '25 thousand dong'],
    [150_000, '150 thousand dong'],
    [999_600, '1 million dong'],
    [12_500_000, '12.5 million dong'],
  ])('%i dong', (dong, en) => {
    expect(dongInWords(dong, 'en', false)).toBe(en);
    // Gujarati counts in lakhs whatever the home currency is.
    expect(dongInWords(dong, 'gu', false)).toBe(dongInWords(dong, 'gu'));
  });
});

describe('the price pad', () => {
  function type(keys: readonly PadKey[]): string {
    return keys.reduce((typed, key) => pressKey(typed, key), '');
  }

  it('types a price digit by digit, or with the 000 key', () => {
    expect(type(['1', '5', '0', '0', '0', '0'])).toBe('150000');
    expect(type(['1', '5', '0', '000'])).toBe('150000');
  });

  it("doesn't start with a zero", () => {
    expect(type(['0'])).toBe('');
    expect(type(['000', '5'])).toBe('5');
  });

  it('takes one point, and two digits after it, for money with cents', () => {
    expect(type(['1', '2', '.', '5', '0', '9'])).toBe('12.50');
    expect(type(['.', '5'])).toBe('0.5');
    expect(type(['1', '.', '.', '5'])).toBe('1.5');
    expect(type(['1', '.', 'delete', '2'])).toBe('12');
  });

  it('deletes the last digit, and does nothing when empty', () => {
    expect(type(['5', '0', 'delete'])).toBe('5');
    expect(type(['delete'])).toBe('');
    expect(type(['5', '000', 'delete'])).toBe('500');
  });

  it('stops at nine digits', () => {
    expect(type(['9', '000', '000', '000'])).toBe('9000000');
    expect(type(['1', '2', '3', '000', '000', '000'])).toBe('123000000');
    expect(type(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'])).toBe('123456789');
  });
});

describe('a price in the address', () => {
  it('reads real prices', () => {
    expect(readPrice('150000')).toBe(150_000);
    expect(readPrice('1000')).toBe(1_000);
    expect(readPrice('999999999')).toBe(999_999_999);
  });

  it('ignores anything that is not a whole price of 1.000 dong or more', () => {
    for (const bad of [
      undefined,
      '',
      '0',
      '999',
      '50',
      '-5000',
      '1e6',
      '15.000',
      '0150000',
      'abc',
    ]) {
      expect(readPrice(bad), String(bad)).toBeUndefined();
    }
    expect(readPrice('1000000000')).toBeUndefined();
  });
});
