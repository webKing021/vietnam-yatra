import { CURRENCIES } from './currency';
import type { Lang, Words } from './language';
import {
  GUIDE_CITY_NAMES,
  MOST_DAYS,
  MOST_TRAVELLERS,
  VIETNAM,
  daysBetween,
  guideFor,
  isDate,
  type Leg,
  type Ride,
  type Stop,
  type StopScene,
  type Trip,
} from './trip';

/*
 * The trip as the form holds it: one name for each stop, in whatever language it was typed.
 */

export interface StopForm {
  id: string;
  name: string;
  from: string;
  to: string;
  scene: StopScene;
  ride: Ride;
  leg: string;
  /** The words before anyone touched them, so an unchanged name keeps both languages. */
  was?: { name: Words; leg: Words };
}

export interface TripForm {
  name: string;
  country: Trip['country'];
  travellers: string;
  homeZone: string;
  zone: string;
  home: string;
  local: string;
  stops: StopForm[];
  homewardRide: Ride;
  homeward: string;
  homewardWas?: Words;
}

function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `s${[...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('')}`;
}

/** An empty stop, starting the day the one before it ends. */
export function newStop(from = ''): StopForm {
  return { id: newId(), name: '', from, to: '', scene: 'departure', ride: 'plane', leg: '' };
}

/** A new trip. The phone knows its own time zone, and often its country's currency. */
export function emptyForm(homeZone: string, region: string | undefined): TripForm {
  const home = CURRENCIES.find(({ code }) => region !== undefined && code.startsWith(region));
  return {
    name: '',
    country: 'vietnam',
    travellers: '2',
    homeZone,
    zone: homeZone,
    home: home?.code ?? 'USD',
    local: 'EUR',
    stops: [newStop()],
    homewardRide: 'plane',
    homeward: '',
  };
}

export function formFromTrip(trip: Trip, lang: Lang): TripForm {
  return {
    name: trip.name,
    country: trip.country,
    travellers: String(trip.travellers),
    homeZone: trip.homeZone,
    zone: trip.zone,
    home: trip.home,
    local: trip.local,
    stops: trip.stops.map((stop) => ({
      id: stop.id,
      name: stop[lang],
      from: stop.from,
      to: stop.to,
      scene: stop.scene,
      ride: stop.leg.ride,
      leg: stop.leg[lang],
      was: { name: { gu: stop.gu, en: stop.en }, leg: { gu: stop.leg.gu, en: stop.leg.en } },
    })),
    homewardRide: trip.homeward.ride,
    homeward: trip.homeward[lang],
    homewardWas: { gu: trip.homeward.gu, en: trip.homeward.en },
  };
}

export type TripProblem = 'name' | 'travellers' | 'from' | 'to' | 'order' | 'long';

/** What to fix, by the box it is in: "name", or "0-from" for the first stop's first day. */
export function checkTrip(form: TripForm): Map<string, TripProblem> {
  const problems = new Map<string, TripProblem>();
  if (form.name.trim() === '') problems.set('name', 'name');
  const people = Number(form.travellers);
  if (!Number.isInteger(people) || people < 1 || people > MOST_TRAVELLERS) {
    problems.set('travellers', 'travellers');
  }
  form.stops.forEach((stop, index) => {
    if (stop.name.trim() === '') problems.set(`${index}-name`, 'name');
    if (!isDate(stop.from)) problems.set(`${index}-from`, 'from');
    if (!isDate(stop.to) || stop.to < stop.from) problems.set(`${index}-to`, 'to');
    const before = form.stops[index - 1];
    if (before && isDate(before.to) && isDate(stop.from) && stop.from < before.to) {
      problems.set(`${index}-from`, 'order');
    }
  });
  const first = form.stops[0]?.from ?? '';
  const last = form.stops.length - 1;
  const end = form.stops[last]?.to ?? '';
  if (problems.size === 0 && daysBetween(first, end) >= MOST_DAYS) {
    problems.set(`${last}-to`, 'long');
  }
  return problems;
}

/** What was typed, in both languages. Words nobody changed keep their translation. */
function wordsFor(typed: string, was: Words | undefined): Words {
  const text = typed.trim();
  return was && (text === was.gu || text === was.en) ? was : { gu: text, en: text };
}

function stopFrom(form: StopForm, vietnam: boolean): Stop {
  const guide = vietnam ? guideFor(form.name) : undefined;
  const leg: Leg = { ...wordsFor(form.leg, form.was?.leg), ride: form.ride };
  return {
    id: form.id,
    ...(guide ? GUIDE_CITY_NAMES[guide] : wordsFor(form.name, form.was?.name)),
    from: form.from,
    to: form.to,
    scene: guide ?? form.scene,
    ...(guide ? { guide } : {}),
    leg,
  };
}

/** The trip as typed. Call it only once checkTrip finds nothing to fix. */
export function tripFromForm(form: TripForm): Trip {
  const vietnam = form.country === 'vietnam';
  return {
    name: form.name.trim(),
    country: form.country,
    homeZone: form.homeZone,
    zone: vietnam ? VIETNAM.zone : form.zone,
    home: form.home,
    local: vietnam ? VIETNAM.local : form.local,
    travellers: Number(form.travellers),
    stops: form.stops.map((stop) => stopFrom(stop, vietnam)),
    homeward: { ...wordsFor(form.homeward, form.homewardWas), ride: form.homewardRide },
  };
}
