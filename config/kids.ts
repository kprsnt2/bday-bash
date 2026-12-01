import type { ThemeName } from './themes';

export type Pronoun = 'he' | 'she' | 'they';
export type PlayLevel = 'toddler' | 'big kid';

/** A birthday star, set up in the app's first-run wizard and kept on this device only. */
export interface Kid {
  id: string;
  /** Short name used in sentences ("Happy birthday, Sam!"). */
  name: string;
  /** Big name shown in the page header, e.g. "Super Sam". */
  title: string;
  theme: ThemeName;
  /** 1 = January … 12 = December */
  birthMonth: number;
  birthDay: number;
  /** Optional: shows "Turning N" and sets the number of candles. */
  birthYear?: number;
  pronoun: Pronoun;
  /** How the games play. 'auto' picks by age: 4 and under get the gentle toddler games. */
  level: 'auto' | PlayLevel;
  /** The secret letter in the treasure chest, opened on the birthday. */
  surprise: { message: string; from: string };
}

export const DEFAULT_LETTER =
  'Happy birthday, superstar! 🌟 You are {age} today! 🎉\n\n' +
  'You make every single day brighter with your smiles, your hugs and your big imagination.\n\n' +
  'We love you to the moon and back — and all the way around again! 💖';

export const DEFAULT_FROM = 'Your family';

export const playLevelOf = (kid: Kid, turningAge?: number): PlayLevel =>
  kid.level !== 'auto' ? kid.level : turningAge !== undefined && turningAge <= 4 ? 'toddler' : 'big kid';

export const newKidId = () => `kid-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
