import { signal, type ReadonlySignal } from '@preact/signals';

/*
 * Everything the family types is kept here, in this phone's own storage, and nowhere else.
 * There is no account and no server. A trip file (see lib/share.ts) is the only way out, and
 * only when someone makes one.
 */

const PREFIX = 'yatra.';

/** The documents a phone keeps. Each is one entry in its storage. */
export const DOCUMENTS = [
  'trip',
  'days',
  'hotels',
  'meeting',
  'contacts',
  'medicines',
  'blocking',
  'spend',
] as const;
export type DocumentName = (typeof DOCUMENTS)[number];

export interface Stored {
  /** The document as saved, or undefined when there is none. */
  data: ReadonlySignal<unknown>;
  /** Saves it, or removes it with undefined. False when the phone refused, so nothing changed. */
  save: (data: unknown) => boolean;
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? undefined;
  } catch {
    return undefined;
  }
}

function open(name: DocumentName): Stored & { reread: () => void } {
  const key = PREFIX + name;
  const data = signal<unknown>(read(key));
  return {
    data,
    save: (next) => {
      try {
        if (next === undefined) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage is blocked or full. Saying so beats showing something that will be lost.
        return false;
      }
      data.value = next;
      return true;
    },
    reread: () => {
      data.value = read(key);
    },
  };
}

const documents = Object.fromEntries(DOCUMENTS.map((name) => [name, open(name)])) as Record<
  DocumentName,
  ReturnType<typeof open>
>;

export function stored(name: DocumentName): Stored {
  return documents[name];
}

// The app open twice on one phone, such as in a tab and from the home screen, stays the same.
window.addEventListener('storage', (event) => {
  for (const name of DOCUMENTS) {
    if (event.key === null || event.key === PREFIX + name) documents[name].reread();
  }
});

/** Removes everything typed on this phone. The language stays. */
export function eraseEverything(): boolean {
  return DOCUMENTS.map((name) => documents[name].save(undefined)).every(Boolean);
}
