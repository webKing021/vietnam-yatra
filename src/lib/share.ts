import { blockingDocument, blockingFormFrom } from './blocking';
import { contactsDocument, contactsFormFrom } from './contacts';
import { medicinesDocument, medicinesFormFrom } from './medicines';
import { readDay } from './plan';
import { readHotels } from './places';
import { readSpendLog } from './spend';
import { isDate, readTrip, type Trip } from './trip';

/*
 * The trip file: how a plan gets from one phone to another. It is a small text file that the
 * family sends each other however they like. Whoever makes it picks what goes in, and private
 * things (contacts, medicines, the spend log) are left out unless they are ticked.
 */

export const FILE_VERSION = 1;

/** Far bigger than any real trip. A file above this isn't one. */
export const LARGEST_FILE = 2_000_000;

/** What can be left out of the file. The trip, its days and hotels always go. */
export const OPTIONAL_PARTS = ['contacts', 'medicines', 'spend'] as const;
export type OptionalPart = (typeof OPTIONAL_PARTS)[number];

/** The documents as the phone stores them. */
export type Documents = Partial<
  Record<'trip' | 'days' | 'hotels' | 'contacts' | 'blocking' | 'medicines' | 'spend', unknown>
>;

export function makeTripFile(documents: Documents, include: readonly OptionalPart[]): string {
  const { trip, days, hotels, contacts, blocking, medicines, spend } = documents;
  const file = {
    app: 'yatra',
    version: FILE_VERSION,
    trip,
    days,
    hotels,
    ...(include.includes('contacts') ? { contacts, blocking } : {}),
    ...(include.includes('medicines') ? { medicines } : {}),
    ...(include.includes('spend') ? { spend } : {}),
  };
  return JSON.stringify(file, null, 1);
}

/** A name that says which trip it is: "Goa-weekend-trip.txt". */
export function fileName(trip: Trip): string {
  const name = trip.name
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return `${name.replace(/-?trip$/i, '') || 'my'}-trip.txt`;
}

export interface TripFile {
  trip: Trip;
  /** Only what the file had, each part checked and cleaned. */
  documents: Documents;
}

function record(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

/** Hotels as the phone stores them, for this trip's stops only. */
function cleanHotels(data: unknown, trip: Trip): Record<string, unknown> {
  const hotels = readHotels(data, trip.stops);
  return Object.fromEntries(
    Object.entries(hotels).map(([id, { name, address, spot }]) => [
      id,
      {
        ...(name === undefined ? {} : { name }),
        ...(address === undefined ? {} : { address: address.join('\n') }),
        ...(spot ?? {}),
      },
    ]),
  );
}

/** Reads a trip file. Anything that isn't one gives nothing back, and odd parts are dropped. */
export function readTripFile(text: string): TripFile | undefined {
  if (text.length > LARGEST_FILE) return undefined;
  let file: Record<string, unknown> | undefined;
  try {
    // A phone's text editor may have added a mark at the start.
    file = record(JSON.parse(text.replace(/^\uFEFF/, '')));
  } catch {
    return undefined;
  }
  if (file?.app !== 'yatra' || file.version !== FILE_VERSION) return undefined;
  const trip = readTrip(file.trip);
  if (trip === undefined) return undefined;

  const days = Object.entries(record(file.days) ?? {})
    .filter(([date]) => isDate(date))
    .map(([date, plan]) => [date, readDay(plan)]);
  const documents: Documents = {
    trip,
    days: Object.fromEntries(days),
    hotels: cleanHotels(file.hotels, trip),
  };
  if (record(file.contacts)) {
    documents.contacts = contactsDocument(contactsFormFrom(file.contacts));
  }
  if (record(file.blocking)) {
    documents.blocking = blockingDocument(blockingFormFrom(file.blocking));
  }
  if (record(file.medicines)) {
    documents.medicines = medicinesDocument(medicinesFormFrom(file.medicines));
  }
  if (record(file.spend)) {
    const { entries, budget } = readSpendLog(file.spend, trip);
    documents.spend = {
      entries: Object.fromEntries(entries.map(({ id, ...entry }) => [id, entry])),
      ...(budget === undefined ? {} : { budget }),
    };
  }
  return { trip, documents };
}
