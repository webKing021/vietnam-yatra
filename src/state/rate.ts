import { computed, effect, signal } from '@preact/signals';
import { builtInRate, type Rate } from '../lib/money';
import {
  dueForCheck,
  rateAddresses,
  readRateFile,
  readSavedRate,
  type SavedRate,
} from '../lib/rate';
import { currentTrip } from '../lib/trip';

const STORAGE_KEY = 'yatra.rate';

/** How long to wait for the rate service before trying the next copy. */
const WAIT_MS = 8_000;

/** The rate the app converts with. `checkedAt` is missing until the phone has reached the service. */
export type CurrentRate = Rate & { checkedAt?: number };

function readSaved(): SavedRate | undefined {
  try {
    return readSavedRate(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'));
  } catch {
    return undefined;
  }
}

function save(next: SavedRate): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be blocked. The rate still works until the app closes.
  }
}

/** The last rate from the service, and for which currencies. */
const saved = signal<SavedRate | undefined>(readSaved());

/**
 * The live rate, kept on the phone so Money shows it the moment the app opens, also in
 * airplane mode. A phone that has never reached the rate service uses the built-in one.
 */
export const rate = computed<CurrentRate>(() => {
  const { home, local } = currentTrip();
  const kept = saved.value;
  return kept?.home === home && kept.local === local ? kept : builtInRate(home, local);
});

let asking = false;

async function ask(address: string, home: string, local: string): Promise<Rate | undefined> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), WAIT_MS);
  try {
    const response = await fetch(address, {
      // Always today's file, never the browser's stored copy, which can be days old.
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: stop.signal,
    });
    return response.ok ? readRateFile(await response.json(), home, local) : undefined;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

/** Asks the rate service for today's rate, when the phone has internet and its rate is due. */
export async function checkRate(): Promise<void> {
  if (asking || !navigator.onLine || !dueForCheck(rate.value.checkedAt, Date.now())) return;
  const { home, local } = currentTrip();
  // The same money at both ends, such as a trip inside one country.
  if (home === local) return;
  asking = true;
  try {
    for (const address of rateAddresses(home)) {
      const found = await ask(address, home, local);
      // A copy that is behind the rate already on the phone is no use.
      if (found && found.date >= rate.value.date) {
        const next: SavedRate = { ...found, home, local, checkedAt: Date.now() };
        saved.value = next;
        save(next);
        return;
      }
    }
  } finally {
    asking = false;
  }
}

/** Keeps the rate fresh: when the app opens, comes back on screen, or gets internet back. */
export function startRates(): void {
  // Also when the trip's currencies change.
  effect(() => {
    const { home, local } = currentTrip();
    if (home !== local) queueMicrotask(() => void checkRate());
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void checkRate();
  });
  window.addEventListener('online', () => void checkRate());
}
