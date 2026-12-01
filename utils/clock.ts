/**
 * The app's clock, and the grown-ups' "Preview birthday".
 *
 * The birthday screen (cake, candles, the secret letter) only opens on the real birthday. A preview
 * shows it early, but only for a short while: it ends after PREVIEW_MINUTES, when the app is
 * closed, or with "End preview". It is kept for this visit only (sessionStorage), never in the
 * address, so a bookmark, home-screen icon or reopened app always shows the real day.
 *
 * Development builds (`npm run dev`) also take `?date=2026-12-22` or `?date=2026-12-21T23:59:50`
 * (and `&kid=<id>`) in the address, to test any day.
 */

const PREVIEW_KEY = 'bday-bash:preview';
export const PREVIEW_MINUTES = 10;

interface Preview {
  /** Local date (YYYY-MM-DD) or date-time to pretend it is. */
  date: string;
  kid?: string;
  /** Real time (ms) when the preview ends; 0 = never (development only). */
  until: number;
}

function readPreview(): Preview | null {
  try {
    if (import.meta.env.DEV) {
      const params = new URLSearchParams(window.location.search);
      const date = params.get('date');
      if (date) return { date, kid: params.get('kid') ?? undefined, until: 0 };
    }
    const saved = JSON.parse(window.sessionStorage.getItem(PREVIEW_KEY) ?? 'null') as Preview | null;
    if (saved && typeof saved.date === 'string' && saved.until > Date.now()) return saved;
    window.sessionStorage.removeItem(PREVIEW_KEY);
  } catch {
    // No storage: no preview.
  }
  return null;
}

/** A bare date means local midnight; a date-time without a zone is also read as local time. */
const toTime = (date: string) => new Date(/^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T00:00:00` : date).getTime();

const PREVIEW = readPreview();
const target = PREVIEW ? toTime(PREVIEW.date) : NaN;
const OFFSET = Number.isNaN(target) ? 0 : target - Date.now();

/** True while a grown-up is previewing another day (nothing is saved meanwhile). */
export const isTimeTravel = OFFSET !== 0;
/** The birthday star being previewed, if any. */
export const previewKidId = isTimeTravel ? PREVIEW?.kid ?? null : null;
/** Real time (ms) when the preview ends by itself, or 0. */
export const previewEndsAt = isTimeTravel ? PREVIEW?.until ?? 0 : 0;

export const getNow = (): Date => new Date(Date.now() + OFFSET);

/** Back to today. */
export function endPreview() {
  try {
    window.sessionStorage.removeItem(PREVIEW_KEY);
  } catch {
    // ignore
  }
  // Development previews live in the address: drop it.
  window.location.replace(window.location.pathname + window.location.hash);
}

/** Opens the app on `date` (local, e.g. 2026-12-22T10:00:00) for a short preview. */
export function startPreview(date: string, kid: string) {
  try {
    const preview: Preview = { date, kid, until: Date.now() + PREVIEW_MINUTES * 60_000 };
    window.sessionStorage.setItem(PREVIEW_KEY, JSON.stringify(preview));
  } catch {
    return;
  }
  window.location.replace(window.location.pathname + window.location.hash);
}

// The preview ends on time even if the app sat in the background (timers pause there).
if (previewEndsAt) {
  const check = () => {
    if (Date.now() >= previewEndsAt) endPreview();
  };
  window.setInterval(check, 5_000);
  document.addEventListener('visibilitychange', check);
}
