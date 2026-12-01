import { isNativeApp } from './native';
import { isMuted } from './sound';

const webSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;

/** In the Android app the tablet's own text-to-speech is used (the app's web view has none). */
export const canSpeak = isNativeApp || webSpeech;

const nativeSpeech = () => import('@capacitor-community/text-to-speech');

/** A natural pitch, and a touch slower than normal for little listeners. */
const RATE = 0.92;
const PITCH = 1;

/** Emoji would be read out by name ("smiling face"), so leave them out. */
const EMOJI = (() => {
  try {
    // Built at runtime: older TV browsers can't even parse a \p{…} regex literal.
    return new RegExp('\\p{Extended_Pictographic}|\\uFE0F|\\u200D', 'gu');
  } catch {
    return /[☀-➿⬀-⯿️‍]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g;
  }
})();

/** Tidies text for reading aloud. */
const speakable = (text: string) =>
  text
    .replace(EMOJI, '')
    // Some voices spell out words in capitals ("S-A-M"): "HAPPY BIRTHDAY SAM" → "Happy Birthday Sam".
    .replace(/\b[A-Z]{3,}\b/g, (word) => word.charAt(0) + word.slice(1).toLowerCase())
    .replace(/\s+[—–]\s+/g, ', ')
    .replace(/([!?])[!?]+/g, '$1')
    .replace(/[ \t]+/g, ' ')
    .replace(/ ([.,!?…])/g, '$1');

/**
 * A sentence or a few at a time, paragraph by paragraph. Short pieces give natural pauses and
 * avoid browsers cutting off long speech.
 */
