import { Volume2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useSpeech } from '@/lib/speech';

/**
 * TTS "Tinglash" tugmasi (audio fayl bo'lmaganda). Brauzerda shu til uchun ovoz bo'lmasa — render qilinmaydi.
 * @example <SpeakButton text={word.value} lang={speechLang('en', 'UK')} />
 */
export function SpeakButton({
  text,
  lang,
  label,
  className,
}: {
  text: string;
  lang?: string;
  label?: string;
  className?: string;
}) {
  const { supported, speaking, speak, cancel, hasVoice } = useSpeech();
  if (!supported || !hasVoice(lang)) return null;
  return (
    <button
      type="button"
      onClick={() => (speaking ? cancel() : speak(text, lang))}
      aria-label={`Tinglash: ${label ?? text}`}
      title="Tinglash (sintez ovoz)"
      className={cn(
        'inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors',
        speaking
          ? 'bg-primary text-primary-foreground'
          : 'bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground',
        className,
      )}
    >
      <Volume2 className="size-4" />
    </button>
  );
}
