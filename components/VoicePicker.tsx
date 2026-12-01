import React, { useEffect, useState } from 'react';
import { canSpeak, getVoiceChoice, listVoices, say, setVoiceChoice, stopSpeaking, type VoiceChoice } from '../utils/speech';

const SAMPLE = "Hello! I'm your storyteller. Shall we count the sleeps to your birthday?";

/** Settings: pick the voice that reads stories, the letter and the little ones' games aloud. */
const VoicePicker: React.FC = () => {
  const [voices, setVoices] = useState<VoiceChoice[]>([]);
  const [auto, setAuto] = useState('');
  const [choice, setChoice] = useState(getVoiceChoice);

  useEffect(() => {
    let open = true;
    listVoices()
      .then((list) => {
        if (!open) return;
        setVoices(list.voices);
        setAuto(list.auto);
      })
      .catch(() => undefined);
    return () => {
      open = false;
      stopSpeaking();
    };
  }, []);

  if (!canSpeak) return null;

  const pick = (id: string) => {
    setVoiceChoice(id);
    setChoice(id);
    say(SAMPLE, true);
  };

  return (
    <>
      <h3 className="mt-6 text-lg font-bold text-gray-700">🗣️ Reading voice</h3>
      <p className="text-sm text-gray-500">Reads the stories, the birthday letter and the little ones' games. It uses this device's own voices, so it works offline.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <select
          value={voices.some((v) => v.id === choice) ? choice : ''}
          onChange={(e) => pick(e.target.value)}
          aria-label="Reading voice"
          className="min-w-0 flex-1 rounded-xl border-2 border-gray-200 bg-white px-3 py-2 text-gray-800"
        >
          <option value="">✨ Automatic{auto && ` (${auto})`}</option>
          {voices.map((voice) => (
            <option key={voice.id} value={voice.id}>
              {voice.label}
            </option>
          ))}
        </select>
        <button type="button" onClick={() => say(SAMPLE, true)} className="rounded-full bg-violet-100 px-4 py-2 font-bold text-violet-700 active:scale-95">
          ▶ Listen
        </button>
      </div>
      <p className="mt-2 text-xs text-gray-500">
        Sounds robotic? Add a more natural voice for free, then pick it here. <b>iPhone/iPad:</b> Settings → Accessibility → Spoken Content → Voices →
        English, and download one marked <i>Enhanced</i> or <i>Premium</i>. <b>Android:</b> Settings → Text-to-speech → Speech Services by Google → Install
        voice data.
      </p>
    </>
  );
};

export default VoicePicker;
