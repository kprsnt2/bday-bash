import { isNativeApp } from './native';

/**
 * The web app keeps a copy of itself on the device (public sw.js, written by vite.config.ts) and
 * never updates by itself. These helpers back ⚙️ Settings → Check for updates. The Android, iOS
 * and TV apps update by installing a newer package instead.
 */

/** Tells the service worker a grown-up asked for the update (it refuses updates otherwise). */
const UPDATE_ASKED = 'bday-bash-update-asked';

export const APP_VERSION = __APP_VERSION__;

/** True in the installed or visited web app (not in development, the Android/iOS apps or on TVs). */
export const canCheckForUpdates = () =>
  import.meta.env.PROD && import.meta.env.MODE !== 'tv' && !isNativeApp && 'serviceWorker' in navigator && !!navigator.serviceWorker.controller;

export type UpdateResult = 'updating' | 'latest' | 'offline';

const forget = () => caches.delete(UPDATE_ASKED).catch(() => false);

/** Downloads a newer version if there is one, then reloads into it. */
export async function checkForUpdate(): Promise<UpdateResult> {
  if (!navigator.onLine) return 'offline';
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration) return 'latest';

  // Already downloaded (e.g. by the older, self-updating version of the app): just switch.
  let fresh = registration.waiting;
  if (!fresh) {
    try {
      await caches.open(UPDATE_ASKED);
      await registration.update();
    } catch {
      await forget();
      return 'offline';
    }
    fresh = registration.installing ?? registration.waiting;
    if (!fresh) {
      await forget();
      return 'latest';
    }
    const worker = fresh;
    const installed = await new Promise<boolean>((resolve) => {
      if (worker.state === 'installed') return resolve(true);
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' || worker.state === 'activated') resolve(true);
        else if (worker.state === 'redundant') resolve(false);
      });
    });
    if (!installed) {
      await forget();
      return 'offline';
    }
  }
  navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
  fresh.postMessage('update-now');
  return 'updating';
}
