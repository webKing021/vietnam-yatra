import { signal } from '@preact/signals';
import { findCurrency } from './currency';
import { GU_MONTHS, GU_WEEKDAYS, guDigits } from './gujarati';
import type { Words } from './language';

const DAY_IN_MS = 86_400_000;

/** A calendar date written as YYYY-MM-DD, which also sorts correctly as text. */
export type TripDate = string;

/** The cities the Vietnam guide knows: places to eat, hospitals and what to wear. */
export const GUIDE_CITIES = ['da-nang', 'sapa', 'hanoi'] as const;
export type GuideCity = (typeof GUIDE_CITIES)[number];

export const GUIDE_CITY_NAMES: Record<GuideCity, Words> = {
  'da-nang': { gu: 'દા નાંગ', en: 'Da Nang' },
  sapa: { gu: 'સાપા', en: 'Sapa' },
  hanoi: { gu: 'હનોઈ', en: 'Hanoi' },
};

/** The poster a stop is shown with: the coast, the mountains or the city. */
export type StopScene = GuideCity | 'departure';

export const RIDES = ['plane', 'car', 'train', 'bus', 'boat', 'walk'] as const;
export type Ride = (typeof RIDES)[number];

/** How the family gets somewhere: "Flight to Hanoi, then car to Sapa". May be empty. */
export interface Leg extends Words {
  ride: Ride;
}

export interface Stop extends Words {
  id: string;
  from: TripDate;
  to: TripDate;
  scene: StopScene;
  /** Set when the Vietnam guide covers this place. */
  guide?: GuideCity;
  /** Getting there. */
  leg: Leg;
}

export interface Trip {
  name: string;
  /** Vietnam has a guide: cards in Vietnamese, food, prices and hospitals. */
  country: 'vietnam' | 'other';
  /** Time zones, such as Asia/Kolkata. */
  homeZone: string;
  zone: string;
  /** Currency codes, such as INR and VND. */
  home: string;
  local: string;
  travellers: number;
  stops: readonly Stop[];
  homeward: Leg;
  /** The trip the app comes with, to look around before planning one. */
  example?: boolean;
}

export const VIETNAM = { zone: 'Asia/Ho_Chi_Minh', local: 'VND' } as const;

/** The family trip this app was first made for, kept as the example. */
export const EXAMPLE_TRIP: Trip = {
  name: 'Vietnam family trip',
  country: 'vietnam',
  homeZone: 'Asia/Kolkata',
  zone: 'Asia/Ho_Chi_Minh',
  home: 'INR',
  local: 'VND',
  travellers: 4,
  stops: [
    {
      id: 'da-nang',
      ...GUIDE_CITY_NAMES['da-nang'],
      from: '2026-12-05',
      to: '2026-12-08',
      scene: 'da-nang',
      guide: 'da-nang',
      leg: {
        gu: 'વિમાનમાં હનોઈ, પછી દા નાંગ',
        // The no-break space keeps Da Nang on one line.
        en: 'Flight to Hanoi, then Da\u00a0Nang',
        ride: 'plane',
      },
    },
    {
      id: 'sapa',
      ...GUIDE_CITY_NAMES.sapa,
      from: '2026-12-08',
      to: '2026-12-12',
      scene: 'sapa',
      guide: 'sapa',
      leg: {
        gu: 'વિમાનમાં હનોઈ, પછી ગાડીમાં સાપા',
        en: 'Flight to Hanoi, then car to Sapa',
        ride: 'car',
      },
    },
    {
      id: 'hanoi',
      ...GUIDE_CITY_NAMES.hanoi,
      from: '2026-12-12',
      to: '2026-12-17',
      scene: 'hanoi',
      guide: 'hanoi',
      leg: { gu: 'ગાડીમાં હનોઈ', en: 'Car to Hanoi', ride: 'car' },
    },
  ],
  homeward: { gu: 'હનોઈથી ઘરે', en: 'Hanoi to home', ride: 'plane' },
};

/** The trip on this phone. Undefined until one is planned, opened or tried. See state/trip.ts. */
export const trip = signal<Trip | undefined>(undefined);

/** The trip in use. Before there is one, the example's shape, so nothing has to guess. */
export function currentTrip(): Trip {
  return trip.value ?? EXAMPLE_TRIP;
}

export function stops(): readonly Stop[] {
  return currentTrip().stops;
}

