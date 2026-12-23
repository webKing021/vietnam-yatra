import { digits, type Lang, type Words } from './language';
import { currentTrip, stops } from './trip';

/*
 * The places the family walks back to: the hotel at each stop, and a meeting point set on the
 * spot. They are typed on Manage and stay in this phone's storage.
 */

/** A point on the map, as Google Maps writes it: latitude, then longitude. */
export interface Spot {
  lat: number;
  lng: number;
}

/** A hotel, as far as it has been filled in. */
export interface Hotel {
  /** The name on the hotel's sign, for a driver. */
  name?: string;
  /** The street address in Vietnamese, one line each for the street and the area. */
  address?: readonly string[];
  /** Where the door is, for the walk-back arrow. */
  spot?: Spot;
}

/** Each stop's hotel, by the stop's id. */
export type Hotels = Record<string, Hotel>;

/** Where to meet, set on the spot. */
export interface Meeting {
  name: string;
  spot: Spot;
  /** When it was set, in milliseconds. */
  setAt: number;
}

export const NAME_LIMIT = 60;
export const ADDRESS_LIMIT = 200;
export const SPOT_LIMIT = 40;

const EARTH_RADIUS_M = 6_371_000;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const toDegrees = (radians: number) => (radians * 180) / Math.PI;

/**
 * Reads coordinates as copied from Google Maps, such as "16.04710, 108.23770". Brackets and
 * extra spaces are fine. Anything else gives nothing back, rather than a wrong place.
 */
export function parseSpot(text: string): Spot | undefined {
  const match = /^\(?\s*(-?\d{1,2}(?:\.\d+)?)\s*[,\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*\)?$/.exec(
    text.trim(),
  );
  if (!match) return undefined;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  return isSpot({ lat, lng }) ? { lat, lng } : undefined;
}

function isSpot(value: unknown): value is Spot {
  if (typeof value !== 'object' || value === null) return false;
  const { lat, lng } = value as Record<string, unknown>;
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
  );
}

/** Five decimal places, which is about one metre. */
export function formatSpot(spot: Spot): string {
  return `${spot.lat.toFixed(5)}, ${spot.lng.toFixed(5)}`;
}

