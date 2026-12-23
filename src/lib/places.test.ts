import { describe, expect, it } from 'vitest';
import {
  bearingDegrees,
  checkHotels,
  checkMeeting,
  compassWord,
  distanceMetres,
  formatDistance,
  formatSpot,
  hotelsDocument,
  hotelsFormFrom,
  meetingDocument,
  meetingEnds,
  meetingIsOn,
  parseSpot,
  readHotels,
  readMeeting,
  turnDegrees,
  type HotelsForm,
} from './places';

// Made-up places, near the middle of each city.
const DA_NANG = { lat: 16.0544, lng: 108.2022 };
const HANOI = { lat: 21.0285, lng: 105.8542 };

const EMPTY: HotelsForm = {
  'da-nang': { name: '', address: '', spot: '' },
  sapa: { name: '', address: '', spot: '' },
  hanoi: { name: '', address: '', spot: '' },
};

describe('coordinates', () => {
  it('are read as Google Maps copies them', () => {
    expect(parseSpot('16.04710, 108.23770')).toEqual({ lat: 16.0471, lng: 108.2377 });
    expect(parseSpot(' (21.0285,105.8542) ')).toEqual({ lat: 21.0285, lng: 105.8542 });
    expect(parseSpot('16.0471 108.2377')).toEqual({ lat: 16.0471, lng: 108.2377 });
    expect(parseSpot('-33.8688, 151.2093')).toEqual({ lat: -33.8688, lng: 151.2093 });
  });

  it('give nothing back when they are not a place on Earth', () => {
    // The two numbers the wrong way round, which for Vietnam is never a valid latitude.
    expect(parseSpot('108.2377, 16.0471')).toBeUndefined();
    expect(parseSpot('16.0471')).toBeUndefined();
    expect(parseSpot('16.0471, 208.2377')).toBeUndefined();
    expect(parseSpot('https://maps.app.goo.gl/abc123')).toBeUndefined();
    expect(parseSpot('16.0471, 108.2377, 5')).toBeUndefined();
    expect(parseSpot('')).toBeUndefined();
  });

  it('are written back to about a metre', () => {
    expect(formatSpot({ lat: 16.0471, lng: 108.2377 })).toBe('16.04710, 108.23770');
    expect(parseSpot(formatSpot(DA_NANG))).toEqual(DA_NANG);
  });
});

describe('distance', () => {
  it('is nothing between a place and itself', () => {
    expect(distanceMetres(DA_NANG, DA_NANG)).toBe(0);
  });

  it('is about 111 metres for a thousandth of a degree north', () => {
    const north = { lat: DA_NANG.lat + 0.001, lng: DA_NANG.lng };
    expect(distanceMetres(DA_NANG, north)).toBeCloseTo(111.2, 0);
  });

  it('is about 600 km from Da Nang to Hanoi, the same both ways', () => {
    const there = distanceMetres(DA_NANG, HANOI);
    expect(there / 1000).toBeGreaterThan(590);
    expect(there / 1000).toBeLessThan(620);
    expect(distanceMetres(HANOI, DA_NANG)).toBeCloseTo(there, 3);
  });
});

