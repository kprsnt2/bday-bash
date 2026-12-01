import React, { useState } from 'react';
import { DEFAULT_FROM, DEFAULT_LETTER, Kid, newKidId, Pronoun } from '../config/kids';
import { THEMES, THEME_NAMES, ThemeName } from '../config/themes';

interface Props {
  /** Editing an existing birthday star, or undefined to add a new one. */
  initial?: Kid;
  saveLabel: string;
  onSave: (kid: Kid) => void;
  onCancel?: () => void;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 101 }, (_, i) => THIS_YEAR - i);

const PRONOUNS: Array<[Pronoun, string]> = [
  ['he', 'He / him'],
  ['she', 'She / her'],
  ['they', 'They / them'],
];

const LEVELS: Array<[Kid['level'], string, string]> = [
  ['auto', 'Pick by age', 'Gentle games up to age 4, trickier after'],
  ['toddler', 'Little one', 'Slow, no losing, read aloud'],
  ['big kid', 'Big kid', 'Faster, with levels and high scores'],
];

const label = 'block text-left text-sm font-bold text-gray-700 mb-1';
const field =
  'w-full rounded-xl border-2 border-gray-200 bg-white px-3 py-2.5 text-lg text-gray-800 focus:border-pink-400 focus:outline-none';

const Choice: React.FC<{ selected: boolean; onClick: () => void; children: React.ReactNode }> = ({ selected, onClick, children }) => (
  <button
    type="button"
    role="radio"
    aria-checked={selected}
    onClick={onClick}
    className={`rounded-2xl border-2 px-3 py-2 text-left transition active:scale-95 ${
      selected ? 'border-pink-500 bg-pink-50 ring-2 ring-pink-300' : 'border-gray-200 bg-white hover:border-gray-300'
    }`}
  >
    {children}
  </button>
);

/** The details for one birthday star — used by the first-run setup and by Settings. */
const KidForm: React.FC<Props> = ({ initial, saveLabel, onSave, onCancel }) => {
  const [name, setName] = useState(initial?.name ?? '');
  const [title, setTitle] = useState(initial && initial.title !== initial.name ? initial.title : '');
  const [month, setMonth] = useState(initial?.birthMonth ?? 0);
  const [day, setDay] = useState(initial?.birthDay ?? 0);
  const [year, setYear] = useState(initial?.birthYear ?? 0);
  const [theme, setTheme] = useState<ThemeName>(initial?.theme ?? 'vehicles');
  const [pronoun, setPronoun] = useState<Pronoun>(initial?.pronoun ?? 'they');
  const [level, setLevel] = useState<Kid['level']>(initial?.level ?? 'auto');
  const [message, setMessage] = useState(initial?.surprise.message ?? DEFAULT_LETTER);
  const [from, setFrom] = useState(initial?.surprise.from ?? DEFAULT_FROM);
  const [error, setError] = useState('');

  const save = () => {
    const cleanName = name.trim();
    if (!cleanName) return setError('Please type a name.');
    if (!month || !day) return setError('Please pick the birthday month and day.');
    if (day > DAYS_IN_MONTH[month - 1]) return setError(`${MONTHS[month - 1]} doesn't have ${day} days.`);
    if (year && new Date(year, month - 1, day).getTime() > Date.now()) return setError("That birthday hasn't happened yet!");
    onSave({
      id: initial?.id ?? newKidId(),
      name: cleanName,
      title: title.trim() || cleanName,
      theme,
      birthMonth: month,
      birthDay: day,
      birthYear: year || undefined,
      pronoun,
      level,
      surprise: { message: message.trim() || DEFAULT_LETTER, from: from.trim() || DEFAULT_FROM },
    });
  };

  return (
    <form
      className="flex flex-col gap-5 text-left"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className={label}>Name *</span>
          <input className={field} value={name} maxLength={20} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sam" autoFocus={!initial} />
        </label>
        <label>
          <span className={label}>Banner name (optional)</span>
          <input
            className={field}
            value={title}
            maxLength={24}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`e.g. Super ${name.trim() || 'Sam'}`}
          />
        </label>
      </div>

      <fieldset>
        <legend className={label}>Birthday *</legend>
        <div className="grid grid-cols-[4.5rem_1fr_7.5rem] gap-2">
          <select className={field} value={day} onChange={(e) => setDay(Number(e.target.value))} aria-label="Day">
            <option value={0}>Day</option>
            {Array.from({ length: 31 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
          <select className={field} value={month} onChange={(e) => setMonth(Number(e.target.value))} aria-label="Month">
            <option value={0}>Month</option>
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
          <select className={field} value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label="Birth year (optional)">
            <option value={0}>Year (optional)</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <p className="mt-1 text-xs text-gray-500">The year is optional — it shows "Turning 5" and the right number of candles.</p>
      </fieldset>

      <fieldset>
        <legend className={label}>Theme</legend>
        <div className="grid gap-2 sm:grid-cols-3" role="radiogroup">
          {THEME_NAMES.map((t) => (
            <Choice key={t} selected={theme === t} onClick={() => setTheme(t)}>
              <span className={`block h-2 rounded-full mb-2 ${THEMES[t].progressFill}`} />
              <span className="block font-bold text-gray-800">{THEMES[t].label}</span>
              <span className="block text-xs text-gray-500">{THEMES[t].blurb}</span>
            </Choice>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset>
          <legend className={label}>Stories say</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup">
            {PRONOUNS.map(([value, text]) => (
              <Choice key={value} selected={pronoun === value} onClick={() => setPronoun(value)}>
                <span className="font-semibold text-gray-800">{text}</span>
              </Choice>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className={label}>Games</legend>
          <div className="flex flex-col gap-2" role="radiogroup">
            {LEVELS.map(([value, text, hint]) => (
              <Choice key={value} selected={level === value} onClick={() => setLevel(value)}>
                <span className="font-semibold text-gray-800">{text}</span>
                <span className="ml-2 text-xs text-gray-500">{hint}</span>
              </Choice>
            ))}
          </div>
        </fieldset>
      </div>

      <fieldset className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4">
        <legend className="px-1 text-sm font-bold text-amber-800">🗝️ Secret birthday letter</legend>
        <p className="mb-2 text-xs text-amber-800">
          Locked in a treasure chest until the birthday, then revealed with fireworks. {'{name}'} and {'{age}'} fill in automatically.
        </p>
        <textarea className={`${field} min-h-[9rem] text-base`} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={1200} aria-label="Letter" />
        <label className="mt-3 block">
          <span className={label}>Signed by</span>
          <input className={field} value={from} maxLength={40} onChange={(e) => setFrom(e.target.value)} placeholder="e.g. Mum & Dad" />
        </label>
      </fieldset>

      {error && (
        <p className="rounded-xl bg-red-50 px-3 py-2 font-semibold text-red-600" role="alert">
          {error}
        </p>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        <button type="submit" className="rounded-full bg-gradient-to-r from-pink-500 to-purple-500 px-8 py-3 text-lg font-bold text-white shadow-lg active:scale-95">
          {saveLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-full bg-white px-6 py-3 font-bold text-gray-700 shadow active:scale-95">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default KidForm;
