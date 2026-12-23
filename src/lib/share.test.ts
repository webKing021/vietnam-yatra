import { describe, expect, it } from 'vitest';
import { LARGEST_FILE, fileName, makeTripFile, readTripFile, type Documents } from './share';
import { EXAMPLE_TRIP } from './trip';

// Everything here is made up.
const DOCUMENTS: Documents = {
  trip: EXAMPLE_TRIP,
  days: { '2026-12-06': { items: [], weather: 'rain' } },
  hotels: { sapa: { name: 'Example Hotel', address: '1 Example Street', lat: 22.3, lng: 103.8 } },
  contacts: { people: [{ name: 'Asha', phone: '+91 90000 11111', helper: true }] },
  blocking: { rows: [{ what: 'Example Bank', phone: '+91 90000 44444' }] },
  medicines: { rows: [{ who: 'Asha', name: 'Paracetamol', dose: '500 mg', use: 'fever' }] },
  spend: {
    entries: { a: { kind: 'cash', local: 1_000, date: '2026-12-06', at: 1, note: '' } },
    budget: 5_000,
  },
};

describe('the trip file', () => {
  it('leaves private things out unless they are ticked', () => {
    const plain = makeTripFile(DOCUMENTS, []);
    for (const secret of ['Asha', '90000', 'Example Bank', 'Paracetamol', '5000'])
      expect(plain, secret).not.toContain(secret);
    expect(plain).toContain('Example Hotel');

    const contacts = makeTripFile(DOCUMENTS, ['contacts']);
    expect(contacts).toContain('90000 11111');
    expect(contacts).not.toContain('Paracetamol');
    expect(makeTripFile(DOCUMENTS, ['medicines'])).toContain('Paracetamol');
  });

  it('opens on another phone with the same trip', () => {
    const file = readTripFile(makeTripFile(DOCUMENTS, ['contacts', 'spend']));
    expect(file?.trip).toEqual(EXAMPLE_TRIP);
    expect(file?.documents.hotels).toEqual(DOCUMENTS.hotels);
    expect(file?.documents.contacts).toEqual(DOCUMENTS.contacts);
    expect(file?.documents.spend).toEqual(DOCUMENTS.spend);
    expect(file?.documents.days).toMatchObject({ '2026-12-06': { weather: 'rain' } });
    // Not in the file, so whoever opens it keeps their own.
    expect(file?.documents).not.toHaveProperty('medicines');
  });

  it('can start with the mark some text editors add', () => {
    expect(readTripFile(`\uFEFF${makeTripFile(DOCUMENTS, [])}`)).toBeDefined();
  });

  it('is refused when it is something else, damaged or far too big', () => {
    const good = JSON.parse(makeTripFile(DOCUMENTS, [])) as Record<string, unknown>;
    for (const bad of [
      '',
      'hello',
      '[]',
      'null',
      JSON.stringify({ ...good, app: 'other' }),
      JSON.stringify({ ...good, version: 2 }),
      JSON.stringify({ ...good, trip: { ...EXAMPLE_TRIP, stops: [] } }),
      ' '.repeat(LARGEST_FILE + 1),
    ])
      expect(readTripFile(bad), bad.slice(0, 40)).toBeUndefined();
  });

  it('drops parts it does not know, and hotels for other places', () => {
    const file = readTripFile(
      JSON.stringify({
        app: 'yatra',
        version: 1,
        trip: EXAMPLE_TRIP,
        days: { soon: {}, '2026-12-07': 'lunch' },
        hotels: { paris: { name: 'X' } },
        script: '<script>',
      }),
    );
    expect(file?.documents.hotels).toEqual({});
    expect(Object.keys(file?.documents.days as object)).toEqual(['2026-12-07']);
    expect(file?.documents).not.toHaveProperty('script');
  });

  it('is named after the trip, safely in any script', () => {
    expect(fileName({ ...EXAMPLE_TRIP, name: 'Goa: a/weekend!' })).toBe('Goa-a-weekend-trip.txt');
    expect(fileName({ ...EXAMPLE_TRIP, name: 'ગોવા' })).toBe('ગોવા-trip.txt');
    expect(fileName(EXAMPLE_TRIP)).toBe('Vietnam-family-trip.txt');
    expect(fileName({ ...EXAMPLE_TRIP, name: '../' })).toBe('my-trip.txt');
  });
});
