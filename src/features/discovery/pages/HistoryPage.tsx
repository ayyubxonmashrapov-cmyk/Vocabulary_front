import { Eye, History, Search, Trash2, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  PageHeader,
  Skeleton,
  useConfirm,
} from '@/components/ui';
import { formatDateTime, formatNumber } from '@/lib/format';
import { discoveryApi, useHistoryMutation, useRecentSearches, useRecentViews } from '../api';
import { PosBadge } from '../components/Bits';
import { HISTORY_PAGE_LIMIT } from '../constants';
import type { SearchHistoryItem, WordViewItem } from '../types';
import { timeAgo } from '../utils';

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title="O'chirish"
      className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive-soft hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
    >
      <X className="size-4" />
    </button>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3 p-5" aria-hidden>
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-11 w-full" />
      ))}
    </div>
  );
}

function Panel({
  id,
  icon: Icon,
  title,
  count,
  onClear,
  clearing,
  children,
}: {
  id: string;
  icon: typeof Eye;
  title: string;
  count?: number;
  onClear?: () => void;
  clearing?: boolean;
  children: ReactNode;
}) {
  return (
    <Card role="region" aria-labelledby={id} className="flex flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-3.5">
        <h2 id={id} className="inline-flex items-center gap-2 font-semibold">
          <Icon className="size-4 text-muted-foreground" />
          {title}
          {count !== undefined && count > 0 && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold tabular-nums text-muted-foreground">
              {formatNumber(count)}
            </span>
          )}
        </h2>
        {onClear && (
          <Button variant="ghost" size="sm" onClick={onClear} loading={clearing}>
            <Trash2 />
            Tozalash
          </Button>
        )}
      </div>
      {children}
    </Card>
  );
}

function ViewRow({ item, onRemove }: { item: WordViewItem; onRemove: () => void }) {
  const { word } = item;
  return (
    <li className="flex items-center gap-1 pr-3">
      <Link
        to={`/words/${word.id}`}
        className="group flex min-w-0 flex-1 items-center gap-3 px-5 py-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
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
        <div
          className="shrink-0 text-right text-xs text-muted-foreground"
          title={formatDateTime(item.lastViewedAt)}
        >
          <div>{timeAgo(item.lastViewedAt)}</div>
          {item.viewCount > 1 && <div>{formatNumber(item.viewCount)} marta</div>}
        </div>
      </Link>
      <RemoveButton label={`«${word.value}» ni tarixdan o'chirish`} onClick={onRemove} />
    </li>
  );
}

function SearchRow({ item, onRemove }: { item: SearchHistoryItem; onRemove: () => void }) {
  const params = new URLSearchParams({ q: item.query });
  if (item.dictionaryId) params.set('d', String(item.dictionaryId));
  return (
    <li className="flex items-center gap-1 pr-3">
      <Link
        to={`/?${params.toString()}`}
        className="group flex min-w-0 flex-1 items-center gap-3 px-5 py-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
      >
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium group-hover:text-primary">{item.query}</p>
          {item.resultCount !== null && (
            <p className="text-xs text-muted-foreground">
              {item.resultCount === 0
                ? 'Natija topilmagan'
                : `${formatNumber(item.resultCount)} ta natija`}
            </p>
          )}
        </div>
        <span
          className="shrink-0 text-xs text-muted-foreground"
          title={formatDateTime(item.createdAt)}
        >
          {timeAgo(item.createdAt)}
        </span>
      </Link>
      <RemoveButton label={`«${item.query}» qidiruvini o'chirish`} onClick={onRemove} />
    </li>
  );
}

export default function HistoryPage() {
  const confirm = useConfirm();
  const views = useRecentViews(HISTORY_PAGE_LIMIT);
  const searches = useRecentSearches(HISTORY_PAGE_LIMIT);

  const removeView = useHistoryMutation((wordId: number) => discoveryApi.removeView(wordId));
  const removeSearch = useHistoryMutation((id: number) => discoveryApi.removeSearch(id));
  const clearViews = useHistoryMutation(
    () => discoveryApi.clearViews(),
    "Ko'rilganlar tarixi tozalandi",
  );
  const clearSearches = useHistoryMutation(
    () => discoveryApi.clearSearches(),
    'Qidiruvlar tarixi tozalandi',
  );
  const clearAll = useHistoryMutation(() => discoveryApi.clearAll(), 'Tarix tozalandi');

  const viewItems = views.data?.items ?? [];
  const searchItems = searches.data?.items ?? [];
  const empty = viewItems.length === 0 && searchItems.length === 0;

  const ask = async (title: string, run: () => void) => {
    if (await confirm({ title, variant: 'destructive', confirmText: 'Tozalash' })) run();
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        // Ota konteyner gap bilan ajratadi — PageHeader'ning o'z pastki margini ikki baravar bo'shliq beradi
        className="mb-0 sm:mb-0"
        title="Tarix"
        description="Yaqinda ko'rilgan so'zlar va qidiruvlaringiz. Faqat sizga ko'rinadi."
        actions={
          !empty && (
            <Button
              variant="outline"
              loading={clearAll.isPending}
              onClick={() =>
                void ask('Butun tarix tozalansinmi?', () => clearAll.mutate(undefined))
              }
            >
              <Trash2 />
              Hammasini tozalash
            </Button>
          )
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel
          id="history-views"
          icon={Eye}
          title="Ko'rilgan so'zlar"
          count={viewItems.length}
          clearing={clearViews.isPending}
          onClear={
            viewItems.length
              ? () =>
                  void ask("Ko'rilganlar tarixi tozalansinmi?", () => clearViews.mutate(undefined))
              : undefined
          }
        >
          {views.isLoading ? (
            <ListSkeleton />
          ) : views.error && !views.data ? (
            <ErrorState error={views.error} onRetry={() => void views.refetch()} />
          ) : viewItems.length === 0 ? (
            <EmptyState
              icon={History}
              title="Hali so'z ko'rilmagan"
              description="Ochgan so'zlaringiz shu yerda paydo bo'ladi"
              action={
                <Link to="/" className="text-sm font-medium text-primary hover:underline">
                  So&apos;z qidirish
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-border">
              {viewItems.map((v) => (
                <ViewRow key={v.wordId} item={v} onRemove={() => removeView.mutate(v.wordId)} />
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          id="history-searches"
          icon={Search}
          title="Qidiruvlar"
          count={searchItems.length}
          clearing={clearSearches.isPending}
          onClear={
            searchItems.length
              ? () =>
                  void ask('Qidiruvlar tarixi tozalansinmi?', () => clearSearches.mutate(undefined))
              : undefined
          }
        >
          {searches.isLoading ? (
            <ListSkeleton />
          ) : searches.error && !searches.data ? (
            <ErrorState error={searches.error} onRetry={() => void searches.refetch()} />
          ) : searchItems.length === 0 ? (
            <EmptyState
              icon={Search}
              title="Qidiruvlar yo'q"
              description="Natijani ochgan yoki Enter bosgan qidiruvlaringiz saqlanadi"
            />
          ) : (
            <ul className="divide-y divide-border">
              {searchItems.map((s) => (
                <SearchRow key={s.id} item={s} onRemove={() => removeSearch.mutate(s.id)} />
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
