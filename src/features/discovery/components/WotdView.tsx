import { ArrowRight, Quote } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonVariants, Skeleton } from '@/components/ui';
import { SaveWordButton } from '@/features/word-lists/SaveWordButton';
import { cn } from '@/lib/cn';
import type { WotdWord } from '../types';
import { CefrBadge, PosBadge, PronunciationChips } from './Bits';

/**
 * Kun so'zining tarkibi: sarlavha (serif), turkum, talaffuz + TTS, birinchi ma'no, misol va "Batafsil".
 * `size="lg"` — /word-of-the-day sahifasidagi katta ko'rinish.
 */
export function WotdView({ word, size = 'md' }: { word: WotdWord; size?: 'md' | 'lg' }) {
  const m = word.firstMeaning;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
        <Link
          to={`/words/${word.id}`}
          className={cn(
            'headword break-words leading-tight text-foreground hover:text-primary focus-visible:text-primary focus-visible:outline-none',
            size === 'lg' ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl',
          )}
        >
          {word.value}
        </Link>
        <PosBadge title={word.partOfSpeech.title} />
        {m?.cefrLevel && <CefrBadge level={m.cefrLevel} />}
      </div>

      <PronunciationChips
        items={word.pronunciations}
        word={word.value}
        languageCode={word.dictionary.sourceLanguageCode}
      />

      {m ? (
        <p className={cn('text-foreground', size === 'lg' ? 'text-lg' : 'text-base')}>
          {m.shortValue && <span className="font-semibold">{m.shortValue} — </span>}
          <span className="text-muted-foreground">{m.value}</span>
        </p>
      ) : (
        <p className="text-sm italic text-muted-foreground">Ma&apos;no hali qo&apos;shilmagan</p>
      )}

      {word.example && (
        <figure className="flex gap-3 rounded-lg border-l-2 border-primary/60 bg-surface-2/60 px-4 py-3">
          <Quote aria-hidden className="mt-0.5 size-4 shrink-0 text-primary/70" />
          <div className="min-w-0 space-y-1">
            <blockquote className="font-serif text-base italic text-foreground">
              {word.example.value}
            </blockquote>
            {word.example.usage && (
              <figcaption className="text-sm text-muted-foreground">
                {word.example.usage}
              </figcaption>
            )}
          </div>
        </figure>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">{word.dictionary.title}</span>
        <div className="flex items-center gap-1">
          <SaveWordButton wordId={word.id} meaningId={m?.id} size="sm" />
          <Link
            to={`/words/${word.id}`}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            Batafsil
            <ArrowRight />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function WotdViewSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden>
      <div className="flex items-center gap-3">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-6 w-16" />
      </div>
      <Skeleton className="h-7 w-48 rounded-full" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-16 w-full" />
    </div>
  );
}
