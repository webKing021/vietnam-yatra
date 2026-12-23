import { useEffect } from 'preact/hooks';

/**
 * Keeps the screen on while `active`, so a card doesn't go dark while a local reads it.
 * Phones that can't, or won't (battery saver), simply behave as before.
 */
export function useScreenOn(active: boolean): void {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let stopped = false;

    const ask = async () => {
      if (stopped || document.visibilityState !== 'visible' || (lock && !lock.released)) return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (stopped) void next.release();
        else lock = next;
      } catch {
        // Not allowed right now. The card still works; the phone may just dim.
      }
    };

    void ask();
    // The phone lets go when the app goes to the background, so ask again on return.
    document.addEventListener('visibilitychange', ask);
    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', ask);
      if (lock && !lock.released) void lock.release().catch(() => undefined);
    };
  }, [active]);
}
