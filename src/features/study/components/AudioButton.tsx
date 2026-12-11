import { Loader2, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { assetUrl } from '@/api/client';
import { cn } from '@/lib/cn';

/** Yozib olingan talaffuz faylini ijro etadi (features/dictionary/EntryBits dagi AudioButton nusxasi). */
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
