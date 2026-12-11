import { Loader2, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { assetUrl } from '@/api/client';
import type { CefrLevel } from '@/api/types';
import { Badge, SpeakButton } from '@/components/ui';
import { cn } from '@/lib/cn';
import { speechLang } from '@/lib/speech';
import { CEFR_LABELS, CEFR_VARIANTS } from '../constants';
import type { PronBrief } from '../types';
import { findMatch } from '../utils';

/** CEFR darajasi nishoni (A1…C2). */
export function CefrBadge({ level, className }: { level: CefrLevel; className?: string }) {
  return (
    <Badge
      variant={CEFR_VARIANTS[level]}
      title={CEFR_LABELS[level]}
      className={cn('font-mono text-[11px] uppercase tracking-wide', className)}
    >
      {level}
    </Badge>
  );
}

/** So'z turkumi — kursiv serif. */
export function PosBadge({ title, className }: { title: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md bg-primary-soft px-2 py-0.5 font-serif text-sm italic text-primary',
        className,
      )}
    >
      {title}
    </span>
  );
}

/** Matndagi so'rovga mos qismni ajratib ko'rsatadi (o‘/oʻ/o' farqsiz). */
export function Highlight({ text, query }: { text: string; query: string }) {
  const m = findMatch(text, query);
  if (!m) return <>{text}</>;
  return (
    <>
      {text.slice(0, m[0])}
      <mark className="rounded-sm bg-primary-soft px-px font-semibold text-primary">
        {text.slice(m[0], m[1])}
      </mark>
      {text.slice(m[1])}
    </>
  );
}

/** Talaffuz audio faylini ijro etish tugmasi (dictionary/EntryBits dagi AudioButton nusxasi). */
export function AudioButton({ src, label }: { src: string; label: string }) {
  const [state, setState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => () => audioRef.current?.pause(), []);

  const play = () => {
    const url = assetUrl(src);
    if (!url) return;
    if (state === 'playing') {
      audioRef.current?.pause();
      if (audioRef.current) audioRef.current.currentTime = 0;
      setState('idle');
      return;
    }
    audioRef.current?.pause();
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.onended = () => setState('idle');
    audio.onplaying = () => setState('playing');
    setState('loading');
    audio.play().catch(() => {
      setState('idle');
      toast.error("Audio faylni ijro etib bo'lmadi");
    });
  };

  return (
    <button
      type="button"
      onClick={play}
      aria-label={`Tinglash: ${label}`}
      title="Tinglash"
      className={cn(
        'inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors',
        state === 'playing'
          ? 'bg-primary text-primary-foreground'
          : 'bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground',
      )}
    >
      {state === 'loading' ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Volume2 className="size-4" />
      )}
    </button>
  );
}

/** Talaffuzlar: kategoriya + IPA + audio (bo'lmasa TTS). Talaffuz yo'q bo'lsa — faqat TTS tugmasi. */
export function PronunciationChips({
  items,
  word,
  languageCode,
}: {
  items: PronBrief[];
  word: string;
  languageCode?: string;
}) {
  if (items.length === 0) {
    return <SpeakButton text={word} lang={speechLang(languageCode)} label={word} />;
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((p, i) => (
        <span
          key={`${p.category.title}-${i}`}
          className="inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-surface-2/60 py-1 pl-3 pr-1"
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {p.category.title}
          </span>
          <span className="min-w-0 truncate font-serif text-base text-foreground">{p.value}</span>
          {p.audio ? (
            <AudioButton src={p.audio} label={`${p.category.title} ${p.value}`} />
          ) : (
            <SpeakButton
              text={word}
              lang={speechLang(languageCode, p.category.title)}
              label={`${p.category.title} ${p.value}`}
            />
          )}
        </span>
      ))}
    </div>
  );
}
