import {
  TOO_FAR_TO_WALK_M,
  bearingDegrees,
  distanceMetres,
  turnDegrees,
  type Spot,
} from './places';

/*
 * The walk-back arrow, worked out from what the phone's GPS and compass say. Everything here
 * is plain sums with no phone parts in it, so the tests can check every case.
 */

/** Where the phone is, and how sure the GPS is, in metres. */
export interface Fix {
  spot: Spot;
  accuracyMetres: number;
}

/** What a compass reading from the phone carries. Phones differ, so every part is optional. */
export interface CompassReading {
  /** iPhone: degrees clockwise from north, ready to use. */
  webkitCompassHeading?: number | null;
  /** Android: degrees anticlockwise from north, when `absolute` is true. */
  alpha?: number | null;
  absolute?: boolean;
}

const wrap = (degrees: number) => ((degrees % 360) + 360) % 360;

/**
 * Which way the top of the phone points, in degrees clockwise from north, or nothing when
 * the reading can't be trusted. It holds for a phone held upright, which is how the app is
 * used: a phone turned on its side is asked to turn back, rather than guess at its angle.
 */
export function headingFrom(reading: CompassReading): number | undefined {
  const iphone = reading.webkitCompassHeading;
  if (typeof iphone === 'number' && Number.isFinite(iphone)) return wrap(iphone);
  // Without `absolute`, alpha counts from wherever the phone pointed when the page opened.
  if (reading.absolute !== true) return undefined;
  const alpha = reading.alpha;
  if (typeof alpha !== 'number' || !Number.isFinite(alpha)) return undefined;
  return wrap(360 - alpha);
}

/**
 * Steadies a jittery compass: moves part of the way from the last heading to the new one,
 * the short way round, so the arrow glides instead of twitching.
 */
export function steadied(last: number | undefined, next: number, share = 0.25): number {
  if (last === undefined) return wrap(next);
  return wrap(last + turnDegrees(next, last) * share);
}

/** A walker has to cover this much before two GPS fixes say which way they are going. */
export const COURSE_STEP_M = 12;

/**
 * Which way the person is walking, from two GPS fixes, for a phone with no compass. Nothing
 * until they have moved far enough for the GPS to tell.
 */
export function courseBetween(from: Fix, to: Fix): number | undefined {
  const moved = distanceMetres(from.spot, to.spot);
  const unsure = Math.max(from.accuracyMetres, to.accuracyMetres);
  if (moved < COURSE_STEP_M || moved < unsure / 2) return undefined;
  return bearingDegrees(from.spot, to.spot);
}

/** Closer than this counts as there: GPS can't do better among buildings. */
export const ARRIVED_M = 25;
/** A fix vaguer than this gets a warning, because the arrow may be off. */
export const WEAK_GPS_M = 60;

/**
 * What the screen shows.
 * - waiting: no GPS fix yet.
 * - arrived: close enough to look around for it.
 * - too-far: further than is sensible to walk, so take a taxi.
 * - arrow: turn the arrow by `turn` degrees, where 0 is straight ahead.
 * - no-compass: the phone can't say which way it points, so name the direction instead.
 */
export type WalkView =
  | { kind: 'waiting' }
  | { kind: 'arrived'; metres: number }
  | { kind: 'too-far'; metres: number }
  | { kind: 'arrow'; metres: number; turn: number; weak: boolean; from: 'compass' | 'walking' }
  | { kind: 'no-compass'; metres: number; bearing: number; weak: boolean };

interface WalkState {
  target: Spot;
  fix: Fix | undefined;
  /** From the compass, when the phone has one. */
  heading: number | undefined;
  /** From the last few steps walked, when it doesn't. */
  course: number | undefined;
}

export function walkView({ target, fix, heading, course }: WalkState): WalkView {
  if (fix === undefined) return { kind: 'waiting' };
  const metres = distanceMetres(fix.spot, target);
  if (metres <= ARRIVED_M) return { kind: 'arrived', metres };
  if (metres > TOO_FAR_TO_WALK_M) return { kind: 'too-far', metres };

  const bearing = bearingDegrees(fix.spot, target);
  const weak = fix.accuracyMetres > WEAK_GPS_M;
  if (heading !== undefined) {
    return { kind: 'arrow', metres, turn: turnDegrees(bearing, heading), weak, from: 'compass' };
  }
  if (course !== undefined) {
    return { kind: 'arrow', metres, turn: turnDegrees(bearing, course), weak, from: 'walking' };
  }
  return { kind: 'no-compass', metres, bearing, weak };
}

/** Walking directions in Google Maps, which needs internet. */
export function walkingMapLink(target: Spot): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${target.lat},${target.lng}&travelmode=walking`;
}