export function tripStart(): TripDate {
  return (stops()[0] as Stop).from;
}

export function tripEnd(): TripDate {
  return (stops()[stops().length - 1] as Stop).to;
}

/** Whether the Vietnam guide applies: its cards, food, prices and hospitals. */
export function hasGuide(): boolean {
  return currentTrip().country === 'vietnam';
}

export function isDate(value: unknown): value is TripDate {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = split(value);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function isZone(value: unknown): value is string {
  if (typeof value !== 'string' || value === '') return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export const MOST_STOPS = 12;
export const MOST_DAYS = 120;
export const NAME_LIMIT = 40;
export const LEG_LIMIT = 80;
export const MOST_TRAVELLERS = 20;

function text(value: unknown, limit: number): string {
  return typeof value === 'string' ? value.trim().slice(0, limit) : '';
}

/** Words typed in one language show in both. */
function wordsFrom(value: unknown, limit: number): Words {
  const { gu, en } = (typeof value === 'object' && value !== null ? value : {}) as Partial<Words>;
  const english = text(en, limit);
  const gujarati = text(gu, limit);
  return { gu: gujarati || english, en: english || gujarati };
}

function legFrom(value: unknown): Leg {
  const { ride } = (typeof value === 'object' && value !== null ? value : {}) as Partial<Leg>;
  return {
    ...wordsFrom(value, LEG_LIMIT),
    ride: RIDES.includes(ride as Ride) ? (ride as Ride) : 'plane',
  };
}

function isCity(value: unknown): value is GuideCity {
  return (GUIDE_CITIES as readonly unknown[]).includes(value);
}

function stopFrom(value: unknown): Stop | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { id, from, to, scene, guide, leg } = value as Record<string, unknown>;
  const name = wordsFrom(value, NAME_LIMIT);
  if (typeof id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(id) || name.en === '') return undefined;
  if (!isDate(from) || !isDate(to) || from > to) return undefined;
  return {
    id,
    ...name,
    from,
    to,
    scene: isCity(scene) ? scene : 'departure',
    ...(isCity(guide) ? { guide } : {}),
    leg: legFrom(leg),
  };
}

/** Whether the stops follow one another without overlapping, in a trip of a sensible length. */
export function inOrder(list: readonly { from: TripDate; to: TripDate }[]): boolean {
  const first = list[0];
  const last = list[list.length - 1];
  if (!first || !last) return false;
  if (daysBetween(first.from, last.to) >= MOST_DAYS) return false;
  return list.every((stop, index) => {
    const before = list[index - 1];
    return stop.from <= stop.to && (before === undefined || stop.from >= before.to);
  });
}

/** Reads a trip saved on the phone or in a trip file. A damaged one is refused whole. */
export function readTrip(data: unknown): Trip | undefined {
  if (typeof data !== 'object' || data === null) return undefined;
  const saved = data as Record<string, unknown>;
  const list = Array.isArray(saved.stops) ? saved.stops : [];
  if (list.length === 0 || list.length > MOST_STOPS) return undefined;
  const found = list.map(stopFrom);
  if (!found.every((stop) => stop !== undefined) || !inOrder(found)) return undefined;
  if (new Set(found.map((stop) => stop.id)).size !== found.length) return undefined;
  if (!isZone(saved.homeZone) || !isZone(saved.zone)) return undefined;
  const home = findCurrency(saved.home);
  const local = findCurrency(saved.local);
  if (!home || !local) return undefined;
  const vietnam = saved.country === 'vietnam';
  const people = Number(saved.travellers);
  return {
    name: text(saved.name, NAME_LIMIT) || 'Trip',
    country: vietnam ? 'vietnam' : 'other',
    homeZone: saved.homeZone,
    // The guide is in dong and Vietnam's time, so a trip there always is too.
    zone: vietnam ? VIETNAM.zone : saved.zone,
    home: home.code,
    local: vietnam ? VIETNAM.local : local.code,
    travellers: Number.isInteger(people) ? Math.min(MOST_TRAVELLERS, Math.max(1, people)) : 1,
    stops: found,
    homeward: legFrom(saved.homeward),
    ...(saved.example === true ? { example: true } : {}),
  };
}

export function addDays(date: TripDate, days: number): TripDate {
  return new Date(toUtc(date) + days * DAY_IN_MS).toISOString().slice(0, 10);
}

/** The same trip, starting on another day. */
export function startingOn(plan: Trip, start: TripDate): Trip {
  const shift = daysBetween((plan.stops[0] as Stop).from, start);
  return {
    ...plan,
    stops: plan.stops.map((stop) => ({
      ...stop,
      from: addDays(stop.from, shift),
      to: addDays(stop.to, shift),
    })),
  };
}

/** The guide's city for a name as typed: "Đà Nẵng", "Danang" and "da nang" are the same place. */
export function guideFor(name: string): GuideCity | undefined {
  const plain = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
  if (plain === 'danang') return 'da-nang';
  if (plain === 'sapa') return 'sapa';
  if (plain === 'hanoi') return 'hanoi';
  return GUIDE_CITIES.find((city) => GUIDE_CITY_NAMES[city].gu === name.trim());
}

const EN_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EN_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function dateInZone(now: Date, timeZone: string): TripDate {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

/**
 * The date the family is living in, whatever the phone's own settings say:
 * home time before and after the trip, the destination's time during it.
 */
export function currentDate(now: Date): TripDate {
  const { homeZone, zone } = currentTrip();
  const home = dateInZone(now, homeZone);
  if (home < tripStart()) return home;
  const away = dateInZone(now, zone);
  return away > tripEnd() ? home : away;
}

function split(date: TripDate): [number, number, number] {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  return [year, month, day];
}

function toUtc(date: TripDate): number {
  const [year, month, day] = split(date);
  return Date.UTC(year, month - 1, day);
}

export function daysBetween(from: TripDate, to: TripDate): number {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_IN_MS);
}

export type TripStatus =
  | { phase: 'before'; daysLeft: number }
  | { phase: 'during'; day: number; totalDays: number; stop: Stop }
  | { phase: 'after' };

/** On a travel day the family counts as being at the place they are heading to. */
export function stopOn(date: TripDate): Stop {
  const reached = stops().filter((stop) => date >= stop.from);
  return reached[reached.length - 1] ?? (stops()[0] as Stop);
}

export function tripStatus(now: Date): TripStatus {
  const date = currentDate(now);
  if (date < tripStart()) return { phase: 'before', daysLeft: daysBetween(date, tripStart()) };
  if (date > tripEnd()) return { phase: 'after' };
  return {
    phase: 'during',
    day: daysBetween(tripStart(), date) + 1,
    totalDays: daysBetween(tripStart(), tripEnd()) + 1,
    stop: stopOn(date),
  };
}

function weekdayIndex(date: TripDate): number {
  return new Date(toUtc(date)).getUTCDay();
}

/** Example: રવિવાર, ૧ નવેમ્બર */
export function formatDateGu(date: TripDate): string {
  const [, month, day] = split(date);
  return `${GU_WEEKDAYS[weekdayIndex(date)]}, ${guDigits(day)} ${GU_MONTHS[month - 1]}`;
}

/** Example: Sunday, 1 November */
export function formatDateEn(date: TripDate): string {
  const [, month, day] = split(date);
  return `${EN_WEEKDAYS[weekdayIndex(date)]}, ${day} ${EN_MONTHS[month - 1]}`;
}

/** Example: ૮ નવેમ્બર */
export function formatDayGu(date: TripDate): string {
  const [, month, day] = split(date);
  return `${guDigits(day)} ${GU_MONTHS[month - 1]}`;
}

/** Example: 8 November */
export function formatDayEn(date: TripDate): string {
  const [, month, day] = split(date);
  return `${day} ${EN_MONTHS[month - 1]}`;
}

/** Example: ૫ થી ૮ ડિસેમ્બર, or ૩૦ ડિસેમ્બર થી ૨ જાન્યુઆરી */
export function formatRangeGu(from: TripDate, to: TripDate): string {
  const [, fromMonth, fromDay] = split(from);
  const [, toMonth] = split(to);
  const start = fromMonth === toMonth ? guDigits(fromDay) : formatDayGu(from);
  return `${start} થી ${formatDayGu(to)}`;
}

/** Example: 5 to 8 December, or 30 December to 2 January */
export function formatRangeEn(from: TripDate, to: TripDate): string {
  const [, fromMonth, fromDay] = split(from);
  const [, toMonth] = split(to);
  const start = fromMonth === toMonth ? String(fromDay) : formatDayEn(from);
  return `${start} to ${formatDayEn(to)}`;
}
