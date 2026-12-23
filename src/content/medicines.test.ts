import { describe, expect, it } from 'vitest';
import { MEDICINE_USES } from '../lib/medicines';
import { findCard } from './cards';
import { MEDICINE_CARD, MEDICINE_CARD_ID, MEDICINE_WORDS, USE_WORDS } from './medicines';

const GUJARATI = /[\u0A80-\u0AFF]/;
const LATIN = /[A-Za-z]/;

describe('the medicine card', () => {
  it('fills the phone from its own address', () => {
    expect(findCard(MEDICINE_CARD_ID)).toBe(MEDICINE_CARD);
    expect(MEDICINE_CARD.medicine).toBe(true);
  });

  it('says what each medicine is for, in both languages, and in Vietnamese for the pharmacist', () => {
    for (const use of MEDICINE_USES) {
      const words = USE_WORDS[use];
      expect(words.gu, use).toMatch(GUJARATI);
      expect(words.gu, use).not.toMatch(LATIN);
      expect(words.en, use).not.toMatch(GUJARATI);
      if (words.vi !== undefined) expect(words.vi, use).not.toMatch(GUJARATI);
    }
    // Only "something else" has nothing to say in Vietnamese.
    expect(MEDICINE_USES.filter((use) => USE_WORDS[use].vi === undefined)).toEqual(['other']);
    for (const words of Object.values(MEDICINE_WORDS)) expect(words).not.toMatch(GUJARATI);
  });

  it('lets the pharmacist answer yes, another strength, prescription only, or no', () => {
    expect(MEDICINE_CARD.answers?.map((answer) => [answer.id, answer.tone])).toEqual([
      ['yes', 'yes'],
      ['strength', 'check'],
      ['prescription', 'check'],
      ['none', 'no'],
    ]);
    // "No" leads to finding another pharmacy.
    expect(MEDICINE_CARD.answers?.find((answer) => answer.id === 'none')?.card).toBe('pharmacy');
  });
});
