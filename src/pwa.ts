import { registerSW } from 'virtual:pwa-register';
import { offlineState, storageKept, updateWaiting } from './state/offline';

/**
 * Saves the app on the phone so it opens without internet, and installs updates safely.
 *
 * An update never reloads the screen while someone is using it, for example while
 * showing a card to a waiter. It switches in when the app goes into the background,
 * or straight away if it was already waiting when the app opened.
 */
export function startOffline(): void {
  if (!('serviceWorker' in navigator)) {
    offlineState.value = 'unsupported';
    return;
  }

  // A phone that already has a copy is ready before anything downloads.
  if (navigator.serviceWorker.controller) markReady();

  let registration: ServiceWorkerRegistration | undefined;
  let switching = false;

  // The new version is in charge, so load its screens. This app reloads by itself
  // because the plugin skips the reload on the first visit after installing.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (switching) window.location.reload();
  });

  const skipWaiting = registerSW({
    immediate: true,
    onOfflineReady: markReady,
    onNeedRefresh() {
      updateWaiting.value = true;
      if (document.visibilityState === 'hidden') switchToUpdate();
    },
    // The reload above is used instead of the plugin's own.
    onNeedReload() {},
    onRegisteredSW(_url, found) {
      registration = found;
      // Waiting from an earlier visit, so this opening counts as the next launch.
      if (found?.waiting && navigator.serviceWorker.controller) switchToUpdate();
    },
    onRegisterError() {
      offlineState.value = 'failed';
    },
  });

  function switchToUpdate(): void {
    switching = true;
    void skipWaiting();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (updateWaiting.value) switchToUpdate();
    } else if (navigator.onLine) {
      // Phones can keep the app open for days, so look for updates on every return.
      registration?.update().catch(() => undefined);
    }
  });
}

function markReady(): void {
  offlineState.value = 'ready';
  void keepStorage();
}

/** Asks the phone not to clear the saved app when storage runs low. Android usually agrees once installed. */
async function keepStorage(): Promise<void> {
  try {
    const storage = navigator.storage;
    if (!storage?.persist) return;
    storageKept.value = (await storage.persisted()) || (await storage.persist());
  } catch {
    storageKept.value = false;
  }
}
