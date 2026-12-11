import { BookOpen } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Dictionary } from '@/api/types';
import { Badge, Card, Skeleton } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { LanguagePair } from './EntryBits';

/**
 * Lug'at kartasi. Butun karta havola (stretched link), `actions` esa ustida
 * alohida bosiladigan qatlamda turadi.
 */
export function DictionaryCard({
  dictionary: d,
  actions,
  showStatus = true,
  className,
}: {
  dictionary: Dictionary;
  actions?: ReactNode;
  showStatus?: boolean;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        'group relative flex flex-col gap-4 p-5 transition-colors hover:border-primary/40 hover:shadow-soft',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <BookOpen className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-serif text-lg font-semibold leading-snug">
            <Link
              to={`/dictionaries/${d.id}`}
              className="outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-ring group-hover:text-primary"
            >
              {d.title}
            </Link>
          </h3>
          <LanguagePair
            source={d.sourceLanguage}
            target={d.targetLanguage}
            className="mt-1.5 max-w-full text-muted-foreground"
          />
        </div>
        {actions && <div className="relative z-10 -mr-2 -mt-1">{actions}</div>}
      </div>

      {d.description ? (
        <p className="line-clamp-2 text-sm text-muted-foreground">{d.description}</p>
      ) : null}

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3 text-sm">
        <span className="text-muted-foreground">
          <span className="font-semibold text-foreground">{formatNumber(d.wordCount)}</span> ta
          so&apos;z
        </span>
        {showStatus &&
          (d.isActive ? (
            <Badge variant="success">Faol</Badge>
          ) : (
            <Badge variant="outline">Nofaol</Badge>
          ))}
      </div>
    </Card>
  );
}

export function DictionaryCardSkeleton() {
  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex items-start gap-3">
        <Skeleton className="size-10 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
      <Skeleton className="h-4 w-full" />
      <div className="flex justify-between border-t border-border pt-3">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-12" />
      </div>
    </Card>
  );
}
