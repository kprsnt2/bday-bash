/**
 * TV support: spot TVs, and let a remote's arrow keys move a big highlight between buttons
 * ("spatial navigation"), with OK/Enter pressing the highlighted button.
 */

const TV_BROWSER = /Web0S|webOS|Tizen|SMART-TV|SmartTV|HbbTV|Android TV|GoogleTV|BRAVIA|AFT[A-Z]|CrKey|Viera|NetCast/i;

/** LG (webOS), Samsung (Tizen) and other TV browsers, or an Android device with no touch screen (Android TV). */
export function looksLikeTV(): boolean {
  try {
    if (TV_BROWSER.test(navigator.userAgent)) return true;
    const noTouch = (navigator.maxTouchPoints ?? 0) === 0 && !('ontouchstart' in window);
    const noMouse = !window.matchMedia?.('(pointer: fine)').matches;
    return /Android/i.test(navigator.userAgent) && noTouch && noMouse;
  } catch {
    return false;
  }
}

/** Remote "Back" keys: LG webOS (461), Samsung Tizen (10009), plus browsers' Escape/BrowserBack. */
export const isBackKey = (e: KeyboardEvent) =>
  e.keyCode === 461 || e.keyCode === 10009 || e.key === 'Escape' || e.key === 'BrowserBack' || e.key === 'GoBack';

let arrowsTaken = false;
/** A game that steers with the arrows (the racer) takes them over while it's being played. */
export const takeArrowKeys = (taken: boolean) => {
  arrowsTaken = taken;
};

type Direction = 'up' | 'down' | 'left' | 'right';

const KEY_DIRECTIONS: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  // Older TV browsers only report key codes
  '38': 'up',
  '40': 'down',
  '37': 'left',
  '39': 'right',
};

const FOCUSABLE =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const isShown = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && window.getComputedStyle(el).visibility !== 'hidden';
};

/** Text fields keep left/right for moving the cursor, except at either end. */
const keepsKey = (el: Element | null, dir: Direction) => {
  if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return false;
  if (el instanceof HTMLInputElement && !['text', 'search', 'email', 'tel', 'url', ''].includes(el.type)) return false;
  if (el instanceof HTMLTextAreaElement && (dir === 'up' || dir === 'down')) {
    const before = el.value.slice(0, el.selectionStart ?? 0);
    const after = el.value.slice(el.selectionEnd ?? 0);
    return dir === 'up' ? before.includes('\n') : after.includes('\n');
  }
  if (dir === 'left') return (el.selectionStart ?? 0) > 0;
  if (dir === 'right') return (el.selectionEnd ?? 0) < el.value.length;
  return false;
};

function nextInDirection(from: DOMRect, dir: Direction, candidates: HTMLElement[]): HTMLElement | null {
  const fx = from.left + from.width / 2;
  const fy = from.top + from.height / 2;
  // Best inside a cone around the arrow's direction, and best anywhere on that side as a fallback.
  let inCone: HTMLElement | null = null;
  let inConeScore = Infinity;
  let onSide: HTMLElement | null = null;
  let onSideScore = Infinity;
  for (const el of candidates) {
    const r = el.getBoundingClientRect();
    const dx = r.left + r.width / 2 - fx;
    const dy = r.top + r.height / 2 - fy;
    const vertical = dir === 'up' || dir === 'down';
    const along = vertical ? (dir === 'down' ? dy : -dy) : dir === 'right' ? dx : -dx;
    const across = Math.abs(vertical ? dx : dy);
    if (along <= 2) continue;
    // Nearest wins, but sideways distance counts double: straight ahead beats diagonal at the same
    // distance, while a much closer button off to the side still beats a far-away one in line.
    const score = Math.hypot(along, across * 2);
    if (along >= across * 0.5 && score < inConeScore) {
      inConeScore = score;
      inCone = el;
    }
    if (score < onSideScore) {
      onSideScore = score;
      onSide = el;
    }
  }
  return inCone ?? onSide;
}

/** Turns on arrow-key navigation. Returns a function that turns it off again. */
export function enableSpatialNavigation(): () => void {
  const onKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || arrowsTaken || e.altKey || e.ctrlKey || e.metaKey) return;
    const dir = KEY_DIRECTIONS[e.key] ?? KEY_DIRECTIONS[String(e.keyCode)];
    if (!dir) return;
    const active = document.activeElement as HTMLElement | null;
    if (keepsKey(active, dir)) return;

    // Stay inside an open dialog (e.g. Settings).
    const dialogs = document.querySelectorAll<HTMLElement>('[aria-modal="true"]');
    const scope: ParentNode = dialogs.length ? dialogs[dialogs.length - 1] : document;
    const candidates = Array.from(scope.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el !== active && isShown(el));
    e.preventDefault();

    const hasFocus = active && active !== document.body && (scope === document || (scope as HTMLElement).contains(active));
    const target = hasFocus
      ? nextInDirection(active.getBoundingClientRect(), dir, candidates)
      : candidates.find((el) => el.getBoundingClientRect().top >= 0) ?? candidates[0] ?? null;

    if (target) {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
    } else if (dir === 'up' || dir === 'down') {
      // Nothing to move to: scroll instead, so text further along can still be read.
      window.scrollBy({ top: (dir === 'down' ? 1 : -1) * window.innerHeight * 0.4, behavior: 'smooth' });
    }
  };
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}
