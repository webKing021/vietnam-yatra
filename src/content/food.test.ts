import { describe, expect, it } from 'vitest';
import { cityOn } from '../state/food';
import { findCard } from './cards';
import {
  DISHES,
  HIDDEN,
  MEAT,
  PLACES,
  WATCH_OUT,
  dishCardId,
  driverCardId,
  mapLink,
  placesIn,
  type City,
} from './food';

const GUJARATI = /[઀-૿]/;
const LATIN = /[A-Za-z]/;
const CITIES: readonly City[] = ['da-nang', 'sapa', 'hanoi'];

function inGujarati(text: string, where: string) {
  expect(text, where).toMatch(GUJARATI);
  expect(text, where).not.toMatch(LATIN);
}

function inEnglish(text: string, where: string) {
  expect(text.trim(), where).not.toBe('');
  expect(text, where).not.toMatch(GUJARATI);
}

describe('places to eat', () => {
  it('cover every city, each with its own address', () => {
    for (const city of CITIES) expect(placesIn(city).length, city).toBeGreaterThanOrEqual(2);
    const ids = PLACES.map((place) => place.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z-]+$/);
  });

  it('list the fully vegetarian places first in each city', () => {
    for (const city of CITIES) {
      const flags = placesIn(city).map((place) => place.vegetarian);
      expect(flags, city).toEqual([...flags].sort((a, b) => Number(b) - Number(a)));
    }
  });

  it('give the address in Vietnamese, and everything else in both languages', () => {
    for (const place of PLACES) {
      expect(place.address.length, place.id).toBeGreaterThanOrEqual(2);
      for (const line of place.address) expect(line, place.id).not.toMatch(GUJARATI);
      expect(place.name, place.id).not.toMatch(GUJARATI);
      for (const words of [place.kind, place.near, place.note]) {
        if (words === undefined) continue;
        inGujarati(words.gu, place.id);
        inEnglish(words.en, place.id);
      }
      if (place.hours !== undefined) expect(place.hours, place.id).toMatch(/^[\d:–, ]+$/);
      if (place.phone !== undefined) expect(place.phone, place.id).toMatch(/^[\d +]+$/);
    }
  });

  it('each have a card for the driver with the full address', () => {
    for (const place of PLACES) {
      const card = findCard(driverCardId(place));
      expect(card?.address?.lines, place.id).toEqual(place.address);
      expect(card?.address?.name, place.id).toBe(place.name);
      expect(card?.vi, place.id).not.toMatch(GUJARATI);
      inGujarati(card?.gu ?? '', place.id);
    }
  });

  it('open in Google Maps by name and address', () => {
    for (const place of PLACES) {
      const link = new URL(mapLink(place));
      expect(link.origin).toBe('https://www.google.com');
      expect(link.searchParams.get('query'), place.id).toContain(place.address[0]);
    }
  });
});

describe('dishes to order', () => {
  it('each open a card that asks for it cooked without meat, egg or fish sauce', () => {
    for (const dish of DISHES) {
      const card = findCard(dishCardId(dish));
      expect(card?.vi, dish.id).toBe(dish.vi);
      for (const word of ['chay', 'trứng', 'nước mắm', 'thịt']) {
        expect(card?.viDetail, dish.id).toContain(word);
      }
      expect(
        card?.answers?.map((answer) => answer.tone),
        dish.id,
      ).toEqual(['yes', 'no', 'no']);
    }
  });

  it('are named in Vietnamese and explained in both languages', () => {
    for (const dish of DISHES) {
      expect(dish.vi, dish.id).not.toMatch(GUJARATI);
      inGujarati(dish.gu, dish.id);
      inEnglish(dish.en, dish.id);
      inGujarati(dish.about.gu, dish.id);
      inEnglish(dish.about.en, dish.id);
    }
  });

  it('send "they don\'t have it" to the card asking for the vegetarian dishes', () => {
    const answer = findCard(dishCardId(DISHES[0] as (typeof DISHES)[number]))?.answers?.find(
      (item) => item.id === 'none',
    );
    expect(answer?.card).toBe('menu');
  });
});

describe('words to recognise', () => {
  it('are Vietnamese, explained in both languages', () => {
    for (const word of [...HIDDEN, ...MEAT, ...WATCH_OUT]) {
      expect(word.vi, word.en).not.toMatch(GUJARATI);
      inGujarati(word.gu, word.vi);
      inEnglish(word.en, word.vi);
      if (word.ask !== undefined) expect(word.ask, word.vi).not.toMatch(GUJARATI);
    }
  });

  it('warn about egg in the foods that look safe', () => {
    const egg = WATCH_OUT.filter((item) => /egg/i.test(item.en)).map((item) => item.vi);
    expect(egg).toEqual(expect.arrayContaining(['Cà phê trứng', 'Bánh flan', 'Mì']));
  });
});

describe('the city the Food screen opens on', () => {
  it('is Da Nang before the trip, then wherever the family is that day', () => {
    expect(cityOn('2026-11-07')).toBe('da-nang');
    expect(cityOn('2026-12-05')).toBe('da-nang');
    expect(cityOn('2026-12-07')).toBe('da-nang');
    expect(cityOn('2026-12-08')).toBe('sapa');
    expect(cityOn('2026-12-11')).toBe('sapa');
    expect(cityOn('2026-12-12')).toBe('hanoi');
    expect(cityOn('2026-12-16')).toBe('hanoi');
    expect(cityOn('2026-12-20')).toBe('hanoi');
  });
});
