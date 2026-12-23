import { describe, expect, it } from 'vitest';
import { PRICE_PAD, findCard } from './cards';
import { A_BIT_HIGH, USUAL_PRICES, findUsualPrice, judgePrice } from './prices';

const GUJARATI = /[઀-૿]/;
const LATIN = /[A-Za-z]/;

describe('the usual prices', () => {
  it('each have their own short address', () => {
    const ids = USUAL_PRICES.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z-]+$/);
  });

  it('are whole thousands of dong, lowest first, and never zero', () => {
    for (const item of USUAL_PRICES) {
      expect(item.low, item.id).toBeGreaterThanOrEqual(1_000);
      expect(item.high, item.id).toBeGreaterThan(item.low);
      expect(item.low % 1_000, item.id).toBe(0);
      expect(item.high % 1_000, item.id).toBe(0);
    }
  });

  it('are named in the right script in each language', () => {
    for (const item of USUAL_PRICES) {
      expect(item.gu, item.id).toMatch(GUJARATI);
      expect(item.gu, item.id).not.toMatch(LATIN);
      expect(item.en, item.id).not.toMatch(GUJARATI);
      if (item.per) {
        expect(item.per.gu, item.id).not.toMatch(LATIN);
        expect(item.per.en, item.id).not.toMatch(GUJARATI);
      }
    }
  });

  it('say per kg or per person where the price is not for one thing', () => {
    expect(findUsualPrice('laundry')?.per?.en).toBe('per kg');
    expect(findUsualPrice('fruit')?.per?.en).toBe('per kg');
    expect(findUsualPrice('indian-meal')?.per?.en).toBe('per person');
    expect(findUsualPrice('taxi-hanoi')?.per?.en).toBe('7-seater');
  });

  it('keep hotel names and addresses out of the app', () => {
    for (const item of USUAL_PRICES) expect(item.en, item.id).not.toMatch(/\d+ [A-ZĐ][a-z]/);
  });
});

describe('the fair-price check', () => {
  const coffee = findUsualPrice('coffee');
  if (!coffee) throw new Error('coffee is missing');

  it('is green up to the usual top, cheaper prices too', () => {
    expect(judgePrice(coffee.low, coffee)).toBe('yes');
    expect(judgePrice(coffee.high, coffee)).toBe('yes');
    expect(judgePrice(1_000, coffee)).toBe('yes');
  });

  it('is amber up to half as much again, and red above that', () => {
    expect(judgePrice(coffee.high + 1_000, coffee)).toBe('check');
    expect(judgePrice(coffee.high * A_BIT_HIGH, coffee)).toBe('check');
    expect(judgePrice(coffee.high * A_BIT_HIGH + 1_000, coffee)).toBe('no');
    // A taxi driver asking three times the fare is caught.
    const taxi = findUsualPrice('taxi-hanoi');
    if (taxi) expect(judgePrice(taxi.high * 3, taxi)).toBe('no');
  });

  it('finds nothing for an unknown item', () => {
    expect(findUsualPrice('caviar')).toBeUndefined();
    expect(findUsualPrice(undefined)).toBeUndefined();
  });
});

describe('the How much? card', () => {
  it('is a price pad, with its words in Vietnamese only', () => {
    const card = findCard('price');
    expect(card?.pad).toBe(true);
    expect(card?.viDetail).toBe(PRICE_PAD.ask);
    for (const words of Object.values(PRICE_PAD)) expect(words).not.toMatch(GUJARATI);
    expect(PRICE_PAD.tooSmall).toContain('50.000');
  });
});