const pieces = (text: string): string[] => {
  const out: string[] = [];
  for (const paragraph of text.split(/\n+/)) {
    let current = '';
    for (const sentence of paragraph.match(/[^.!?…]+(?:[.!?…]+["'”’)]*|$)/g) ?? []) {
      if (current && current.length + sentence.length > 180) {
        out.push(current.trim());
        current = '';
      }
      current += sentence;
    }
    out.push(current.trim());
  }
  return out.filter((piece) => /[^\s.,!?…'"”’()—–-]/.test(piece));
};

// ---------------------------------------------------------------------------------------------
// Choosing a voice

interface VoiceLike {
  name: string;
  lang: string;
  voiceURI: string;
  localService: boolean;
  default: boolean;
}

export interface VoiceChoice {
  id: string;
  label: string;
}

const VOICE_KEY = 'bday-bash:voice';

/** The voice a grown-up picked in Settings ('' = automatic). */
export const getVoiceChoice = (): string => {
  try {
    return window.localStorage.getItem(VOICE_KEY) ?? '';
  } catch {
    return '';
  }
};

export const setVoiceChoice = (id: string) => {
  try {
    if (id) window.localStorage.setItem(VOICE_KEY, id);
    else window.localStorage.removeItem(VOICE_KEY);
  } catch {
    // Storage blocked: it's used until the app closes.
  }
};

const langOf = (voice: VoiceLike) => voice.lang.replace('_', '-').toLowerCase();

/** English accents in the order this device prefers, e.g. ['en-in', 'en-us', 'en-gb']. */
const englishAccents = (): string[] => {
  const accents: string[] = [];
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language || 'en-US'];
  for (const tag of languages) {
    const [language, region] = tag.toLowerCase().split('-');
    // An English accent from the same country, even when the device itself isn't set to English.
    if (region?.length === 2) accents.push(`en-${region}`);
    else if (language === 'en') accents.push('en');
  }
  return [...accents, 'en-us', 'en-gb'].filter((accent, i, all) => all.indexOf(accent) === i);
};

/** Voices downloaded as "Premium"/"Enhanced", and neural voices, sound the most human. */
const NATURAL = /premium|enhanced|neural|natural/i;
/** Good everyday voices on phones, tablets and computers. */
const GOOD = /\b(samantha|ava|allison|susan|zoe|nicky|evan|nathan|karen|moira|tessa|serena|kate|daniel|veena|rishi|isha|aria|jenny|libby|sonia|zira|heera|hazel)\b/i;
/** Novelty and old-style voices (Apple's "Bubbles", "Zarvox", "Fred"…, Linux's eSpeak): robotic. */
const ROBOTIC =
  /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|junior|organ|princess|ralph|superstar|trinoids|whisper|wobble|zarvox|fred|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|espeak|mbrola)\b/i;

const score = (voice: VoiceLike, accents: string[]) => {
  const accent = accents.indexOf(langOf(voice));
  let points = accent >= 0 ? 40 - accent * 5 : 0;
  if (NATURAL.test(voice.name)) points += 60;
  else if (GOOD.test(voice.name)) points += 20;
  if (ROBOTIC.test(voice.name)) points -= 200;
  if (voice.default) points += 3;
  return points;
};

/**
 * English voices that work on the device itself, best first. Online voices are left out: they
 * would send the words (names, the secret letter) to someone else's servers.
 */
const rankVoices = <T extends VoiceLike>(voices: T[]): T[] => {
  const accents = englishAccents();
  return voices
    .filter((voice) => voice.localService && langOf(voice).startsWith('en'))
    .map((voice) => ({ voice, points: score(voice, accents) }))
    .sort((a, b) => b.points - a.points)
    .map(({ voice }) => voice);
};

let webVoices: SpeechSynthesisVoice[] = [];
if (webSpeech) {
  const load = () => {
    webVoices = window.speechSynthesis.getVoices();
  };
  try {
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
  } catch {
    // Older browsers: the voices list may fill in later; say() asks again.
  }
}

/** Browsers load their voice list a moment after the page starts. */
const webVoicesReady = (): Promise<SpeechSynthesisVoice[]> =>
  new Promise((resolve) => {
    webVoices = window.speechSynthesis.getVoices();
    if (webVoices.length) return resolve(webVoices);
    const done = () => resolve((webVoices = window.speechSynthesis.getVoices()));
    window.speechSynthesis.addEventListener?.('voiceschanged', done, { once: true });
    window.setTimeout(done, 1500);
  });

const pickWebVoice = (): SpeechSynthesisVoice | undefined => {
  if (!webVoices.length) webVoices = window.speechSynthesis.getVoices();
  const ranked = rankVoices(webVoices);
  const chosen = getVoiceChoice();
  return (chosen && ranked.find((voice) => voice.voiceURI === chosen)) || ranked[0];
};

/** Lists the voices a grown-up can pick from in Settings, and which one "automatic" uses. */
export async function listVoices(): Promise<{ voices: VoiceChoice[]; auto: string }> {
  if (isNativeApp) {
    const { TextToSpeech } = await nativeSpeech();
    const { voices } = await TextToSpeech.getSupportedVoices();
    const ranked = rankVoices(voices);
    return {
      // Android names voices by language only ("English India"), so add each one's short code.
      voices: ranked.map((voice) => ({ id: voice.voiceURI, label: `${voice.name} · ${voice.voiceURI.replace(/^[a-z]+-[a-z]+-x-|-local$/gi, '')}` })),
      auto: 'the device’s own voice',
    };
  }
  const ranked = rankVoices(await webVoicesReady());
  const label = (voice: SpeechSynthesisVoice) => `${voice.name.replace(/^(Microsoft|Google|Apple) /, '')} (${voice.lang})`;
  return { voices: ranked.map((voice) => ({ id: voice.voiceURI, label: label(voice) })), auto: ranked[0] ? label(ranked[0]) : 'the device’s own voice' };
}

// ---------------------------------------------------------------------------------------------
// Speaking

/** Bumped whenever speech starts or stops, so an older reading stops queuing its next piece. */
let reading = 0;

let nativeLanguage: Promise<string> | null = null;
/** The device's English accent if its speech engine has it (e.g. en-IN), else American English. */
const nativeLang = (tts: Awaited<ReturnType<typeof nativeSpeech>>['TextToSpeech']) => {
  nativeLanguage ??= (async () => {
    for (const accent of englishAccents()) {
      if (!/^en-[a-z]{2}$/.test(accent)) continue;
      const lang = `en-${accent.slice(3).toUpperCase()}`;
      const { supported } = await tts.isLanguageSupported({ lang }).catch(() => ({ supported: false }));
      if (supported) return lang;
    }
    return 'en-US';
  })();
  return nativeLanguage;
};

async function sayNative(parts: string[], run: number) {
  const { TextToSpeech, QueueStrategy } = await nativeSpeech();
  const lang = await nativeLang(TextToSpeech);
  // A voice picked in Settings; otherwise the engine's own voice for this accent.
  let voice: number | undefined;
  const chosen = getVoiceChoice();
  if (chosen) {
    const { voices } = await TextToSpeech.getSupportedVoices();
    const index = voices.findIndex((v) => v.voiceURI === chosen);
    if (index >= 0) voice = index;
  }
  for (const text of parts) {
    if (run !== reading) return;
    // Resolves once this piece has been spoken.
    await TextToSpeech.speak({ text, lang, voice, rate: RATE, pitch: PITCH, volume: 1, queueStrategy: QueueStrategy.Flush });
  }
}

/**
 * Says text out loud (great for little ones who can't read yet), skipping the emoji.
 * Respects the mute button unless `force` is set (e.g. the kid tapped "Read it to me").
 */
export function say(text: string, force = false) {
  if (!canSpeak || (!force && isMuted())) return;
  const parts = pieces(speakable(text));
  if (!parts.length) return;
  const run = ++reading;
  if (isNativeApp) {
    sayNative(parts, run).catch(() => undefined);
    return;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const voice = pickWebVoice();
  for (const part of parts) {
    const utterance = new SpeechSynthesisUtterance(part);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }
    utterance.rate = RATE;
    utterance.pitch = PITCH;
    synth.speak(utterance);
  }
}

/**
 * Phones' browsers only allow speech that a tap started. Call this during a tap when something
 * will be read aloud a little later (e.g. after an animation), so it isn't silently blocked.
 * (Not needed in the Android app.)
 */
export function primeSpeech() {
  if (!webSpeech || isNativeApp) return;
  const silent = new SpeechSynthesisUtterance(' ');
  silent.volume = 0;
  window.speechSynthesis.speak(silent);
}

export const stopSpeaking = () => {
  reading++;
  if (isNativeApp) {
    nativeSpeech()
      .then(({ TextToSpeech }) => TextToSpeech.stop())
      .catch(() => undefined);
  } else if (webSpeech) {
    window.speechSynthesis.cancel();
  }
};
