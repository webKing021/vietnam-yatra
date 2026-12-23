import { isSensibleRate, roundMoney } from './money';
import {
  currentTrip,
  daysBetween,
  isDate,
  stops,
  tripEnd,
  tripStart,
  type Stop,
  type Trip,
  type TripDate,
} from './trip';

/*
 * The spend log: what the trip has cost so far against the budget, the cash in hand, and how
 * much cash to have for each stop. Entries stay in this phone's storage. "Local" money is the
 * destination's, such as dong, and "home" money is what the family counts in, such as rupees.
 */

/** What a spend was for. */
export const CATEGORY_IDS = ['food', 'travel', 'tickets', 'shopping', 'hotel', 'other'] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export type Payment = 'cash' | 'card';

interface Logged {
  id: string;
  /** The day it was entered, in the trip's own time. */
  date: TripDate;
  /** When it was entered, for ordering. */
  at: number;
  note: string;
}

/** Money spent, in local money on the trip, or in home money before it or online. */
export interface Spend extends Logged {
  kind: 'spend';
  /** The amount in local money, when paid in it. */
  local?: number;
  /** In home money: as paid, or the local money at that day's rate. */
  home: number;
  /** Local money for one unit of home money on the day, when paid in local money. */
  rate?: number;
  category: CategoryId;
  payment: Payment;
  /** Paid before the trip, such as flights and hotels. */
  before: boolean;
  /** A receipt is kept for an insurance claim. */
  receipt: boolean;
}

/** Cash taken out of an ATM, or money changed. */
export interface GotCash extends Logged {
  kind: 'cash';
  local: number;
}

/** The cash actually counted in hand, which corrects the running total. */
export interface CountedCash extends Logged {
  kind: 'count';
  local: number;
}

export type LogEntry = Spend | GotCash | CountedCash;

/** Most Indian cards add a 3.5% markup plus GST on it, about 4.13%. See docs/RESEARCH.md. */
export const INDIAN_CARD_FEE = 0.0413;

/** The estimated fee on paying by card abroad, where it is known. */
export function cardFee(): number {
  const { home, local } = currentTrip();
  return home === 'INR' && local !== 'INR' ? INDIAN_CARD_FEE : 0;
}

/** The biggest amount the pad takes: 999,999,999. */
const MOST = 999_999_999;

function isAmount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= MOST;
}

function isText(value: unknown, longest: number): value is string {
  return typeof value === 'string' && value.length <= longest;
}

/** Reads one saved entry. Anything damaged is left out rather than miscounted. */
export function readLogEntry(
  id: string,
  data: unknown,
  trip: Pick<Trip, 'home' | 'local'> = currentTrip(),
): LogEntry | undefined {
  if (typeof data !== 'object' || data === null) return undefined;
  const value = data as Record<string, unknown>;
  const { kind, date, at, note = '' } = value;
  if (!isDate(date) || !isText(note, 200)) return undefined;
  if (typeof at !== 'number' || !Number.isFinite(at)) return undefined;
  const logged = { id, date, at, note };

  if (kind === 'cash' || kind === 'count') {
    return isAmount(value.local) ? { ...logged, kind, local: value.local } : undefined;
  }
  if (kind !== 'spend') return undefined;

  const { local, home, rate, category, payment, before = false, receipt = false } = value;
  if (!isAmount(home)) return undefined;
  if (!CATEGORY_IDS.includes(category as CategoryId)) return undefined;
  if (payment !== 'cash' && payment !== 'card') return undefined;
  if (typeof before !== 'boolean' || typeof receipt !== 'boolean') return undefined;

  const spend: Spend = {
    ...logged,
    kind,
    home,
    category: category as CategoryId,
    payment,
    before,
    receipt,
  };
  if (local === undefined && rate === undefined) return spend;
  if (!isAmount(local) || typeof rate !== 'number') return undefined;
  if (!isSensibleRate(rate, trip.home, trip.local)) return undefined;
  return { ...spend, local, rate };
}

/** The whole log as saved: its entries, and the budget once one is set. */
export interface SpendLog {
  entries: LogEntry[];
  budget?: number;
}

export function readSpendLog(
  data: unknown,
  trip: Pick<Trip, 'home' | 'local'> = currentTrip(),
): SpendLog {
  if (typeof data !== 'object' || data === null) return { entries: [] };
  const { entries, budget } = data as Record<string, unknown>;
  const found =
    typeof entries === 'object' && entries !== null
      ? Object.entries(entries).flatMap(([id, entry]) => readLogEntry(id, entry, trip) ?? [])
      : [];
  return { entries: found, ...(isAmount(budget) ? { budget } : {}) };
}

/** Local money in home money at the given rate, to the cent, so small spends add up right. */
export function homeFor(local: number, perHome: number): number {
  return Math.round((local / perHome) * 100) / 100;
}

function tripDays(): number {
  return daysBetween(tripStart(), tripEnd()) + 1;
}

