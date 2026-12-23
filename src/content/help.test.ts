import { describe, expect, it } from 'vitest';
import { ALL_CARDS, CARDS, findCard } from './cards';
import type { City } from './food';
import {
  CALL_CARD_IDS,
  DOCTOR_CARD_IDS,
  EMBASSY,
  EMERGENCY_NUMBERS,
  HELP_CARDS,
  HOSPITALS,
  LOST,
  LOST_CARD_ID,
  TODAYS_HOSPITAL,
  hospitalCardId,
  hospitalsIn,
  mainHospital,
} from './help';
import { isPhone } from '../lib/contacts';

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

describe('the Help cards', () => {
  it('can all fill the phone, but none is on the Show screen', () => {
    for (const card of HELP_CARDS) {
      expect(findCard(card.id), card.id).toBe(card);
      expect(
        CARDS.some((shown) => shown.id === card.id),
        card.id,
      ).toBe(false);
    }
    expect(ALL_CARDS.length).toBe(new Set(ALL_CARDS.map((card) => card.id)).size);
  });

  it('are in Vietnamese for the local, and in the right script for the family', () => {
    for (const card of HELP_CARDS) {
      for (const vi of [card.vi, card.viDetail, card.question]) {
        if (vi !== undefined) expect(vi, card.id).not.toMatch(GUJARATI);
      }
      inGujarati(card.gu, card.id);
      inEnglish(card.en, card.id);
      for (const words of [card.note, card.urgent]) {
        if (words === undefined) continue;
        inGujarati(words.gu, card.id);
        inEnglish(words.en, card.id);
      }
      for (const answer of card.answers ?? []) {
        const where = `${card.id}?a=${answer.id}`;
        expect(answer.vi, where).not.toMatch(GUJARATI);
        for (const words of [answer.result, answer.next]) {
          inGujarati(words.gu, where);
          inEnglish(words.en, where);
        }
      }
    }
  });

  it('only link to cards that exist, or to the hospital for today', () => {
    for (const card of HELP_CARDS) {
      for (const answer of card.answers ?? []) {
        if (answer.card === undefined || answer.card === TODAYS_HOSPITAL) continue;
        expect(findCard(answer.card), `${card.id} links to ${answer.card}`).toBeDefined();
      }
    }
  });
});

describe('the doctor cards', () => {
  const doctorCards = DOCTOR_CARD_IDS.map((id) => findCard(id));

  it('cover eleven problems, each with its own address', () => {
    expect(DOCTOR_CARD_IDS).toHaveLength(11);
    for (const id of DOCTOR_CARD_IDS) expect(id).toMatch(/^doctor-[a-z-]+$/);
    expect(doctorCards.map((card) => card?.en)).toEqual([
      'Fever',
      'Stomach pain',
      'Diarrhoea',
      'Vomiting',
      'Chest pain',
      'Trouble breathing',
      'Dizziness',
      'Cold and cough',
      'A fall or injury',
      'High blood pressure',
      'Diabetes',
    ]);
  });

  it('let the doctor answer green, amber or red, and red goes to today’s hospital', () => {
    for (const card of doctorCards) {
      expect(card?.question, card?.id).toBeDefined();
      expect(
        card?.answers?.map((answer) => answer.tone),
        card?.id,
      ).toEqual(['yes', 'check', 'no']);
      expect(card?.answers?.at(-1)?.card, card?.id).toBe(TODAYS_HOSPITAL);
      expect(card?.answers?.[1]?.card, card?.id).toBe('pharmacy');
    }
  });

  it('warn the family about chest pain and trouble breathing, and only those', () => {
    const urgent = doctorCards.filter((card) => card?.urgent !== undefined).map((c) => c?.id);
    expect(urgent).toEqual(['doctor-chest', 'doctor-breathing']);
    for (const id of urgent) expect(findCard(id)?.urgent?.en, id).toMatch(/115/);
  });
});

describe('the cards that ask a local to call', () => {
  it('ask for an ambulance on 115 and the police on 113', () => {
    expect(CALL_CARD_IDS).toEqual(['call-ambulance', 'call-police']);
    expect(findCard('call-ambulance')?.vi).toContain('115');
    expect(findCard('call-police')?.vi).toContain('113');
  });

  it('send the family by taxi to today’s hospital when that is faster', () => {
    const taxi = findCard('call-ambulance')?.answers?.find((answer) => answer.id === 'taxi');
    expect(taxi?.card).toBe(TODAYS_HOSPITAL);
  });
});

describe('the lost card', () => {
  const card = findCard(LOST_CARD_ID);

  it('has its own screen, with what to do in both languages', () => {
    expect(card?.lost).toBe(true);
    expect(LOST.steps).toHaveLength(3);
    for (const step of LOST.steps) {
      inGujarati(step.gu, 'lost step');
      inEnglish(step.en, 'lost step');
    }
    inGujarati(LOST.meaning.gu, 'lost meaning');
  });

  it('asks for help calling the family', () => {
    for (const vi of [card?.vi ?? '', LOST.callFamily, LOST.family]) {
      expect(vi).not.toMatch(GUJARATI);
    }
    expect(LOST.callFamily).toContain('gia đình');
  });
});

describe('hospitals', () => {
  it('cover every city, each with a driver card', () => {
    for (const city of CITIES) {
      expect(hospitalsIn(city).length, city).toBeGreaterThanOrEqual(1);
      expect(mainHospital(city).city, city).toBe(city);
      expect(mainHospital(city).label, city).toBeUndefined();
    }
    for (const hospital of HOSPITALS) {
      expect(hospital.id).toMatch(/^[a-z-]+$/);
      expect(findCard(hospitalCardId(hospital))?.address?.name, hospital.id).toBe(hospital.name);
    }
  });

  it('give the address in Vietnamese, and everything else in both languages', () => {
    for (const hospital of HOSPITALS) {
      expect(hospital.address.length, hospital.id).toBeGreaterThanOrEqual(2);
      for (const line of [hospital.name, ...hospital.address]) {
        expect(line, hospital.id).not.toMatch(GUJARATI);
      }
      inGujarati(hospital.gu, hospital.id);
      inEnglish(hospital.en, hospital.id);
      for (const words of [hospital.about, hospital.near, hospital.label]) {
        if (words === undefined) continue;
        inGujarati(words.gu, hospital.id);
        inEnglish(words.en, hospital.id);
      }
    }
  });

  it('only give emergency numbers that dial from an Indian phone too', () => {
    for (const hospital of HOSPITALS) {
      if (hospital.emergency !== undefined) expect(isPhone(hospital.emergency)).toBe(true);
    }
    // Sources disagree on Sapa's number, so the app sends people to 115 instead.
    expect(mainHospital('sapa').emergency).toBeUndefined();
  });

  it('say where they are, without naming a hotel', () => {
    for (const hospital of HOSPITALS) {
      expect(hospital.near.en, hospital.id).toMatch(/minutes|Sapa/);
      // The guide never says where anyone stays.
      expect(JSON.stringify(hospital), hospital.id).not.toMatch(/Hotel|Homestay|Resort|Apartment/);
    }
  });
});

describe('numbers', () => {
  it('include 115, 113 and 114', () => {
    expect(EMERGENCY_NUMBERS.map((item) => item.number)).toEqual(['115', '113', '114']);
  });

  it('give the embassy in a form any phone can dial', () => {
    expect(isPhone(EMBASSY.emergency)).toBe(true);
    expect(isPhone(EMBASSY.office)).toBe(true);
  });
});
