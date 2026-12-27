import { ChevronRight, History } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, Skeleton } from '@/components/ui';
import { useAuth } from '@/features/auth/useAuth';
import { useRecentViews } from './api';
import { PosBadge } from './components/Bits';
import { HOME_RECENT_LIMIT } from './constants';
import { timeAgo } from './utils';

/**
 * SLOT (Agent D): bosh sahifadagi "Yaqinda ko'rilganlar".
 * Mehmonga, bo'sh bo'lsa yoki xato bo'lsa — hech narsa ko'rsatmaydi (grid `empty:hidden`).
 */
export function RecentlyViewed() {
  const { isAuthenticated } = useAuth();
  const q = useRecentViews(HOME_RECENT_LIMIT, isAuthenticated);

  if (q.isLoading) {
    return (
      <Card className="p-5 sm:p-6" aria-hidden>
        <Skeleton className="mb-4 h-5 w-44" />
        <div className="space-y-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </Card>
    );
  }
  const items = isAuthenticated ? (q.data?.items ?? []) : [];
  if (items.length === 0) return null;

  return (
    <Card role="region" aria-labelledby="recent-views-title" className="flex flex-col p-5 sm:p-6">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2
          id="recent-views-title"
          className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground"
        >
          <History className="size-4" />
          Yaqinda ko&apos;rilganlar
        </h2>
        <Link
          to="/history"
          className="text-xs font-medium text-primary hover:underline focus-visible:underline focus-visible:outline-none"
        >
          Barchasi
        </Link>
      </div>
      <ul className="-mx-2 flex flex-col">
        {items.map(({ word, lastViewedAt }) => (
          <li key={word.id}>
            <Link
              to={`/words/${word.id}`}
              className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="headword text-lg leading-tight group-hover:text-primary">
                    {word.value}
                  </span>
                  <PosBadge title={word.partOfSpeech.title} className="px-1.5 py-0 text-xs" />
                </div>
                {word.firstMeaning && (
                  <p className="truncate text-sm text-muted-foreground">
                    {word.firstMeaning.shortValue ?? word.firstMeaning.value}
                  </p>
                )}
              </div>
              <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">
                {timeAgo(lastViewedAt)}
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground/60 group-hover:text-primary" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
