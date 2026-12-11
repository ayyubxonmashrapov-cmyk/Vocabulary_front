import { X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';
import type { WordListEntry } from '../types';

/** Ro'yxatdagi bitta element: so'z (havola), turkum, talaffuz, ma'no, izoh. */
export function ListEntryRow({
  entry: e,
  onRemove,
  removing,
}: {
  entry: WordListEntry;
  onRemove?: () => void;
  removing?: boolean;
}) {
  const m = e.meaning;
  return (
    <li
      className={cn(
        'flex items-start gap-3 px-4 py-4 transition-opacity sm:px-5',
        removing && 'pointer-events-none opacity-50',
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <Link
            to={`/words/${e.word.id}`}
            className="headword text-xl leading-tight text-foreground hover:text-primary focus-visible:text-primary focus-visible:outline-none sm:text-2xl"
          >
            {e.word.value}
          </Link>
          <span className="rounded-md bg-primary-soft px-2 py-0.5 font-serif text-sm italic text-primary">
            {e.word.partOfSpeech.title}
          </span>
          {e.word.pronunciation && (
            <span className="text-sm text-muted-foreground">
              {e.word.pronunciation.value}
              <span className="ml-1 text-xs">({e.word.pronunciation.category.title})</span>
            </span>
          )}
        </div>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {m.cefrLevel && (
            <Badge
              variant="outline"
              className="mr-1.5 align-[1px] font-mono text-[11px] uppercase tracking-wide"
            >
              {m.cefrLevel}
            </Badge>
          )}
          {m.shortValue && <span className="font-medium text-foreground">{m.shortValue} — </span>}
          {m.value}
        </p>
        {e.note && (
          <p className="mt-2 border-l-2 border-primary/30 pl-3 text-sm italic text-foreground/80">
            {e.note}
          </p>
        )}
        <p className="mt-1.5 text-xs text-muted-foreground">
          Qo&apos;shilgan: {formatDate(e.addedAt)}
        </p>
      </div>
      {onRemove && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onRemove}
          aria-label={`Ro'yxatdan olib tashlash: ${e.word.value}`}
          title="Ro'yxatdan olib tashlash"
          className="shrink-0 text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
        >
          <X />
        </Button>
      )}
    </li>
  );
}
