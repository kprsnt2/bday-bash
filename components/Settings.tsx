import React, { useEffect, useRef, useState } from 'react';
import type { Kid } from '../config/kids';
import { THEMES } from '../config/themes';
import { forgetEverything, Profiles } from '../hooks/useProfiles';
import { PREVIEW_MINUTES, startPreview } from '../utils/clock';
import { APP_VERSION } from '../utils/updates';
import { dateKey, formatBirthday, getKidStatus } from '../utils/dates';
import GetTheApp from './GetTheApp';
import KidForm from './KidForm';
import UpdateCheck from './UpdateCheck';
import VoicePicker from './VoicePicker';

interface Props {
  profiles: Profiles;
  onChange: (next: Profiles) => void;
  onClose: () => void;
}

const HOLD_MS = 2000;

/** Press and hold for 2 seconds — easy for grown-ups (finger or TV remote), a puzzle for toddlers. */
const GrownUpGate: React.FC<{ onUnlock: () => void; onClose: () => void }> = ({ onUnlock, onClose }) => {
  const [progress, setProgress] = useState(0);
  const timer = useRef(0);
  const startedAt = useRef(0);

  const stop = () => {
    window.clearInterval(timer.current);
    timer.current = 0;
    setProgress(0);
  };
  const start = () => {
    if (timer.current) return;
    startedAt.current = performance.now();
    timer.current = window.setInterval(() => {
      const p = Math.min(1, (performance.now() - startedAt.current) / HOLD_MS);
      setProgress(p);
      if (p >= 1) {
        stop();
        onUnlock();
      }
    }, 50);
  };
  useEffect(() => () => window.clearInterval(timer.current), []);

  return (
    <div className="text-center">
      <div className="text-6xl">🔐</div>
      <h2 className="mt-2 text-3xl font-bold text-gray-800">Grown-ups only</h2>
      <p className="mt-2 text-gray-600">Press and hold the button for 2 seconds.</p>
      <button
        type="button"
        autoFocus
        onPointerDown={start}
        onPointerUp={stop}
        onPointerLeave={stop}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
            e.preventDefault();
            start();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === 'Enter' || e.key === ' ') stop();
        }}
        onContextMenu={(e) => e.preventDefault()}
        className="relative mt-6 overflow-hidden rounded-full bg-gray-800 px-10 py-4 text-xl font-bold text-white shadow-lg select-none touch-none"
      >
        <span className="absolute inset-y-0 left-0 bg-emerald-500" style={{ width: `${progress * 100}%` }} aria-hidden="true" />
        <span className="relative">Hold to open ⚙️</span>
      </button>
      <div>
        <button type="button" onClick={onClose} className="mt-6 font-semibold text-gray-500 underline">
          Back to the party
        </button>
      </div>
    </div>
  );
};

