import React, { useState } from 'react';
import type { Kid } from '../config/kids';
import { THEMES } from '../config/themes';
import { formatBirthday } from '../utils/dates';
import GetTheApp from './GetTheApp';
import KidForm from './KidForm';

interface Props {
  onDone: (kids: Kid[]) => void;
}

/** First-run wizard: welcome → one or more birthday stars → start. */
const Setup: React.FC<Props> = ({ onDone }) => {
  const [step, setStep] = useState<'welcome' | 'kid' | 'review'>('welcome');
  const [kids, setKids] = useState<Kid[]>([]);

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-pink-200 via-violet-100 to-sky-200 px-4 py-8">
      <div className="mx-auto w-full max-w-2xl rounded-3xl border-4 border-white bg-white/85 p-5 shadow-xl backdrop-blur sm:p-8">
        {step === 'welcome' && (
          <div className="text-center">
            <div className="text-8xl hero-bounce inline-block" aria-hidden="true">
              🎂
            </div>
            <h1 className="mt-3 bg-gradient-to-r from-pink-500 via-purple-500 to-sky-500 bg-clip-text pb-1 text-5xl font-bold text-transparent">
              Welcome to Bday Bash!
            </h1>
            <p className="mx-auto mt-4 max-w-md text-lg text-gray-700">
              A birthday countdown full of games, stickers and a secret surprise on the big day.
            </p>
            <ul className="mx-auto mt-5 max-w-sm space-y-2 text-left text-gray-700">
              <li>⏳ Counts the sleeps to every birthday you add</li>
              <li>🎮 Games, stickers and stars to collect every day</li>
              <li>🗝️ A treasure chest with your letter, opened on the day</li>
              <li>🔒 Works offline — nothing leaves this device</li>
            </ul>
            <button
              type="button"
              onClick={() => setStep('kid')}
              className="mt-8 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 px-10 py-4 text-xl font-bold text-white shadow-lg active:scale-95"
              autoFocus
            >
              Let's set it up! ✨
            </button>
            <GetTheApp className="mx-auto mt-8 max-w-md" />
          </div>
        )}

        {step === 'kid' && (
          <>
            <h2 className="mb-1 text-center text-3xl font-bold text-purple-600">
              {kids.length ? 'Another birthday star 🌟' : 'Who is the birthday star? 🌟'}
            </h2>
            <p className="mb-5 text-center text-gray-600">Grown-ups: fill this in once. You can change it any time in ⚙️ Settings.</p>
            <KidForm
              saveLabel="Save ✓"
              onSave={(kid) => {
                setKids((prev) => [...prev, kid]);
                setStep('review');
              }}
              onCancel={kids.length ? () => setStep('review') : undefined}
            />
          </>
        )}

        {step === 'review' && (
          <div className="text-center">
            <h2 className="text-3xl font-bold text-purple-600">All set! 🎉</h2>
            <ul className="mx-auto mt-5 max-w-md space-y-2">
              {kids.map((kid) => (
                <li key={kid.id} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left shadow">
                  <span className="text-3xl">{THEMES[kid.theme].heroEmoji}</span>
                  <span>
                    <span className="block text-lg font-bold text-gray-800">{kid.title}</span>
                    <span className="block text-sm text-gray-500">🎂 {formatBirthday(kid)}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onDone(kids)}
                className="rounded-full bg-gradient-to-r from-pink-500 to-purple-500 px-8 py-4 text-xl font-bold text-white shadow-lg active:scale-95"
                autoFocus
              >
                Start the countdown! 🚀
              </button>
              <button type="button" onClick={() => setStep('kid')} className="rounded-full bg-white px-6 py-4 font-bold text-gray-700 shadow active:scale-95">
                ➕ Add another birthday
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Setup;
