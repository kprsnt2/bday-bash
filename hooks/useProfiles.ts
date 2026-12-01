import { useCallback, useState } from 'react';
import type { Kid } from '../config/kids';

/** Everything the family sets up. It lives in this device's storage only — nothing is sent anywhere. */
export interface Profiles {
  kids: Kid[];
  /** Remote-control mode for TVs: 'auto' detects TVs, or force it on/off. */
  tvMode: 'auto' | 'on' | 'off';
}

const KEY = 'bday-bash:profiles';
const EMPTY: Profiles = { kids: [], tvMode: 'auto' };

function load(): Profiles {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.kids)) return { ...EMPTY, ...saved };
    }
  } catch {
    // Blocked or broken storage: start fresh.
  }
  return { ...EMPTY };
}

export function useProfiles(): [Profiles, (next: Profiles) => void] {
  const [profiles, setProfiles] = useState(load);
  const save = useCallback((next: Profiles) => {
    setProfiles(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Storage full or blocked — it still works until the app closes.
    }
  }, []);
  return [profiles, save];
}

/** Deletes every profile, star, sticker and setting kept on this device. */
export function forgetEverything() {
  try {
    Object.keys(window.localStorage)
      .filter((key) => key.startsWith('bday-bash:'))
      .forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // ignore
  }
}