/** Trip days still to come, today included. All of them before the trip, none after it. */
export function daysLeft(today: TripDate): number {
  if (today < tripStart()) return tripDays();
  if (today > tripEnd()) return 0;
  return daysBetween(today, tripEnd()) + 1;
}

export interface Totals {
  budget: number | undefined;
  /** Paid before the trip. */
  before: number;
  /** Spent on the trip, at each day's rate. */
  trip: number;
  /** The estimated card fee on card spends in local money. */
  cardFees: number;
  /** Everything together. */
  spent: number;
  /** What's left of the budget. Below zero means over budget. */
  left: number | undefined;
  daysLeft: number;
  /** What's left for each day to come, or nothing once the trip is over or over budget. */
  perDay: number | undefined;
}

function spends(entries: readonly LogEntry[]): Spend[] {
  return entries.filter((entry): entry is Spend => entry.kind === 'spend');
}

export function totals(
  entries: readonly LogEntry[],
  budget: number | undefined,
  today: TripDate,
): Totals {
  const fee = cardFee();
  let before = 0;
  let trip = 0;
  let cardFees = 0;
  for (const spend of spends(entries)) {
    if (spend.before) before += spend.home;
    else trip += spend.home;
    if (spend.payment === 'card' && spend.local !== undefined) cardFees += spend.home * fee;
  }
  const spent = before + trip + cardFees;
  const left = budget === undefined ? undefined : budget - spent;
  const days = daysLeft(today);
  return {
    budget,
    before,
    trip,
    cardFees,
    spent,
    left,
    daysLeft: days,
    perDay: days > 0 && left !== undefined && left > 0 ? left / days : undefined,
  };
}

/** The newest first, as the log shows them. */
export function newestFirst(entries: readonly LogEntry[]): LogEntry[] {
  return [...entries].sort((a, b) => b.at - a.at);
}

/**
 * The local money in hand: cash got, less cash spent, starting again from each count. Below zero
 * means some cash wasn't entered, and counting the cash puts it right.
 */
export function cashLeft(entries: readonly LogEntry[]): number {
  let cash = 0;
  for (const entry of [...entries].sort((a, b) => a.at - b.at)) {
    if (entry.kind === 'count') cash = entry.local;
    else if (entry.kind === 'cash') cash += entry.local;
    else if (entry.payment === 'cash' && entry.local !== undefined) cash -= entry.local;
  }
  return roundMoney(cash, currentTrip().local);
}

/** Cash spending a day to plan with, and whether it comes from the log or the estimate. */
export interface CashRate {
  local: number;
  fromLog: boolean;
}

/** Full trip days needed before the log's own cash spending replaces the estimate. */
export const DAYS_BEFORE_OWN_RATE = 2;

/**
 * Once two full trip days are logged, the plan uses the family's own cash spending a day.
 * Until then, it uses the estimate, if the guide for this country has one.
 */
export function cashPerDay(
  entries: readonly LogEntry[],
  today: TripDate,
  estimate: number | undefined,
): CashRate | undefined {
  const guess = estimate === undefined ? undefined : { local: estimate, fromLog: false };
  const fullDays = today > tripEnd() ? tripDays() : daysBetween(tripStart(), today);
  if (fullDays < DAYS_BEFORE_OWN_RATE) return guess;

  let cash = 0;
  for (const spend of spends(entries)) {
    const onTrip = !spend.before && spend.date >= tripStart() && spend.date < today;
    if (onTrip && spend.payment === 'cash' && spend.local !== undefined) cash += spend.local;
  }
  if (cash === 0) return guess;
  return { local: cash / fullDays, fromLog: true };
}

/** Rounds up the way cash is taken out: dong to a whole 100.000, others to two figures. */
export function roundUpCash(amount: number, code = currentTrip().local): number {
  if (amount <= 0) return 0;
  const step = code === 'VND' ? 100_000 : Math.max(1, 10 ** (Math.floor(Math.log10(amount)) - 1));
  return Math.ceil(amount / step) * step;
}

export interface CityCash {
  stop: Stop;
  /** Days at this stop still to come, today included. */
  days: number;
  /** Cash to have for those days. */
  need: number;
  /** The family is at this stop today. */
  now: boolean;
  /** The family has left this stop. */
  done: boolean;
}

/** How much cash each stop needs, at the given cash spending a day. */
export function cashPlan(perDay: number, today: TripDate): CityCash[] {
  const all = stops();
  const last = all[all.length - 1];
  return all.map((stop) => {
    // A city is done on the day the family leaves it. The last one, once the trip is over.
    const done = stop === last ? today > stop.to : today >= stop.to;
    const now = !done && today >= stop.from && today <= stop.to;
    const total = daysBetween(stop.from, stop.to);
    const days = done ? 0 : now ? Math.max(1, daysBetween(today, stop.to)) : total;
    return { stop, days, need: roundUpCash(days * perDay), now, done };
  });
}
