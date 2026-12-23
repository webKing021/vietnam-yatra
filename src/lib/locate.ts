import type { Spot } from './places';

/**
 * Where this phone is, from its own GPS. Nothing is sent anywhere: the answer stays on the
 * phone unless someone saves it as a place. GPS needs no internet, only a view of the sky.
 */
export type Located =
  | { ok: true; spot: Spot; accuracyMetres: number }
  | { ok: false; why: 'denied' | 'unavailable' | 'unsupported' };

export function locate(): Promise<Located> {
  if (!('geolocation' in navigator)) return Promise.resolve({ ok: false, why: 'unsupported' });

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          ok: true,
          spot: { lat: position.coords.latitude, lng: position.coords.longitude },
          accuracyMetres: position.coords.accuracy,
        }),
      (error) =>
        resolve({
          ok: false,
          why: error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable',
        }),
      // A fresh fix from GPS itself, not a rough guess from a mobile tower or an old one.
      { enableHighAccuracy: true, timeout: 20_000, maximumAge: 0 },
    );
  });
}
