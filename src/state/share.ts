import { batch } from '@preact/signals';
import { makeTripFile, type Documents, type OptionalPart, type TripFile } from '../lib/share';
import { trip } from '../lib/trip';
import { stored } from './store';

const PARTS = ['trip', 'days', 'hotels', 'contacts', 'blocking', 'medicines', 'spend'] as const;

/** The trip file for this phone's trip, with the optional parts that were ticked. */
export function tripFileText(include: readonly OptionalPart[]): string {
  const documents: Documents = Object.fromEntries(
    PARTS.map((part) => [part, stored(part).data.value]),
  );
  return makeTripFile(documents, include);
}

/** Whether opening the file would clear this phone's spend log, kept in other currencies. */
export function clearsSpendLog(file: TripFile): boolean {
  const now = trip.value;
  if (now === undefined || file.documents.spend !== undefined) return false;
  const spend = stored('spend').data.value;
  return spend !== undefined && (now.home !== file.trip.home || now.local !== file.trip.local);
}

/**
 * Puts the file's trip on this phone. Parts the file doesn't have, such as this phone's own
 * contacts, stay as they are. If the phone refuses part-way, everything goes back as it was.
 */
export function openTripFile(file: TripFile): boolean {
  const before = PARTS.map((part) => [part, stored(part).data.value] as const);
  const clear = clearsSpendLog(file);
  return batch(() => {
    const saved = PARTS.every((part) => {
      if (part === 'spend' && clear) return stored(part).save(undefined);
      const data = file.documents[part];
      return data === undefined || stored(part).save(data);
    });
    if (!saved) for (const [part, data] of before) stored(part).save(data);
    return saved;
  });
}