describe('the way to go', () => {
  const step = 0.001;

  it('is 0 for north, 90 for east, 180 for south and 270 for west', () => {
    expect(bearingDegrees(DA_NANG, { ...DA_NANG, lat: DA_NANG.lat + step })).toBeCloseTo(0, 1);
    expect(bearingDegrees(DA_NANG, { ...DA_NANG, lng: DA_NANG.lng + step })).toBeCloseTo(90, 1);
    expect(bearingDegrees(DA_NANG, { ...DA_NANG, lat: DA_NANG.lat - step })).toBeCloseTo(180, 1);
    expect(bearingDegrees(DA_NANG, { ...DA_NANG, lng: DA_NANG.lng - step })).toBeCloseTo(270, 1);
  });

  it('is north-north-west from Da Nang to Hanoi', () => {
    const bearing = bearingDegrees(DA_NANG, HANOI);
    expect(bearing).toBeGreaterThan(315);
    expect(bearing).toBeLessThan(345);
  });

  it('turns the arrow by the way to go less the way the phone points', () => {
    expect(turnDegrees(90, 90)).toBe(0);
    expect(turnDegrees(90, 0)).toBe(90);
    expect(turnDegrees(0, 90)).toBe(-90);
    // Across north, it takes the short way round.
    expect(turnDegrees(10, 350)).toBe(20);
    expect(turnDegrees(350, 10)).toBe(-20);
    expect(turnDegrees(180, 0)).toBe(-180);
  });

  it('has a word for each of the eight directions, in both languages', () => {
    expect(compassWord(0).en).toBe('north');
    expect(compassWord(44).en).toBe('north-east');
    expect(compassWord(90).en).toBe('east');
    expect(compassWord(225).en).toBe('south-west');
    expect(compassWord(350).en).toBe('north');
    expect(compassWord(-90).en).toBe('west');
    for (const bearing of [0, 45, 90, 135, 180, 225, 270, 315]) {
      expect(compassWord(bearing).gu).toMatch(/^[઀-૿-]+$/);
      expect(compassWord(bearing).en).toMatch(/^[a-z-]+$/);
    }
  });
});

describe('a distance to read at a glance', () => {
  it('rounds to 10 metres, then uses kilometres', () => {
    expect(formatDistance(4, 'en')).toBe('0 m');
    expect(formatDistance(347, 'en')).toBe('350 m');
    expect(formatDistance(994, 'en')).toBe('990 m');
    expect(formatDistance(996, 'en')).toBe('1.0 km');
    expect(formatDistance(1249, 'en')).toBe('1.2 km');
  });

  it('uses Gujarati digits and words in Gujarati', () => {
    expect(formatDistance(347, 'gu')).toBe('૩૫૦ મીટર');
    expect(formatDistance(1249, 'gu')).toBe('૧.૨ કિમી');
  });
});

describe('the meeting point', () => {
  // Vietnam is 7 hours ahead of UTC, so 4 in the morning there is 21:00 UTC the day before.
  const at = (text: string) => Date.parse(text);

  it('lasts until 4 in the morning in Vietnam', () => {
    // Set at 3 in the afternoon in Vietnam on 9 December.
    expect(meetingEnds(at('2026-12-09T08:00:00Z'))).toBe(at('2026-12-09T21:00:00Z'));
    // Set at 11 at night: the same 4 in the morning.
    expect(meetingEnds(at('2026-12-09T16:00:00Z'))).toBe(at('2026-12-09T21:00:00Z'));
    // Set at 5 in the morning on the 10th: it lasts until the next morning.
    expect(meetingEnds(at('2026-12-09T22:00:00Z'))).toBe(at('2026-12-10T21:00:00Z'));
  });

  it("ends at 4 in the destination's own morning", () => {
    // Rome is an hour ahead of UTC in December, so its 4 in the morning is 03:00 UTC.
    expect(meetingEnds(at('2026-12-09T15:00:00Z'), 'Europe/Rome')).toBe(at('2026-12-10T03:00:00Z'));
  });

  it('is on until then, and off after', () => {
    const meeting = { name: 'Fountain', spot: DA_NANG, setAt: at('2026-12-09T08:00:00Z') };
    expect(meetingIsOn(meeting, new Date('2026-12-09T08:00:01Z'))).toBe(true);
    expect(meetingIsOn(meeting, new Date('2026-12-09T20:59:00Z'))).toBe(true);
    expect(meetingIsOn(meeting, new Date('2026-12-09T21:00:00Z'))).toBe(false);
    expect(meetingIsOn(meeting, new Date('2026-12-12T08:00:00Z'))).toBe(false);
  });

  it('is read only when it is whole', () => {
    const saved = { name: ' Fountain ', lat: 16.05, lng: 108.2, setAt: 1000 };
    expect(readMeeting(saved)).toEqual({
      name: 'Fountain',
      spot: { lat: 16.05, lng: 108.2 },
      setAt: 1000,
    });
    expect(readMeeting({ ...saved, name: '' })).toBeUndefined();
    expect(readMeeting({ ...saved, lat: '16.05' })).toBeUndefined();
    expect(readMeeting({ ...saved, lat: 160 })).toBeUndefined();
    expect(readMeeting({ ...saved, setAt: undefined })).toBeUndefined();
    expect(readMeeting(undefined)).toBeUndefined();
  });

  it('needs a name and coordinates before it is saved', () => {
    expect(checkMeeting('Fountain', '16.05, 108.2')).toEqual([]);
    expect(checkMeeting(' ', '16.05, 108.2')).toEqual(['name']);
    expect(checkMeeting('Fountain', 'near the bridge')).toEqual(['spot']);
    expect(checkMeeting('', '')).toEqual(['name', 'spot']);

    const now = new Date('2026-12-09T08:00:00Z');
    expect(meetingDocument(' Fountain ', '16.05, 108.2', now)).toEqual({
      name: 'Fountain',
      lat: 16.05,
      lng: 108.2,
      setAt: now.getTime(),
    });
    expect(meetingDocument('', '16.05, 108.2', now)).toBeUndefined();
    expect(meetingDocument('Fountain', '', now)).toBeUndefined();
  });
});

