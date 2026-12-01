import React, { useState } from 'react';
import type { Theme } from '../config/themes';
import { mysteryGift } from '../services/stories';
import { fireConfetti } from '../utils/confetti';
import { sfx } from '../utils/sound';
import Card from './Card';
import NotYet from './NotYet';

interface Props {
  theme: Theme;
  kidName: string;
  /** The present stays wrapped (and locked) until the birthday. */
  isBirthday: boolean;
  sleeps: number;
}

const MysteryGift: React.FC<Props> = ({ theme, kidName, isBirthday, sleeps }) => {
  const [giftText, setGiftText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleOpenGift = async () => {
    if (loading || giftText) return;
    setLoading(true);
    sfx.shake();
    await new Promise((resolve) => window.setTimeout(resolve, 900));
    const gift = mysteryGift(theme);
    setGiftText(gift);
    setLoading(false);
    sfx.chime();
    fireConfetti({ colors: theme.confettiColors, count: 90 });
  };

  return (
    <Card theme={theme} className="text-center max-w-md">
      <h2 className={`text-2xl font-bold mb-4 ${theme.heading}`}>{theme.giftTitle}</h2>

      {!isBirthday ? (
        <NotYet theme={theme} emoji="🎁" text={`Wrapped up for ${kidName}'s birthday!`} sleeps={sleeps} label="Birthday present" />
      ) : !giftText ? (
        <button type="button" className="group" onClick={handleOpenGift} disabled={loading}>
          <span className={`block text-9xl mb-4 select-none ${loading ? 'shake-anim' : ''}`}>
            <span className="inline-block transition-transform duration-300 group-hover:scale-110">🎁</span>
          </span>
          <span className={`block font-bold animate-pulse ${theme.accentText}`}>
            {loading ? 'Unwrapping…' : 'Tap to open your magic gift!'}
          </span>
        </button>
      ) : (
        <div className="gift-pop">
          <div className="text-7xl mb-2">✨🎊✨</div>
          <p className="text-gray-500 text-sm font-semibold uppercase tracking-wide mb-2">You found:</p>
          <div className={`rounded-xl p-4 shadow-inner mb-4 border-2 bg-white ${theme.cardBorder}`}>
            <p className={`text-xl sm:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r ${theme.titleGradient}`}>
              {giftText}
            </p>
          </div>
          <button type="button" onClick={() => setGiftText('')} className={`text-sm font-semibold underline ${theme.mutedText}`}>
            Open another gift?
          </button>
        </div>
      )}
    </Card>
  );
};

export default MysteryGift;
