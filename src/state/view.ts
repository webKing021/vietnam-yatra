import { computed, signal } from '@preact/signals';

const KEY = 'yatra.simple';

function readSimple(): boolean {
  try {
    return localStorage.getItem(KEY) === 'yes';
  } catch {
    return false;
  }
}

/**
 * The simple view, for someone who only needs to read the plan and show cards. It hides Manage,
 * the budget and every way to change things, and moves the language switch from the top corner
 * to the end of Help, so a stray tap can't change the screen.
 */
export const simpleView = signal(readSimple());

/** Whoever plans the trip on this phone sees Manage and can change things. */
export const isPlanner = computed(() => !simpleView.value);

export function setSimpleView(on: boolean): void {
  simpleView.value = on;
  try {
    if (on) localStorage.setItem(KEY, 'yes');
    else localStorage.removeItem(KEY);
  } catch {
    // Storage can be blocked. The choice then lasts until the app closes.
  }
}