/** How far apart two points are, in metres, in a straight line. */
export function distanceMetres(from: Spot, to: Spot): number {
  const lat1 = toRadians(from.lat);
  const lat2 = toRadians(to.lat);
  const halfLat = Math.sin((lat2 - lat1) / 2);
  const halfLng = Math.sin(toRadians(to.lng - from.lng) / 2);
  const a = halfLat * halfLat + Math.cos(lat1) * Math.cos(lat2) * halfLng * halfLng;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Which way to set off, in degrees clockwise from north: 0 is north and 90 is east. */
export function bearingDegrees(from: Spot, to: Spot): number {
  const lat1 = toRadians(from.lat);
  const lat2 = toRadians(to.lat);
  const lng = toRadians(to.lng - from.lng);
  const y = Math.sin(lng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(lng);
  return (toDegrees(Math.atan2(y, x)) + 360) % 360;
}

/**
 * How far to turn the arrow on the screen: the way to go, less the way the phone points.
 * From -180 to 180, where 0 is straight ahead and 90 is to the right.
 */
export function turnDegrees(bearing: number, heading: number): number {
  return ((((bearing - heading + 180) % 360) + 360) % 360) - 180;
}

const COMPASS_WORDS: readonly Words[] = [
  { gu: 'ઉત્તર', en: 'north' },
  { gu: 'ઉત્તર-પૂર્વ', en: 'north-east' },
  { gu: 'પૂર્વ', en: 'east' },
  { gu: 'દક્ષિણ-પૂર્વ', en: 'south-east' },
  { gu: 'દક્ષિણ', en: 'south' },
  { gu: 'દક્ષિણ-પશ્ચિમ', en: 'south-west' },
  { gu: 'પશ્ચિમ', en: 'west' },
  { gu: 'ઉત્તર-પશ્ચિમ', en: 'north-west' },
];

/** The way to go as a word, for a phone with no compass. */
export function compassWord(bearing: number): Words {
  const index = Math.round((((bearing % 360) + 360) % 360) / 45) % 8;
  return COMPASS_WORDS[index] as Words;
}

/** Beyond this, walking back isn't sensible: take a taxi. */
export const TOO_FAR_TO_WALK_M = 2000;

/**
 * A distance to read at a glance: to the nearest 10 metres up to a kilometre, then in
 * kilometres with one decimal place.
 */
export function formatDistance(metres: number, lang: Lang): string {
  if (metres < 995) {
    const rounded = Math.max(0, Math.round(metres / 10) * 10);
    return lang === 'gu' ? `${digits('gu', rounded)} મીટર` : `${rounded} m`;
  }
  const km = (metres / 1000).toFixed(1);
  return lang === 'gu' ? `${digits('gu', km)} કિમી` : `${km} km`;
}

const HOUR_IN_MS = 3_600_000;
const DAY_IN_MS = 24 * HOUR_IN_MS;
const CLEAR_AT_HOUR = 4;

/** How far ahead of UTC a time zone is at a given moment, daylight saving included. */
function zoneAheadMs(at: number, zone: string): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(at);
  const part = (type: string) => Number(parts.find((item) => item.type === type)?.value);
  const local = Date.UTC(
    part('year'),
    part('month') - 1,
    part('day'),
    part('hour'),
    part('minute'),
  );
  return local - Math.floor(at / 60_000) * 60_000;
}

/** A meeting point lasts until 4 in the morning there, so yesterday's never misleads. */
export function meetingEnds(setAt: number, zone = currentTrip().zone): number {
  const local = setAt + zoneAheadMs(setAt, zone);
  const sameDay = Math.floor(local / DAY_IN_MS) * DAY_IN_MS + CLEAR_AT_HOUR * HOUR_IN_MS;
  const ends = local < sameDay ? sameDay : sameDay + DAY_IN_MS;
  return ends - zoneAheadMs(ends - (local - setAt), zone);
}

export function meetingIsOn(meeting: Meeting, now: Date): boolean {
  const at = now.getTime();
  // A phone with a wrong clock could set one "in the future". It still counts, for a day.
  return at < meetingEnds(meeting.setAt) && meeting.setAt - at < DAY_IN_MS;
}

function textOf(value: unknown, limit: number): string {
  return typeof value === 'string' ? value.trim().slice(0, limit) : '';
}

function linesOf(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
}

/** Reads the saved hotels. Anything that can't be used is left out. */
export function readHotels(data: unknown, at: readonly { id: string }[] = stops()): Hotels {
  if (typeof data !== 'object' || data === null) return {};
  const record = data as Record<string, unknown>;
  const hotels: Hotels = {};
  for (const { id: city } of at) {
    const saved = record[city];
    if (typeof saved !== 'object' || saved === null) continue;
    const { name, address, lat, lng } = saved as Record<string, unknown>;
    const hotel: { -readonly [Key in keyof Hotel]: Hotel[Key] } = {};
    const hotelName = textOf(name, NAME_LIMIT);
    if (hotelName !== '') hotel.name = hotelName;
    const lines = linesOf(textOf(address, ADDRESS_LIMIT));
    if (lines.length > 0) hotel.address = lines;
    if (isSpot({ lat, lng })) hotel.spot = { lat: lat as number, lng: lng as number };
    if (Object.keys(hotel).length > 0) hotels[city] = hotel;
  }
  return hotels;
}

/** Reads the saved meeting point, or nothing if it isn't whole. */
export function readMeeting(data: unknown): Meeting | undefined {
  if (typeof data !== 'object' || data === null) return undefined;
  const { name, lat, lng, setAt } = data as Record<string, unknown>;
  const meetingName = textOf(name, NAME_LIMIT);
  if (meetingName === '' || !isSpot({ lat, lng })) return undefined;
  if (typeof setAt !== 'number' || !Number.isFinite(setAt)) return undefined;
  return { name: meetingName, spot: { lat: lat as number, lng: lng as number }, setAt };
}

/** One hotel on the form, as typed. */
export interface HotelForm {
  name: string;
  address: string;
  /** Coordinates as text, such as "16.04710, 108.23770". */
  spot: string;
}

export type HotelsForm = Record<string, HotelForm>;

/** The form, filled in from what the phone has. */
export function hotelsFormFrom(data: unknown): HotelsForm {
  const hotels = readHotels(data);
  return Object.fromEntries(
    stops().map(({ id: city }) => {
      const hotel = hotels[city];
      return [
        city,
        {
          name: hotel?.name ?? '',
          address: hotel?.address?.join('\n') ?? '',
          spot: hotel?.spot ? formatSpot(hotel.spot) : '',
        },
      ];
    }),
  );
}

/** The stops whose coordinates can't be read. An empty box is fine. */
export function checkHotels(form: HotelsForm): string[] {
  return Object.entries(form)
    .filter(([, { spot }]) => spot.trim() !== '' && parseSpot(spot) === undefined)
    .map(([id]) => id);
}

/** What is saved: each field trimmed, and empty ones left out. */
export function hotelsDocument(form: HotelsForm): Record<string, Record<string, string | number>> {
  const document: Record<string, Record<string, string | number>> = {};
  for (const [city, typed] of Object.entries(form)) {
    const entry: Record<string, string | number> = {};
    const name = textOf(typed.name, NAME_LIMIT);
    if (name !== '') entry.name = name;
    const address = linesOf(textOf(typed.address, ADDRESS_LIMIT)).join('\n');
    if (address !== '') entry.address = address;
    const spot = parseSpot(typed.spot);
    if (spot) {
      entry.lat = spot.lat;
      entry.lng = spot.lng;
    }
    if (Object.keys(entry).length > 0) document[city] = entry;
  }
  return document;
}

/** What is wrong with a meeting point as typed, if anything. */
export type MeetingProblem = 'name' | 'spot';

export function checkMeeting(name: string, spot: string): MeetingProblem[] {
  const problems: MeetingProblem[] = [];
  if (name.trim() === '') problems.push('name');
  if (parseSpot(spot) === undefined) problems.push('spot');
  return problems;
}

/** The meeting point as it is saved, or nothing if it isn't whole. */
export function meetingDocument(
  name: string,
  spot: string,
  now: Date,
): Record<string, string | number> | undefined {
  const point = parseSpot(spot);
  const meetingName = textOf(name, NAME_LIMIT);
  if (!point || meetingName === '') return undefined;
  return { name: meetingName, lat: point.lat, lng: point.lng, setAt: now.getTime() };
}