/** Edit, add and remove birthday stars; preview the birthday; TV mode; start over. */
const Settings: React.FC<Props> = ({ profiles, onChange, onClose }) => {
  const [unlocked, setUnlocked] = useState(false);
  const [editing, setEditing] = useState<Kid | 'new' | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const saveKid = (kid: Kid) => {
    const exists = profiles.kids.some((k) => k.id === kid.id);
    onChange({ ...profiles, kids: exists ? profiles.kids.map((k) => (k.id === kid.id ? kid : k)) : [...profiles.kids, kid] });
    setEditing(null);
  };
  const removeKid = (kid: Kid) => {
    if (window.confirm(`Remove ${kid.name}? Their stars and stickers on this device will be forgotten.`)) {
      onChange({ ...profiles, kids: profiles.kids.filter((k) => k.id !== kid.id) });
    }
  };
  /** Opens the app on the birthday itself for a few minutes (nothing is saved, so the real day isn't spoiled). */
  const preview = (kid: Kid) => {
    const day = getKidStatus(kid, new Date()).nextBirthday;
    startPreview(`${dateKey(day)}T10:00:00`, kid.id);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 px-4 py-8 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Settings">
      <div className="mx-auto w-full max-w-2xl rounded-3xl bg-white p-5 shadow-2xl sm:p-8">
        {!unlocked ? (
          <GrownUpGate onUnlock={() => setUnlocked(true)} onClose={onClose} />
        ) : editing ? (
          <>
            <h2 className="mb-5 text-center text-3xl font-bold text-purple-600">{editing === 'new' ? 'Add a birthday star 🌟' : `Edit ${editing.name}`}</h2>
            <KidForm initial={editing === 'new' ? undefined : editing} saveLabel="Save ✓" onSave={saveKid} onCancel={() => setEditing(null)} />
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold text-gray-800">⚙️ Settings</h2>
              <button type="button" onClick={onClose} className="rounded-full bg-gray-100 px-4 py-2 font-bold text-gray-700" autoFocus>
                Done ✓
              </button>
            </div>

            <h3 className="mt-6 text-lg font-bold text-gray-700">Birthday stars</h3>
            <ul className="mt-2 space-y-2">
              {profiles.kids.map((kid) => (
                <li key={kid.id} className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-gray-100 px-4 py-3">
                  <span className="text-3xl">{THEMES[kid.theme].heroEmoji}</span>
                  <span className="mr-auto">
                    <span className="block text-lg font-bold text-gray-800">{kid.title}</span>
                    <span className="block text-sm text-gray-500">
                      🎂 {formatBirthday(kid)}
                      {kid.birthYear ? `, ${kid.birthYear}` : ''} · {THEMES[kid.theme].label}
                    </span>
                  </span>
                  <span className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setEditing(kid)} className="rounded-full bg-gray-100 px-3 py-1.5 text-sm font-bold text-gray-700">
                      ✏️ Edit
                    </button>
                    <button type="button" onClick={() => preview(kid)} className="rounded-full bg-amber-100 px-3 py-1.5 text-sm font-bold text-amber-800">
                      👀 Preview birthday
                    </button>
                    <button type="button" onClick={() => removeKid(kid)} className="rounded-full bg-red-50 px-3 py-1.5 text-sm font-bold text-red-600">
                      Remove
                    </button>
                  </span>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => setEditing('new')} className="mt-3 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 px-5 py-2.5 font-bold text-white shadow">
              ➕ Add a birthday star
            </button>
            <p className="mt-2 text-xs text-gray-500">
              The birthday screen (cake, candles and the letter) only opens on the real birthday. "Preview birthday" shows it to you early for{' '}
              {PREVIEW_MINUTES} minutes, or until you close the app. Nothing is saved, so the real surprise isn't spoiled.
            </p>

            <h3 className="mt-6 text-lg font-bold text-gray-700">📺 TV remote mode</h3>
            <p className="text-sm text-gray-500">Big highlights and arrow-key controls for TV remotes. "Auto" turns it on for TVs.</p>
            <div className="mt-2 flex gap-2" role="radiogroup">
              {(['auto', 'on', 'off'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  role="radio"
                  aria-checked={profiles.tvMode === mode}
                  onClick={() => onChange({ ...profiles, tvMode: mode })}
                  className={`rounded-full px-4 py-2 font-bold capitalize ${profiles.tvMode === mode ? 'bg-purple-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <VoicePicker />

            <h3 className="mt-6 text-lg font-bold text-gray-700">🔒 Privacy</h3>
            <p className="text-sm text-gray-600">
              Bday Bash works completely offline. Names, birthdays, letters and progress stay on this device and are never sent anywhere: no accounts,
              ads, analytics or tracking. The microphone is only on while "Blow for real!" is listening, and turns off by itself.
            </p>

            <UpdateCheck />

            <GetTheApp className="mt-6" />

            <h3 className="mt-6 text-lg font-bold text-gray-700">Start over</h3>
            {confirmReset ? (
              <div className="mt-2 rounded-2xl bg-red-50 p-4">
                <p className="font-semibold text-red-700">This deletes every birthday star, star, sticker and letter on this device.</p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      forgetEverything();
                      window.location.reload();
                    }}
                    className="rounded-full bg-red-600 px-5 py-2 font-bold text-white"
                  >
                    Yes, delete everything
                  </button>
                  <button type="button" onClick={() => setConfirmReset(false)} className="rounded-full bg-white px-5 py-2 font-bold text-gray-700">
                    Keep it
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirmReset(true)} className="mt-2 rounded-full bg-red-50 px-5 py-2 font-bold text-red-600">
                🗑️ Delete everything and start again
              </button>
            )}
            <p className="mt-6 text-center text-xs text-gray-400">🎂 Bday Bash {APP_VERSION} · works offline · made with ❤️</p>
          </>
        )}
      </div>
    </div>
  );
};

export default Settings;
