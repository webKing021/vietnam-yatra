import { afterEach, describe, expect, it } from 'vitest';
import {
  EXAMPLE_TRIP,
  currentDate,
  daysBetween,
  formatDateEn,
  formatDateGu,
  formatRangeEn,
  formatRangeGu,
  guideFor,
  hasGuide,
  inOrder,
  isDate,
  readTrip,
  startingOn,
  stopOn,
  trip,
  tripStatus,
  type Trip,
} from './trip';

afterEach(() => {
  trip.value = undefined;
});

/** A made-up week in Italy, for a family from Britain. */
const ITALY: Trip = {
  name: 'Italy',
  country: 'other',
  homeZone: 'Europe/London',
  zone: 'Europe/Rome',
  home: 'GBP',
  local: 'EUR',
  travellers: 3,
  stops: [
    {
      id: 'rome',
      gu: 'Rome',
      en: 'Rome',
      from: '2027-04-28',
      to: '2027-05-01',
      scene: 'departure',
      leg: { gu: '', en: '', ride: 'plane' },
    },
    {
      id: 'florence',
      gu: 'Florence',
      en: 'Florence',
      from: '2027-05-01',
      to: '2027-05-04',
      scene: 'sapa',
      leg: { gu: 'Fast train', en: 'Fast train', ride: 'train' },
    },
  ],
  homeward: { gu: '', en: '', ride: 'plane' },
};

describe('any trip', () => {
  it('is read back as it was saved', () => {
    expect(readTrip(JSON.parse(JSON.stringify(ITALY)))).toEqual(ITALY);
    expect(readTrip(JSON.parse(JSON.stringify(EXAMPLE_TRIP)))).toEqual(EXAMPLE_TRIP);
  });

  it('drives the dates and stops, and has no Vietnam guide elsewhere', () => {
    trip.value = ITALY;
    expect(hasGuide()).toBe(false);
    expect(stopOn('2027-05-02').id).toBe('florence');
    expect(tripStatus(new Date('2027-04-30T10:00:00Z'))).toMatchObject({ day: 3, totalDays: 7 });
    expect(formatRangeEn('2027-04-28', '2027-05-01')).toBe('28 April to 1 May');
  });

  it('is refused when it is damaged', () => {
    const [rome, florence] = ITALY.stops;
    const broken: unknown[] = [
      undefined,
      'trip',
      { ...ITALY, stops: [] },
      { ...ITALY, stops: [florence, rome] },
      { ...ITALY, stops: [rome, { ...florence, id: 'rome' }] },
      { ...ITALY, stops: [{ ...rome, id: '../rome' }] },
      { ...ITALY, stops: [{ ...rome, from: '2027-02-30' }] },
      { ...ITALY, stops: [{ ...rome, en: ' ', gu: '' }] },
      { ...ITALY, zone: 'Europe/Atlantis' },
      { ...ITALY, home: 'XYZ' },
    ];
    for (const data of broken) expect(readTrip(data), JSON.stringify(data)).toBeUndefined();
  });

  it('is always in dong and Vietnam time in Vietnam', () => {
    const vietnam = readTrip({ ...ITALY, country: 'vietnam' });
    expect(vietnam).toMatchObject({ zone: 'Asia/Ho_Chi_Minh', local: 'VND', home: 'GBP' });
  });

  it('moves to another start, keeping its length', () => {
    const moved = startingOn(ITALY, '2028-02-27');
    expect(moved.stops.map(({ from, to }) => [from, to])).toEqual([
      ['2028-02-27', '2028-03-01'],
      ['2028-03-01', '2028-03-04'],
    ]);
  });

  it('checks dates and their order', () => {
    expect(isDate('2028-02-29')).toBe(true);
    expect(isDate('2027-02-29')).toBe(false);
    expect(isDate('2027-13-01')).toBe(false);
    expect(inOrder([{ from: '2027-01-01', to: '2027-01-01' }])).toBe(true);
    expect(inOrder([{ from: '2027-01-01', to: '2027-06-01' }])).toBe(false);
  });

  it('knows the guide cities however they are typed', () => {
    for (const name of ['Da Nang', 'Đà Nẵng', 'danang', 'DA-NANG', 'દા નાંગ'])
      expect(guideFor(name), name).toBe('da-nang');
    expect(guideFor('Hà Nội')).toBe('hanoi');
    expect(guideFor('Sa Pa')).toBe('sapa');
    expect(guideFor('Hue')).toBeUndefined();
  });
});