describe('the hotels', () => {
  const form: HotelsForm = {
    ...EMPTY,
    'da-nang': {
      name: ' Example Hotel ',
      address: ' 1 Example Street \n\n Example Ward, Da Nang ',
      spot: '16.0544, 108.2022',
    },
    hanoi: { name: 'Example House', address: '', spot: '' },
  };

  it('are saved trimmed, with empty boxes and cities left out', () => {
    expect(hotelsDocument(form)).toEqual({
      'da-nang': {
        name: 'Example Hotel',
        address: '1 Example Street\nExample Ward, Da Nang',
        lat: 16.0544,
        lng: 108.2022,
      },
      hanoi: { name: 'Example House' },
    });
    expect(hotelsDocument(EMPTY)).toEqual({});
  });

  it('come back as they were saved, for the card and for the form', () => {
    const saved = hotelsDocument(form);
    expect(readHotels(saved)).toEqual({
      'da-nang': {
        name: 'Example Hotel',
        address: ['1 Example Street', 'Example Ward, Da Nang'],
        spot: DA_NANG,
      },
      hanoi: { name: 'Example House' },
    });
    expect(hotelsFormFrom(saved)).toEqual({
      ...EMPTY,
      'da-nang': {
        name: 'Example Hotel',
        address: '1 Example Street\nExample Ward, Da Nang',
        spot: '16.05440, 108.20220',
      },
      hanoi: { name: 'Example House', address: '', spot: '' },
    });
    expect(hotelsFormFrom(undefined)).toEqual(EMPTY);
  });

  it('leave out anything that cannot be used', () => {
    expect(readHotels({ sapa: { name: 5, lat: 22.3, lng: 'east' }, paris: { name: 'X' } })).toEqual(
      {},
    );
    expect(readHotels({ sapa: { lat: 22.3364, lng: 103.8438 } })).toEqual({
      sapa: { spot: { lat: 22.3364, lng: 103.8438 } },
    });
    expect(readHotels('hotels')).toEqual({});
  });

  it('point out coordinates that cannot be read, city by city', () => {
    expect(checkHotels(form)).toEqual([]);
    expect(
      checkHotels({ ...form, sapa: { name: '', address: '', spot: 'https://maps.app.goo.gl/x' } }),
    ).toEqual(['sapa']);
  });
});
