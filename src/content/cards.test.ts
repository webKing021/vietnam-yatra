import { describe, expect, it } from 'vitest';
import { ALL_CARDS, ANSWER_COLOURS, CARDS, GROUPS, TAP_AN_ANSWER, findCard } from './cards';

const GUJARATI = /[઀-૿]/;
const LATIN = /[A-Za-z]/;

const answered = CARDS.filter((card) => (card.answers ?? []).length > 0);
const allAnswers = answered.flatMap((card) =>
  (card.answers ?? []).map((answer) => ({ card, answer })),
);

describe('the cards', () => {
  it('each have their own address, the dish and driver cards too', () => {
    const ids = ALL_CARDS.map((card) => card.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z-]+$/);
  });

  it('come in the order of the Show screen headings, food first', () => {
    const order = GROUPS.map((group) => group.id);
    expect(order[0]).toBe('food');
    const positions = CARDS.map((card) => order.indexOf(card.group));
    expect(positions).not.toContain(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    for (const group of order) expect(positions, group).toContain(order.indexOf(group));
  });

  it('have Vietnamese with no Gujarati in it, and titles in the right script', () => {
    for (const card of CARDS) {
      for (const vi of [card.vi, card.viDetail, card.question]) {
        if (vi !== undefined) expect(vi, card.id).not.toMatch(GUJARATI);
      }
      expect(card.gu, card.id).toMatch(GUJARATI);
      expect(card.gu, card.id).not.toMatch(LATIN);
      expect(card.en, card.id).not.toMatch(GUJARATI);
    }
    expect(TAP_AN_ANSWER).not.toMatch(GUJARATI);
    for (const group of GROUPS) {
      expect(group.gu, group.id).not.toMatch(LATIN);
      expect(group.en, group.id).not.toMatch(GUJARATI);
    }
  });

  it('show sign words in Vietnamese, explained in the right script', () => {
    for (const card of CARDS) {
      for (const sign of card.lookFor ?? []) {
        expect(sign.vi, card.id).not.toMatch(GUJARATI);
        expect(sign.gu, card.id).toMatch(GUJARATI);
        expect(sign.gu, card.id).not.toMatch(LATIN);
        expect(sign.en, card.id).not.toMatch(GUJARATI);
      }
    }
  });
});

describe('the vegetarian card', () => {
  const card = findCard('vegetarian');

  it('says no eggs, no fish sauce, and that onion and garlic are fine', () => {
    expect(card?.viDetail).toContain('trứng');
    expect(card?.viDetail).toContain('nước mắm');
    expect(card?.viDetail).toContain('Hành, tỏi thì được.');
  });

  it('asks whether they can cook for the family', () => {
    expect(card?.question).toBeDefined();
    expect(card?.answers?.map((answer) => answer.tone)).toEqual(['yes', 'check', 'no']);
  });
});

describe('the answers', () => {
  it('exist on every card that asks something', () => {
    expect(answered.map((card) => card.id)).toEqual([
      'vegetarian',
      'dish',
      'menu',
      'own-food',
      'water',
      'microwave',
      'toilet',
      'lift',
      'pharmacy',
      'walking',
      'carsick',
      'meter',
      'kettle',
      'cold',
      'shower',
      'laundry',
      'passports',
    ]);
  });

  it('each have their own address within the card, and no more than six per card', () => {
    for (const card of answered) {
      const ids = (card.answers ?? []).map((answer) => answer.id);
      expect(new Set(ids).size, card.id).toBe(ids.length);
      expect(ids.length, card.id).toBeLessThanOrEqual(6);
      for (const id of ids) expect(id).toMatch(/^[a-z-]+$/);
    }
  });

  it('are in Vietnamese for the local, and in the right script for the family', () => {
    for (const { card, answer } of allAnswers) {
      const where = `${card.id}?a=${answer.id}`;
      expect(answer.vi.trim(), where).not.toBe('');
      expect(answer.vi, where).not.toMatch(GUJARATI);
      for (const words of [answer.result, answer.next]) {
        expect(words.gu, where).toMatch(GUJARATI);
        expect(words.gu, where).not.toMatch(LATIN);
        expect(words.en, where).not.toMatch(GUJARATI);
        expect(words.en.trim(), where).not.toBe('');
      }
    }
  });

  it('each have a colour, and only link to cards that exist', () => {
    for (const { card, answer } of allAnswers) {
      expect(ANSWER_COLOURS[answer.tone], card.id).toBeDefined();
      if (answer.card !== undefined) {
        expect(findCard(answer.card), `${card.id} links to ${answer.card}`).toBeDefined();
        expect(answer.card, card.id).not.toBe(card.id);
      }
    }
  });

  it('never tell the family to eat when the local is not sure', () => {
    const dish = findCard('dish');
    const unsure = dish?.answers?.find((answer) => answer.vi === 'Không chắc');
    expect(unsure?.tone).toBe('check');
    expect(unsure?.result.en).toMatch(/don't eat/i);
  });

  it('show the way with arrows in blue, and the signs to look for', () => {
    const ways = allAnswers.filter(({ answer }) => answer.arrow !== undefined);
    expect(new Set(ways.map(({ card }) => card.id))).toEqual(
      new Set(['toilet', 'lift', 'pharmacy']),
    );
    for (const { card, answer } of ways) {
      expect(answer.tone, `${card.id}?a=${answer.id}`).toBe('info');
      expect(card.lookFor?.length, card.id).toBeGreaterThan(0);
    }
    // Every "where is…?" card can also say there isn't one.
    for (const id of ['toilet', 'lift', 'pharmacy']) {
      expect(findCard(id)?.answers?.at(-1)?.tone, id).toBe('no');
    }
  });

  it('send money questions to the How much? card', () => {
    const costs = ['water?a=paid', 'meter?a=fixed', 'laundry?a=morning', 'walking?a=ride'];
    for (const where of costs) {
      const [id, answerId] = where.split('?a=');
      const answer = findCard(id)?.answers?.find((item) => item.id === answerId);
      expect(answer?.card, where).toBe('price');
    }
  });
});
