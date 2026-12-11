import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Brauzer TTS (window.speechSynthesis). Uzbek ovozi ko'p brauzerlarda yo'q — `supported`/`hasVoice`
 * false bo'lsa tugmani yashiring. Ishlatuvchilar: so'z sahifasi, flashcards, audio quiz, kun so'zi.
 *
 * @example
 * const { supported, speaking, speak, cancel } = useSpeech();
 * speak('apple', speechLang('en', 'UK'));
 */
export interface UseSpeech {
  /** Brauzer SpeechSynthesis API'ni qo'llaydimi */
  supported: boolean;
  speaking: boolean;
  /** `lang` — BCP-47 (masalan `en-GB`); bo'lmasa brauzer default ovozi */
  speak: (text: string, lang?: string, opts?: { rate?: number }) => void;
  cancel: () => void;
  /** Berilgan til uchun ovoz bormi (ovozlar asinxron yuklanadi) */
  hasVoice: (lang?: string) => boolean;
}

const synth = (): SpeechSynthesis | null =>
  typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

function pickVoice(voices: SpeechSynthesisVoice[], lang?: string) {
  if (!lang) return undefined;
  const l = lang.toLowerCase();
  return (
    voices.find((v) => v.lang.toLowerCase() === l) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(l.split('-')[0]))
  );
}

/**
 * Til kodi (+ ixtiyoriy talaffuz kategoriyasi nomi) → BCP-47.
 * `speechLang('en', 'UK')` → `en-GB`, `speechLang('en', 'US')` → `en-US`, `speechLang('uz')` → `uz-UZ`.
 */
export function speechLang(
  shortCode?: string | null,
  category?: string | null,
): string | undefined {
  if (!shortCode) return undefined;
  const code = shortCode.toLowerCase();
  const cat = (category ?? '').toLowerCase();
  if (code === 'en') {
    if (/\b(uk|br|brit)/.test(cat)) return 'en-GB';
    if (/\b(us|am)/.test(cat)) return 'en-US';
    return 'en-US';
  }
  const regions: Record<string, string> = {
    uz: 'uz-UZ',
    ru: 'ru-RU',
    de: 'de-DE',
    fr: 'fr-FR',
    tr: 'tr-TR',
  };
  return regions[code] ?? code;
}

export function useSpeech(): UseSpeech {
  const s = synth();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => s?.getVoices() ?? []);
  const [speaking, setSpeaking] = useState(false);
  const current = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    const sy = synth();
    if (!sy) return;
    const update = () => setVoices(sy.getVoices());
    update();
    sy.addEventListener('voiceschanged', update);
    return () => {
      sy.removeEventListener('voiceschanged', update);
      if (current.current) sy.cancel();
    };
  }, []);

  const cancel = useCallback(() => {
    synth()?.cancel();
    current.current = null;
    setSpeaking(false);
  }, []);

  const speak = useCallback<UseSpeech['speak']>(
    (text, lang, opts) => {
      const sy = synth();
      if (!sy || !text.trim()) return;
      sy.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (lang) u.lang = lang;
      const voice = pickVoice(voices, lang);
      if (voice) u.voice = voice;
      u.rate = opts?.rate ?? 0.95;
      u.onend = u.onerror = () => {
        if (current.current === u) {
          current.current = null;
          setSpeaking(false);
        }
      };
      current.current = u;
      setSpeaking(true);
      sy.speak(u);
    },
    [voices],
  );

  const hasVoice = useCallback(
    (lang?: string) => (lang ? Boolean(pickVoice(voices, lang)) : voices.length > 0),
    [voices],
  );

  return { supported: s !== null, speaking, speak, cancel, hasVoice };
}
