import React, { useState } from 'react';
import type { Theme } from '../config/themes';
import { sfx } from '../utils/sound';
import { say } from '../utils/speech';

const NOT_YET = ['Not yet! 🤫', 'Shhh… no peeking! 🙈', "It's a birthday surprise! 🎀", 'Knock knock… not yet! 😄'];

interface Props {
  theme: Theme;
  /** What's waiting, e.g. 🎁 */
  emoji: string;
  /** e.g. "Wrapped up for Sam's birthday!" */
  text: string;
  sleeps: number;
  /** Read out for screen readers. */
  label: string;
}

/** Before the birthday: a locked surprise that wiggles and says "not yet" when tapped. */
const NotYet: React.FC<Props> = ({ theme, emoji, text, sleeps, label }) => {
  const [knock, setKnock] = useState<{ id: number; text: string } | null>(null);
  const sleepsText = `${sleeps} more ${sleeps === 1 ? 'sleep' : 'sleeps'}`;

  const tap = () => {
    const line = NOT_YET[Math.floor(Math.random() * NOT_YET.length)];
    sfx.knock();
    setKnock({ id: Date.now(), text: line });
    say(`${line} ${sleepsText}!`);
  };

  return (
    <div className="text-center">
      <button type="button" onClick={tap} aria-label={`${label}: locked until the birthday`} className="mx-auto block rounded-2xl px-4 py-2">
        <span key={knock?.id} className={`relative inline-block select-none text-8xl ${knock ? 'shake-once' : ''}`} aria-hidden="true">
          <span className="grayscale-[40%]">{emoji}</span>
          <span className="absolute -bottom-1 -right-4 text-4xl">🔒</span>
        </span>
        <span className={`mt-3 block font-bold ${theme.accentText}`}>{text}</span>
        <span className={`mt-1 block text-sm font-semibold ${theme.mutedText}`}>🌙 Opens in {sleepsText}</span>
      </button>
      {knock && (
        <p key={knock.id} className="gift-pop mt-1 text-lg font-bold text-amber-500">
          {knock.text}
        </p>
      )}
    </div>
  );
};

export default NotYet;
