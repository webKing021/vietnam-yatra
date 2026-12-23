import { batch, effect } from '@preact/signals';
import { EXAMPLE_DAYS } from '../content/example';
import {
  EXAMPLE_TRIP,
  addDays,
  daysBetween,
  readTrip,
  startingOn,
  trip,
  type Trip,
  type TripDate,
} from '../lib/trip';
import { stored } from './store';

const saved = stored('trip');
const days = stored('days');

// Set before the first screen draws, and again whenever the saved trip changes.
effect(() => {
  trip.value = readTrip(saved.data.value);
});

/** The day plans, moved with the trip when its first day changes. */
function movedDays(data: unknown, shift: number): Record<string, unknown> {
  if (typeof data !== 'object' || data === null) return {};
  return Object.fromEntries(
    Object.entries(data).map(([date, plan]) => [addDays(date, shift), plan]),
  );
}

/** Saves changes to the trip on this phone. Its day plans move along with its first day. */
export function changeTrip(next: Trip): boolean {
  const from = trip.value?.stops[0]?.from;
  const to = next.stops[0]?.from;
  return batch(() => {
    if (!saved.save(next)) return false;
    const shift = from && to ? daysBetween(from, to) : 0;
    if (shift !== 0) days.save(movedDays(days.data.value, shift));
    return true;
  });
}

/** Starts a new trip. What belonged to the last one goes; contacts and medicines stay. */
export function startTrip(next: Trip): boolean {
  return batch(() => {
    if (!saved.save(next)) return false;
    for (const name of ['days', 'hotels', 'meeting', 'spend'] as const)
      stored(name).save(undefined);
    return true;
  });
}

/** Opens the example, with its dates moved so that it starts on `start`. */
export function openExample(start: TripDate): boolean {
  return batch(
    () =>
      startTrip({ ...startingOn(EXAMPLE_TRIP, start), example: true }) &&
      days.save(
        Object.fromEntries(EXAMPLE_DAYS.map((plan, index) => [addDays(start, index), plan])),
      ),
  );
}
