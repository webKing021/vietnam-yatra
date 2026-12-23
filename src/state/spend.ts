import { computed } from '@preact/signals';
import { readSpendLog } from '../lib/spend';
import { stored } from './store';

/*
 * The spend log on this phone: one document with every entry by its name, and the budget.
 */

const saved = stored('spend');

export const spendLog = computed(() => readSpendLog(saved.data.value));

function raw(): { entries: Record<string, unknown>; budget?: unknown } {
  const data = saved.data.value;
  if (typeof data !== 'object' || data === null) return { entries: {} };
  const { entries, budget } = data as Record<string, unknown>;
  return {
    entries:
      typeof entries === 'object' && entries !== null ? (entries as Record<string, unknown>) : {},
    ...(budget === undefined ? {} : { budget }),
  };
}

function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Saves an entry, new or changed. */
export function saveLogEntry(id: string | undefined, entry: Record<string, unknown>): boolean {
  const log = raw();
  return saved.save({ ...log, entries: { ...log.entries, [id ?? newId()]: entry } });
}

export function removeLogEntry(id: string): boolean {
  const log = raw();
  return saved.save({
    ...log,
    entries: Object.fromEntries(Object.entries(log.entries).filter(([name]) => name !== id)),
  });
}

export function saveBudget(budget: number): boolean {
  return saved.save({ ...raw(), budget });
}
