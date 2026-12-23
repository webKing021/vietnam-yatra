import { signal } from '@preact/signals';

/** The current time, kept fresh so the date is right when the app stays open past midnight. */
export const now = signal(new Date());

function refresh() {
  now.value = new Date();
}

setInterval(refresh, 60_000);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') refresh();
});
