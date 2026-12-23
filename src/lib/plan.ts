import {
  addDays,
  currentDate,
  currentTrip,
  daysBetween,
  tripEnd,
  tripStart,
  type TripDate,
} from './trip';

/*
 * Each day's plan: what happens when, typed on Manage and kept on this phone, so Today
 * shows it offline. Each day has a clear-weather plan and a rain or fog plan, and one is on.
 */

export const MOST_ITEMS = 15;
export const WHAT_LIMIT = 80;
export const WHERE_LIMIT = 80;

export const PLAN_KINDS = ['place', 'food', 'ride', 'tour', 'rest'] as const;
export type PlanKind = (typeof PLAN_KINDS)[number];

/** How hard a place is for older people: walking, slopes, crowds. '' means not rated. */
export const COMFORTS = ['easy', 'medium', 'hard'] as const;
export type Comfort = (typeof COMFORTS)[number];

/** Which plan an item belongs to. */
export const WHICH_PLAN = ['both', 'clear', 'rain'] as const;
export type WhichPlan = (typeof WHICH_PLAN)[number];

export type Weather = 'clear' | 'rain';

export interface PlanItem {
  /** 24-hour local time, "14:30", or '' when it has no set time. */
  time: string;
  what: string;
  /** The place, as typed. May be empty. */
  where: string;
  kind: PlanKind;
  comfort: Comfort | '';
  /** Lots of steps or slopes. */
  steps: boolean;
  /** Toilets are there. */
  toilets: boolean;
  which: WhichPlan;
}

export interface DayPlan {
  items: PlanItem[];
  weather: Weather;
  /** When it was last saved, in milliseconds. */
  updatedAt?: number;
}

export const EMPTY_ITEM: PlanItem = {
  time: '',
  what: '',
  where: '',
  kind: 'place',
  comfort: '',
  steps: false,
  toilets: false,
  which: 'both',
};

export const EMPTY_DAY: DayPlan = { items: [], weather: 'clear' };

/** The trip's days, which each have a plan. */
export function planDates(): TripDate[] {
  const start = tripStart();
  return Array.from({ length: daysBetween(start, tripEnd()) + 1 }, (_, index) =>
    addDays(start, index),
  );
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isTime(value: string): boolean {
  return TIME.test(value);
}

function oneOf<T extends string>(list: readonly T[], value: unknown, fallback: T): T {
  return typeof value === 'string' && (list as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function text(record: Record<string, unknown>, key: string, limit: number): string {
  const value = record[key];
  return typeof value === 'string' ? value.trim().slice(0, limit) : '';
}

function itemFrom(value: unknown): PlanItem {
  if (typeof value !== 'object' || value === null) return EMPTY_ITEM;
  const record = value as Record<string, unknown>;
  const time = text(record, 'time', 5);
  return {
    time: isTime(time) ? time : '',
    what: text(record, 'what', WHAT_LIMIT),
    where: text(record, 'where', WHERE_LIMIT),
    kind: oneOf(PLAN_KINDS, record.kind, 'place'),
    comfort: oneOf<Comfort | ''>([...COMFORTS, ''], record.comfort, ''),
    steps: record.steps === true,
    toilets: record.toilets === true,
    which: oneOf(WHICH_PLAN, record.which, 'both'),
  };
}

/** A day's plan as stored. Anything unreadable is left out rather than shown wrong. */
export function readDay(data: unknown): DayPlan {
  if (typeof data !== 'object' || data === null) return EMPTY_DAY;
  const record = data as Record<string, unknown>;
  const items = Array.isArray(record.items) ? record.items.slice(0, MOST_ITEMS) : [];
  const updatedAt = record.updatedAt;
  return {
    items: items.map(itemFrom).filter((item) => item.what !== ''),
    weather: record.weather === 'rain' ? 'rain' : 'clear',
    ...(typeof updatedAt === 'number' ? { updatedAt } : {}),
  };
}

/** Timed items in time order, then those without a time, in the order typed. */
export function inTimeOrder<T extends { time: string }>(items: readonly T[]): T[] {
  const timed = items.filter((item) => item.time !== '');
  const untimed = items.filter((item) => item.time === '');
  return [...timed.sort((a, b) => a.time.localeCompare(b.time)), ...untimed];
}

/** What the family does that day, in the plan that is switched on. */
export function itemsFor(day: DayPlan, weather: Weather = day.weather): PlanItem[] {
  return inTimeOrder(day.items.filter((item) => item.which === 'both' || item.which === weather));
}

/** Whether the day has a separate plan for rain or fog, so the switch means something. */
export function hasRainPlan(day: DayPlan): boolean {
  return day.items.some((item) => item.which !== 'both');
}

/**
 * Where the day has got to at `time` ("14:05"): the item happening now, which is the last one
 * already started, and the next one with a time.
 */
export function whereNow(
  items: readonly PlanItem[],
  time: string,
): { now?: PlanItem; next?: PlanItem } {
  const timed = items.filter((item) => item.time !== '');
  const started = timed.filter((item) => item.time <= time);
  const now = started[started.length - 1];
  const next = timed.find((item) => item.time > time);
  return { ...(now ? { now } : {}), ...(next ? { next } : {}) };
}

/**
 * The time of day the family is living in, "14:05", whatever the phone's own clock zone is:
 * home time before and after the trip, the destination's time during it, like `currentDate`.
 */
export function familyTime(now: Date): string {
  const date = currentDate(now);
  const { zone: away, homeZone } = currentTrip();
  const zone = date >= tripStart() && date <= tripEnd() ? away : homeZone;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '00';
  return `${part('hour')}:${part('minute')}`;
}

export type DayPart = 'morning' | 'afternoon' | 'evening' | 'night';

/** Gujarati says the part of the day, not am or pm. `time` is "14:30". */
export function dayPart(time: string): DayPart {
  const hours = Number(time.slice(0, 2));
  if (hours >= 4 && hours < 12) return 'morning';
  if (hours >= 12 && hours < 17) return 'afternoon';
  if (hours >= 17 && hours < 21) return 'evening';
  return 'night';
}

/** The form on Manage: the items typed so far, and one empty row to add another. */
export function withEmptyItem(rows: readonly PlanItem[]): PlanItem[] {
  let end = rows.length;
  while (end > 0 && isEmpty(rows[end - 1] ?? EMPTY_ITEM)) end -= 1;
  const typed = rows.slice(0, end);
  return typed.length >= MOST_ITEMS ? typed : [...typed, EMPTY_ITEM];
}

function isEmpty(row: PlanItem): boolean {
  return row.time.trim() === '' && row.what.trim() === '' && row.where.trim() === '';
}

export type ItemProblem = 'time' | 'what';

export function checkItems(rows: readonly PlanItem[]): Map<number, ItemProblem> {
  const problems = new Map<number, ItemProblem>();
  rows.forEach((row, index) => {
    if (isEmpty(row)) return;
    if (row.time.trim() !== '' && !isTime(row.time.trim())) problems.set(index, 'time');
    else if (row.what.trim() === '') problems.set(index, 'what');
  });
  return problems;
}

/** What is saved: each filled item, trimmed, in time order. */
export function dayDocument(
  rows: readonly PlanItem[],
  weather: Weather,
): { items: PlanItem[]; weather: Weather } {
  const items = rows
    .filter((row) => !isEmpty(row))
    .map((row) => ({
      ...row,
      time: row.time.trim(),
      what: row.what.trim().slice(0, WHAT_LIMIT),
      where: row.where.trim().slice(0, WHERE_LIMIT),
    }))
    .slice(0, MOST_ITEMS);
  return { items: inTimeOrder(items), weather };
}
