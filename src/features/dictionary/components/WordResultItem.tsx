import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { WordListItem } from '@/api/types';
import { SaveWordButton } from '@/features/word-lists/SaveWordButton';
import { CefrBadge, PosBadge } from './EntryBits';

/** So'zning birinchi ma'nosi (GET /words elementidagi `firstMeaning`). */
function MeaningPreview({ meaning: m }: { meaning: WordListItem['firstMeaning'] }) {
  if (!m) {
    return (
      <p className="text-sm italic text-muted-foreground">Ma&apos;no hali qo&apos;shilmagan</p>
    );
  }
  return (
    <p className="line-clamp-2 text-sm text-muted-foreground">
      {m.cefrLevel && <CefrBadge level={m.cefrLevel} className="mr-1.5 align-[1px]" />}
      {m.shortValue && <span className="font-medium text-foreground">{m.shortValue} — </span>}
      {m.value}
    </p>
  );
}

/** Qidiruv natijasidagi bitta so'z (lug'at maqolasi ko'rinishida). */
export function WordResultItem({
  word,
  dictionaryTitle,
}: {
  word: WordListItem;
  dictionaryTitle?: string;
}) {
  return (
    <li className="flex items-start">
      <Link
        to={`/words/${word.id}`}
        className="group flex min-w-0 flex-1 items-start gap-3 px-4 py-4 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none focus-visible:ring-0 sm:px-5"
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
          <div className="mt-1.5">
            <MeaningPreview meaning={word.firstMeaning} />
          </div>
        </div>
        <ChevronRight className="mt-1.5 size-5 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </Link>
      {/* Slot: Agent L (word-lists) — Link'dan tashqarida (ichma-ich interaktiv element bo'lmasligi uchun) */}
      <div className="flex shrink-0 items-center py-4 pr-3 empty:hidden sm:pr-4">
        <SaveWordButton wordId={word.id} meaningId={word.firstMeaning?.id} size="sm" />
      </div>
    </li>
  );
}
