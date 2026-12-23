import { describe, expect, it } from 'vitest';
import {
  ARRIVED_M,
  courseBetween,
  headingFrom,
  steadied,
  walkView,
  walkingMapLink,
  type Fix,
} from './walk';

// A made-up spot, and others a set distance north or east of it.
const HERE = { lat: 16.0544, lng: 108.2022 };
/** About 111 metres for each thousandth of a degree north. */
const north = (thousandths: number) => ({ lat: HERE.lat + thousandths / 1000, lng: HERE.lng });
const east = (thousandths: number) => ({ lat: HERE.lat, lng: HERE.lng + thousandths / 1000 });
const fix = (spot = HERE, accuracyMetres = 8): Fix => ({ spot, accuracyMetres });

describe('the compass', () => {
  it('reads an iPhone, which gives degrees clockwise from north', () => {
    expect(headingFrom({ webkitCompassHeading: 90 })).toBe(90);
    expect(headingFrom({ webkitCompassHeading: 0, alpha: 200 })).toBe(0);
  });

  it('reads an Android phone, which counts anticlockwise', () => {
    expect(headingFrom({ alpha: 0, absolute: true })).toBe(0);
    expect(headingFrom({ alpha: 90, absolute: true })).toBe(270);
    expect(headingFrom({ alpha: 270, absolute: true })).toBe(90);
  });

  it("doesn't trust a reading that isn't measured from north", () => {
    expect(headingFrom({ alpha: 90, absolute: false })).toBeUndefined();
    expect(headingFrom({ alpha: 90 })).toBeUndefined();
    expect(headingFrom({ alpha: null, absolute: true })).toBeUndefined();
    expect(headingFrom({ webkitCompassHeading: null })).toBeUndefined();
    expect(headingFrom({})).toBeUndefined();
  });

  it('is steadied a little at a time, the short way round', () => {
    expect(steadied(undefined, 370)).toBe(10);
    expect(steadied(100, 140, 0.25)).toBe(110);
    // From 350 to 10 is 20 degrees through north, not 340 the other way.
    expect(steadied(350, 10, 0.5)).toBe(0);
    expect(steadied(10, 350, 0.5)).toBe(0);
  });
});

describe('the way a person is walking, for a phone with no compass', () => {
  it('shows once they have walked far enough for the GPS to tell', () => {
    expect(courseBetween(fix(HERE), fix(north(0.05)))).toBeUndefined();
    expect(courseBetween(fix(HERE), fix(north(0.2)))).toBeCloseTo(0, 0);
    expect(courseBetween(fix(HERE), fix(east(0.2)))).toBeCloseTo(90, 0);
  });

  it('waits for more steps when the GPS is vague', () => {
    expect(courseBetween(fix(HERE, 80), fix(north(0.2), 80))).toBeUndefined();
    expect(courseBetween(fix(HERE, 80), fix(north(0.5), 80))).toBeCloseTo(0, 0);
  });
});

describe('what the screen shows', () => {
  const target = north(3); // about 330 metres north

  it('waits for the first GPS fix', () => {
    expect(walkView({ target, fix: undefined, heading: 0, course: undefined })).toEqual({
      kind: 'waiting',
    });
  });

  it('points straight ahead when the phone faces the place', () => {
    const view = walkView({ target, fix: fix(), heading: 0, course: undefined });
    expect(view.kind).toBe('arrow');
    if (view.kind !== 'arrow') return;
    expect(view.turn).toBeCloseTo(0, 0);
    expect(view.metres).toBeCloseTo(333.6, 0);
    expect(view.from).toBe('compass');
    expect(view.weak).toBe(false);
  });

  it('turns the arrow as the person turns', () => {
    const facing = (heading: number) => {
      const view = walkView({ target, fix: fix(), heading, course: undefined });
      return view.kind === 'arrow' ? Math.round(view.turn) : undefined;
    };
    // Facing east, north is to the left. Facing west, it is to the right.
    expect(facing(90)).toBe(-90);
    expect(facing(270)).toBe(90);
    expect(facing(180)).toBe(-180);
  });

  it('uses the way the person walks when there is no compass', () => {
    const view = walkView({ target, fix: fix(), heading: undefined, course: 90 });
    expect(view.kind).toBe('arrow');
    if (view.kind !== 'arrow') return;
    expect(Math.round(view.turn)).toBe(-90);
    expect(view.from).toBe('walking');
  });

  it('names the direction until the phone can tell which way it points', () => {
    const view = walkView({ target, fix: fix(), heading: undefined, course: undefined });
    expect(view.kind).toBe('no-compass');
    if (view.kind !== 'no-compass') return;
    expect(view.bearing).toBeCloseTo(0, 0);
  });

  it('warns when the GPS is vague', () => {
    const view = walkView({ target, fix: fix(HERE, 90), heading: 0, course: undefined });
    expect(view.kind === 'arrow' && view.weak).toBe(true);
  });

  it('says the person has arrived within a few steps of the place', () => {
    const close = walkView({ target: north(0.2), fix: fix(), heading: 0, course: undefined });
    expect(close.kind).toBe('arrived');
    expect(ARRIVED_M).toBeGreaterThanOrEqual(20);
    const notYet = walkView({ target: north(0.4), fix: fix(), heading: 0, course: undefined });
    expect(notYet.kind).toBe('arrow');
  });

  it('says to take a taxi beyond two kilometres', () => {
    const near = walkView({ target: north(17), fix: fix(), heading: 0, course: undefined });
    expect(near.kind).toBe('arrow');
    const far = walkView({ target: north(19), fix: fix(), heading: 0, course: undefined });
    expect(far.kind).toBe('too-far');
  });
});

it('the map link asks Google Maps for walking directions to the place', () => {
  expect(walkingMapLink({ lat: 16.0544, lng: 108.2022 })).toBe(
    'https://www.google.com/maps/dir/?api=1&destination=16.0544,108.2022&travelmode=walking',
  );
});
