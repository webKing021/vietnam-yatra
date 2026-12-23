import { EMPTY_DAY, readDay, type DayPlan, type Weather } from '../lib/plan';
import type { TripDate } from '../lib/trip';
import { stored } from './store';

const saved = stored('days');

function allDays(): Record<TripDate, unknown> {
  const data = saved.data.value;
  return typeof data === 'object' && data !== null ? (data as Record<TripDate, unknown>) : {};
}

/** One day's plan, or an empty one when it hasn't been made yet. */
export function dayPlan(date: TripDate): DayPlan {
  const day = allDays()[date];
  return day === undefined ? EMPTY_DAY : readDay(day);
}

export function saveDay(date: TripDate, day: { items: unknown[]; weather: Weather }): boolean {
  return saved.save({ ...allDays(), [date]: { ...day, updatedAt: Date.now() } });
}

/** Switches a day between the clear-weather plan and the rain or fog plan. */
export function switchWeather(date: TripDate, weather: Weather): boolean {
  return saveDay(date, { items: dayPlan(date).items, weather });
}
