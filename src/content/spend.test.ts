import { describe, expect, it } from 'vitest';
import { CATEGORY_IDS } from '../lib/spend';
import { GUIDE_CITIES } from '../lib/trip';
import { USUAL_PRICES } from './prices';
import {
  CASH_HABITS,
  CASH_TIPS,
  CATEGORIES,
  ESTIMATED_CASH_PER_PERSON,
  findCategory,
} from './spend';

const GUJARATI = /[઀-૿]/;
const LATIN = /[A-Za-z]/;

function inGujarati(text: string, where: string) {
  expect(text, where).toMatch(GUJARATI);
  expect(text, where).not.toMatch(LATIN);
}

function inEnglish(text: string, where: string) {
  expect(text.trim(), where).not.toBe('');
  expect(text, where).not.toMatch(GUJARATI);
}

describe('the spend log words', () => {
  it('has one category for each kind of spend, in the form’s order', () => {
    expect(CATEGORIES.map((category) => category.id)).toEqual([...CATEGORY_IDS]);
    for (const category of CATEGORIES) {
      inGujarati(category.gu, category.id);
      inEnglish(category.en, category.id);
    }
    expect(findCategory('food')?.en).toBe('Food');
    expect(findCategory('jewellery')).toBeUndefined();
    expect(findCategory(undefined)).toBeUndefined();
  });

  it('files every usual price under a category, for the price pad', () => {
    for (const item of USUAL_PRICES) expect(findCategory(item.spendAs), item.id).toBeDefined();
    expect(USUAL_PRICES.find((item) => item.id === 'taxi-hanoi')?.spendAs).toBe('travel');
    expect(USUAL_PRICES.find((item) => item.id === 'coffee')?.spendAs).toBe('food');
  });

  it('has a cash tip for every city, in the right script', () => {
    expect(CASH_TIPS.map((tip) => tip.city)).toEqual([...GUIDE_CITIES]);
    for (const tip of CASH_TIPS) {
      inGujarati(tip.where.gu, tip.city);
      inEnglish(tip.where.en, tip.city);
    }
    // Sapa's ATMs run out, so its cash comes from before.
    expect(CASH_TIPS.filter((tip) => tip.bringIn).map((tip) => tip.city)).toEqual(['sapa']);
  });

  it('writes the cash habits in the right script', () => {
    expect(CASH_HABITS.length).toBeGreaterThan(0);
    for (const habit of CASH_HABITS) {
      inGujarati(habit.gu, habit.en);
      inEnglish(habit.en, habit.en);
    }
  });

  it('estimates cash a day in whole lakhs', () => {
    expect(ESTIMATED_CASH_PER_PERSON % 100_000).toBe(0);
    expect(ESTIMATED_CASH_PER_PERSON).toBeGreaterThan(0);
  });
});
