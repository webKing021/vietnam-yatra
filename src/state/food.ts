import { signal } from '@preact/signals';
import {
  GUIDE_CITIES,
  currentDate,
  stopOn,
  stops,
  tripStatus,
  type GuideCity,
  type TripDate,
} from '../lib/trip';
import { now } from './clock';

/** The city tab picked on the Food screen. Until one is picked, it follows the date. */
export const pickedCity = signal<GuideCity | undefined>(undefined);

/** The guide's cities on this trip, in its order. All of them, when the trip has none. */
export function guideCities(): readonly GuideCity[] {
  const cities = [...new Set(stops().flatMap((stop) => stop.guide ?? []))];
  return cities.length > 0 ? cities : GUIDE_CITIES;
}

/** The city to open on: where the family is that day, or the trip's first guide city. */
export function cityOn(date: TripDate): GuideCity {
  return stopOn(date).guide ?? guideCities()[0] ?? 'da-nang';
}

/** The guide city the family is in today, during the trip. */
export function hereNow(): GuideCity | undefined {
  const status = tripStatus(now.value);
  return status.phase === 'during' ? status.stop.guide : undefined;
}

/** The city Food shows: the one picked, or where the family is that day. */
export function foodCity(): GuideCity {
  const picked = pickedCity.value;
  return picked && guideCities().includes(picked) ? picked : cityOn(currentDate(now.value));
}