describe('currentDate', () => {
  it('uses India time before the trip', () => {
    // 19:00 UTC on 1 Nov is already 00:30 on 2 Nov in India.
    expect(currentDate(new Date('2026-11-01T19:00:00Z'))).toBe('2026-11-02');
  });

  it('switches to Vietnam time when the trip starts', () => {
    // Just after midnight on 5 Dec in India, it is already 01:40 on 5 Dec in Vietnam.
    expect(currentDate(new Date('2026-12-04T18:40:00Z'))).toBe('2026-12-05');
    // 18:00 UTC on 7 Dec is 01:00 on 8 Dec in Vietnam but still 7 Dec in the evening in India.
    expect(currentDate(new Date('2026-12-07T18:00:00Z'))).toBe('2026-12-08');
  });

  it('goes back to India time after the trip', () => {
    // 19:00 UTC on 17 Dec is already 18 Dec in both countries.
    expect(currentDate(new Date('2026-12-17T19:00:00Z'))).toBe('2026-12-18');
    // 17:30 UTC on 17 Dec is 00:30 on 18 Dec in Vietnam, and still 17 Dec in India, where the
    // family has just landed.
    expect(currentDate(new Date('2026-12-17T17:30:00Z'))).toBe('2026-12-17');
  });
});

describe('tripStatus', () => {
  it('counts the days left before the trip', () => {
    expect(tripStatus(new Date('2026-11-01T06:00:00Z'))).toEqual({ phase: 'before', daysLeft: 34 });
    expect(tripStatus(new Date('2026-12-04T06:00:00Z'))).toEqual({ phase: 'before', daysLeft: 1 });
  });

  it('gives the day number and place during the trip', () => {
    const first = tripStatus(new Date('2026-12-05T06:00:00Z'));
    expect(first).toMatchObject({ phase: 'during', day: 1, totalDays: 13 });

    const last = tripStatus(new Date('2026-12-17T06:00:00Z'));
    expect(last).toMatchObject({ phase: 'during', day: 13, totalDays: 13 });
    expect(last.phase === 'during' && last.stop.id).toBe('hanoi');
  });

  it('reports when the trip is over', () => {
    expect(tripStatus(new Date('2026-12-20T06:00:00Z'))).toEqual({ phase: 'after' });
  });
});

describe('stopOn', () => {
  it.each([
    ['2026-12-05', 'da-nang'],
    ['2026-12-07', 'da-nang'],
    ['2026-12-08', 'sapa'],
    ['2026-12-11', 'sapa'],
    ['2026-12-12', 'hanoi'],
    ['2026-12-16', 'hanoi'],
  ])('%s is %s', (date, id) => {
    expect(stopOn(date).id).toBe(id);
  });
});

describe('dates in words', () => {
  it('counts nights between dates', () => {
    expect(daysBetween('2026-12-05', '2026-12-08')).toBe(3);
    expect(daysBetween('2026-12-08', '2026-12-12')).toBe(4);
    expect(daysBetween('2026-12-12', '2026-12-16')).toBe(4);
  });

  it('writes dates with the right weekday', () => {
    expect(formatDateGu('2026-11-01')).toBe('રવિવાર, ૧ નવેમ્બર');
    expect(formatDateEn('2026-11-01')).toBe('Sunday, 1 November');
    expect(formatDateGu('2026-12-05')).toBe('શનિવાર, ૫ ડિસેમ્બર');
    expect(formatDateGu('2026-12-16')).toBe('બુધવાર, ૧૬ ડિસેમ્બર');
  });

  it('writes a date range', () => {
    expect(formatRangeGu('2026-12-08', '2026-12-12')).toBe('૮ થી ૧૨ ડિસેમ્બર');
  });
});
