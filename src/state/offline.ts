import { signal } from '@preact/signals';

/**
 * Whether this phone holds a full copy of the app.
 * - preparing: the copy is still downloading, so keep the internet on.
 * - ready: every screen and font opens in airplane mode.
 * - unsupported or failed: the app only works online on this phone.
 */
export type OfflineState = 'preparing' | 'ready' | 'unsupported' | 'failed';

export const offlineState = signal<OfflineState>('preparing');

/** A newer version is downloaded and switches in the next time the app is opened. */
export const updateWaiting = signal(false);

/** Whether the phone has promised not to clear the app's saved data when space runs low. */
export const storageKept = signal<boolean | undefined>(undefined);
