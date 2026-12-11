import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SaveWordButton } from '@/features/word-lists/SaveWordButton';
import type { MeaningHit } from '../types';
import { CefrBadge, Highlight, PosBadge } from './Bits';

/** "Ma'nolarda" natijasi: so'z + topilgan ma'no (mos qism ajratilgan). */
export function MeaningResultItem({
  hit: { word, meaning },
  query,
  dictionaryTitle,
}: {
  hit: MeaningHit;
  query: string;
  dictionaryTitle?: string;
}) {
  return (
    <li className="flex items-start">
      <Link
        to={`/words/${word.id}`}
        className="group flex min-w-0 flex-1 items-start gap-3 px-4 py-4 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none sm:px-5"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span className="headword text-xl leading-tight text-foreground group-hover:text-primary sm:text-2xl">
              {word.value}
            </span>
            <PosBadge title={word.partOfSpeech.title} />
            {dictionaryTitle && (
              <span className="text-xs text-muted-foreground">· {dictionaryTitle}</span>
            )}
          </div>
          <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
            {meaning.cefrLevel && (
              <CefrBadge level={meaning.cefrLevel} className="mr-1.5 align-[1px]" />
            )}
            {meaning.shortValue && (
              <span className="font-medium text-foreground">
                <Highlight text={meaning.shortValue} query={query} /> —{' '}
              </span>
            )}
            <Highlight text={meaning.value} query={query} />
          </p>
        </div>
        <ChevronRight className="mt-1.5 size-5 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </Link>
      <div className="flex shrink-0 items-center py-4 pr-3 empty:hidden sm:pr-4">
        <SaveWordButton wordId={word.id} meaningId={meaning.id} size="sm" />
      </div>
    </li>
  );
}
