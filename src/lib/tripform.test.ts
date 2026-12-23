import { describe, expect, it } from 'vitest';
import { EXAMPLE_TRIP, readTrip } from './trip';
import {
  checkTrip,
  emptyForm,
  formFromTrip,
  newStop,
  tripFromForm,
  type TripForm,
} from './tripform';

function italy(): TripForm {
  return {
    ...emptyForm('Europe/London', 'GB'),
    name: ' Italy ',
    country: 'other',
    zone: 'Europe/Rome',
    stops: [
      { ...newStop('2027-04-28'), name: 'Rome', to: '2027-05-01' },
      { ...newStop('2027-05-01'), name: 'Florence', to: '2027-05-04', ride: 'train' },
    ],
  };
}

describe('the trip form', () => {
  it("starts from the phone's own time zone and country", () => {
    expect(emptyForm('Asia/Kolkata', 'IN')).toMatchObject({
      homeZone: 'Asia/Kolkata',
      home: 'INR',
    });
    expect(emptyForm('Europe/London', 'GB').home).toBe('GBP');
    expect(emptyForm('Europe/Rome', undefined).home).toBe('USD');
  });

  it('makes a trip that reads back whole', () => {
    expect(checkTrip(italy()).size).toBe(0);
    const trip = tripFromForm(italy());
    expect(trip).toMatchObject({ name: 'Italy', home: 'GBP', local: 'EUR', travellers: 2 });
    expect(readTrip(JSON.parse(JSON.stringify(trip)))).toEqual(trip);
  });

  it('gives a stop in the Vietnam guide its guide, poster and both names', () => {
    const form = italy();
    form.country = 'vietnam';
    form.stops = form.stops.slice(0, 1).map((stop) => ({ ...stop, name: 'Hà Nội' }));
    expect(tripFromForm(form)).toMatchObject({
      local: 'VND',
      zone: 'Asia/Ho_Chi_Minh',
      stops: [{ guide: 'hanoi', scene: 'hanoi', en: 'Hanoi' }],
    });
  });

  it('keeps both languages of words nobody changed', () => {
    const { example, ...own } = { ...EXAMPLE_TRIP, example: true };
    expect(example).toBe(true);
    expect(tripFromForm(formFromTrip(EXAMPLE_TRIP, 'en'))).toEqual(own);
    expect(tripFromForm(formFromTrip(EXAMPLE_TRIP, 'gu'))).toEqual(own);
  });

  it('says what to fix', () => {
    const empty = emptyForm('Asia/Kolkata', 'IN');
    expect([...checkTrip({ ...empty, travellers: '0' }).keys()]).toEqual([
      'name',
      'travellers',
      '0-name',
      '0-from',
      '0-to',
    ]);

    const overlap = italy();
    overlap.stops = overlap.stops.map((stop, index) =>
      index === 1 ? { ...stop, from: '2027-04-30' } : stop,
    );
    expect([...checkTrip(overlap)]).toEqual([['1-from', 'order']]);

    const long = italy();
    long.stops = long.stops.map((stop, index) =>
      index === 1 ? { ...stop, to: '2028-01-01' } : stop,
    );
    expect([...checkTrip(long)]).toEqual([['1-to', 'long']]);
  });
});
