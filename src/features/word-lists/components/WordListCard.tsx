import { BookmarkCheck, Globe, ListChecks, Star } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Card, Skeleton } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import type { WordListSummary } from '../types';

/** Ro'yxat kartasi: butun karta havola (stretched link), `actions` ustki qatlamda. */
export function WordListCard({ list, actions }: { list: WordListSummary; actions?: ReactNode }) {
  const Icon = list.isDefault ? Star : ListChecks;
  return (
    <Card className="group relative flex flex-col gap-4 p-5 transition-colors hover:border-primary/40 hover:shadow-soft">
      <div className="flex items-start gap-3">
        <span
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-xl',
            list.isDefault ? 'bg-warning-soft text-warning' : 'bg-primary-soft text-primary',
          )}
        >
          <Icon className={cn('size-5', list.isDefault && 'fill-current')} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-serif text-lg font-semibold leading-snug">
            <Link
              to={`/lists/${list.id}`}
              className="break-words outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-ring group-hover:text-primary"
            >
              {list.title}
            </Link>
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {list.isDefault && <Badge variant="warning">Asosiy</Badge>}
            {list.isPublic && (
              <Badge variant="outline" className="gap-1">
                <Globe className="size-3" />
                Ulashilgan
              </Badge>
            )}
          </div>
        </div>
        {actions && <div className="relative z-10 -mr-2 -mt-1">{actions}</div>}
      </div>

      {list.description && (
        <p className="line-clamp-2 text-sm text-muted-foreground">{list.description}</p>
      )}

      {list.previewWords.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5" aria-label="So'nggi qo'shilgan so'zlar">
          {list.previewWords.map((w) => (
            <li
              key={w}
              className="max-w-full truncate rounded-md bg-muted px-2 py-0.5 font-serif text-sm"
            >
              {w}
            </li>
          ))}
          {list.itemCount > list.previewWords.length && (
            <li className="px-1 py-0.5 text-sm text-muted-foreground">…</li>
          )}
        </ul>
      ) : (
        <p className="text-sm italic text-muted-foreground">Hali so&apos;z qo&apos;shilmagan</p>
      )}

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3 text-sm">
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <BookmarkCheck className="size-4" />
          <span>
            <span className="font-semibold text-foreground">{formatNumber(list.itemCount)}</span> ta
            so&apos;z
          </span>
        </span>
      </div>
    </Card>
  );
}

export function WordListCardSkeleton() {
  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex items-start gap-3">
        <Skeleton className="size-10 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-16" />
        </div>
      </div>
      <div className="flex gap-1.5">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-6 w-14" />
      </div>
      <div className="border-t border-border pt-3">
        <Skeleton className="h-4 w-24" />
      </div>
    </Card>
  );
}
