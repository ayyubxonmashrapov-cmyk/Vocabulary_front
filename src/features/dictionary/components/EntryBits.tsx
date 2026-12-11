import { ArrowRight, Loader2, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { assetUrl } from '@/api/client';
import type { CefrLevel, LanguageBrief } from '@/api/types';
import { Badge } from '@/components/ui';
import { cn } from '@/lib/cn';
import { CEFR_LABELS, CEFR_VARIANTS } from '../constants';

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

/** So'z turkumi — lug'atlardagidek kursiv serif. */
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

/** `EN English → UZ O'zbekcha` */
export function LanguagePair({
  source,
  target,
  compact,
  className,
}: {
  source: LanguageBrief;
  target: LanguageBrief;
  /** Faqat kodlar */
  compact?: boolean;
  className?: string;
}) {
  const item = (l: LanguageBrief) => (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] font-semibold uppercase text-muted-foreground">
        {l.shortCode}
      </span>
      {!compact && <span className="truncate">{l.title}</span>}
    </span>
  );
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-2 text-sm', className)}>
      {item(source)}
      <ArrowRight aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="sr-only">dan</span>
      {item(target)}
    </span>
  );
}

/** Talaffuz audio faylini ijro etish tugmasi. */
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
