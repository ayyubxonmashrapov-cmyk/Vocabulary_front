import { FilterX, SearchX, Sparkles } from 'lucide-react';
import type { MouseEvent, ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { CefrLevel, PageMeta } from '@/api/types';
import { dictionaryHooks, partOfSpeechHooks } from '@/api/resources';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Pagination,
  Select,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui';
import { WordResultItem } from '@/features/dictionary/components/WordResultItem';
import { HOME_RESULTS_LIMIT } from '@/features/dictionary/constants';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { useDidYouMean, useMeaningSearch, useRecordSearch, useWordSearch } from './api';
import { CefrChips } from './components/CefrChips';
import { MeaningResultItem } from './components/MeaningResultItem';
import { parseCefr } from './utils';

/**
 * SLOT (Agent D): bosh sahifadagi qidiruv natijalari bloki.
 * HomePage faqat q / d / page ni beradi; qo'shimcha URL parametrlarini shu komponent boshqaradi:
 * `in=meanings` (tab), `cefr=a1,b2` (CEFR filtri), `pos=<id>` (so'z turkumi; faqat lug'at tanlanganda).
 */
export interface SearchResultsProps {
  q: string;
  dictionaryId?: number;
  page: number;
  onPageChange: (page: number) => void;
  /** dictionaryId → title (faol lug'atlar) */
  dictTitles: Map<number, string>;
}

type Tab = 'words' | 'meanings';

function ResultsSkeleton() {
  return (
    <ul className="divide-y divide-border" aria-hidden>
      {Array.from({ length: 4 }, (_, i) => (
        <li key={i} className="space-y-2.5 px-4 py-4 sm:px-5">
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-5 w-14" />
          </div>
          <Skeleton className="h-4 w-3/4" />
        </li>
      ))}
    </ul>
  );
}

/** Tab sarlavhasidagi natijalar soni */
function Count({ meta, stale }: { meta?: PageMeta; stale: boolean }) {
  if (!meta) return null;
  return (
    <span
      className={cn(
        'rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground',
        stale && 'opacity-50',
      )}
    >
      {formatNumber(meta.total)}
    </span>
  );
}

export function SearchResults({
  q,
  dictionaryId,
  page,
  onPageChange,
  dictTitles,
}: SearchResultsProps) {
  const [sp, setSp] = useSearchParams();
  const tab: Tab = sp.get('in') === 'meanings' ? 'meanings' : 'words';
  const cefr = parseCefr(sp.get('cefr'));
  const pos = dictionaryId ? Number(sp.get('pos')) || undefined : undefined;
  const recordSearch = useRecordSearch();

  /** Filtr/tab o'zgarganda sahifa 1 ga qaytadi */
  const patch = (values: Record<string, string | undefined>) =>
    setSp(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(values)) {
          if (v === undefined || v === '') next.delete(k);
          else next.set(k, v);
        }
        next.delete('page');
        return next;
      },
      { replace: true },
    );

  const setCefr = (levels: CefrLevel[]) => patch({ cefr: levels.join(',') || undefined });
  const clearFilters = () => patch({ cefr: undefined, pos: undefined });
  const hasFilters = cefr.length > 0 || pos !== undefined;

  // Ikkala tab ham so'raladi (tab'dagi sonlar uchun); faol bo'lmagan tab har doim 1-sahifa
  const words = useWordSearch({
    search: q,
    dictionaryId,
    partOfSpeechId: pos,
    cefr,
    page: tab === 'words' ? page : 1,
    limit: HOME_RESULTS_LIMIT,
  });
  const meanings = useMeaningSearch({
    q,
    dictionaryId,
    partOfSpeechId: pos,
    cefr,
    page: tab === 'meanings' ? page : 1,
    limit: HOME_RESULTS_LIMIT,
  });

  const wordsEmpty = words.isSuccess && !words.isPlaceholderData && words.data.meta.total === 0;
  const meaningsTotal = meanings.isPlaceholderData ? undefined : meanings.data?.meta.total;
  const wordsTotal = words.isPlaceholderData ? undefined : words.data?.meta.total;
  const didYouMean = useDidYouMean(q, dictionaryId, wordsEmpty);
  const suggestions = didYouMean.data?.items ?? [];

  // So'z turkumi filtri: faqat lug'at tanlanganda (turkumlar tilga bog'liq)
  const dictionary = dictionaryHooks.useOne(dictionaryId);
  const languageId = dictionary.data?.sourceLanguageId;
  const posList = partOfSpeechHooks.useList(
    { languageId, limit: 100 },
    { enabled: languageId !== undefined },
  );
  const posOptions = languageId
    ? (posList.data?.items ?? []).map((p) => ({ value: p.id, label: p.title }))
    : [];

  const selectedDict = dictionaryId ? dictTitles.get(dictionaryId) : undefined;
  const active = tab === 'words' ? words : meanings;
  const activeTotal = tab === 'words' ? wordsTotal : meaningsTotal;

  /** Natija bosilganda so'rovni tarixga yozish (ma'noli so'rov — natijani ochgan) */
  const onResultClick = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('a[href]')) {
      recordSearch({ query: q, dictionaryId, resultCount: activeTotal }, true);
    }
  };

  const searchFor = (value: string) =>
    setSp(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('q', value);
        next.delete('page');
        return next;
      },
      { replace: false },
    );

  const filtersHint = hasFilters ? ' (filtrlar bilan)' : '';

  const emptyActions = (extra?: ReactNode) => (
    <div className="flex flex-col items-center gap-3">
      {extra}
      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={clearFilters}>
          <FilterX />
          Filtrlarni tozalash
        </Button>
      )}
    </div>
  );

  return (
    <section aria-labelledby="home-results" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="home-results" className="text-lg font-semibold">
          <span className="text-muted-foreground">Natijalar:</span>{' '}
          <span className="headword">«{q}»</span>
        </h2>
        {activeTotal !== undefined && (
          <span className="text-sm text-muted-foreground">
            {formatNumber(activeTotal)} ta {tab === 'words' ? "so'z" : "ma'no"}
            {selectedDict && ` · ${selectedDict}`}
          </span>
        )}
      </div>

      <Tabs
        value={tab}
        onValueChange={(v) => patch({ in: v === 'meanings' ? 'meanings' : undefined })}
      >
        <div className="flex flex-col gap-3">
          <TabsList>
            <TabsTrigger value="words">
              So&apos;zlar
              <Count meta={words.data?.meta} stale={words.isPlaceholderData} />
            </TabsTrigger>
            <TabsTrigger value="meanings">
              Ma&apos;nolarda
              <Count meta={meanings.data?.meta} stale={meanings.isPlaceholderData} />
            </TabsTrigger>
          </TabsList>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <CefrChips value={cefr} onChange={setCefr} />
            {posOptions.length > 0 && (
              <Select
                aria-label="So'z turkumi"
                value={pos ?? ''}
                onChange={(e) => patch({ pos: e.target.value || undefined })}
                placeholder="Barcha turkumlar"
                options={posOptions}
                className="h-8 w-full text-xs sm:w-48"
              />
            )}
          </div>
        </div>

        <TabsContent value="words" className="pt-4">
          <Card
            onClickCapture={onResultClick}
            className={cn(
              'overflow-hidden transition-opacity',
              words.isFetching && words.data && 'opacity-70',
            )}
          >
            {words.isLoading ? (
              <ResultsSkeleton />
            ) : words.error && !words.data ? (
              <ErrorState error={words.error} onRetry={() => void words.refetch()} />
            ) : (words.data?.items.length ?? 0) === 0 ? (
              <EmptyState
                icon={SearchX}
                title={`Hech narsa topilmadi${filtersHint}`}
                description={
                  selectedDict
                    ? `«${selectedDict}» lug'atida bunday so'z yo'q. Boshqa lug'atni tanlab ko'ring`
                    : "So'zni boshqacha yozib ko'ring"
                }
                action={emptyActions(
                  <>
                    {suggestions.length > 0 && (
                      <p className="flex flex-wrap items-center justify-center gap-2 text-sm">
                        <span className="text-muted-foreground">
                          Balki shuni nazarda tutgandirsiz:
                        </span>
                        {suggestions.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => searchFor(s.value)}
                            className="headword rounded-md px-1 text-base text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                          >
                            {s.value}
                          </button>
                        ))}
                      </p>
                    )}
                    {!!meaningsTotal && (
                      <Button variant="outline" size="sm" onClick={() => patch({ in: 'meanings' })}>
                        <Sparkles />
                        Ma&apos;nolarda {formatNumber(meaningsTotal)} ta natija
                      </Button>
                    )}
                  </>,
                )}
              />
            ) : (
              <ul className="divide-y divide-border">
                {words.data?.items.map((w) => (
                  <WordResultItem
                    key={w.id}
                    word={w}
                    dictionaryTitle={dictTitles.get(w.dictionaryId)}
                  />
                ))}
              </ul>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="meanings" className="pt-4">
          <Card
            onClickCapture={onResultClick}
            className={cn(
              'overflow-hidden transition-opacity',
              meanings.isFetching && meanings.data && 'opacity-70',
            )}
          >
            {meanings.isLoading ? (
              <ResultsSkeleton />
            ) : meanings.error && !meanings.data ? (
              <ErrorState error={meanings.error} onRetry={() => void meanings.refetch()} />
            ) : (meanings.data?.items.length ?? 0) === 0 ? (
              <EmptyState
                icon={SearchX}
                title={`Ma'nolarda topilmadi${filtersHint}`}
                description="Ma'no yoki tarjima matnidan bir qismini yozib ko'ring (masalan: kitob)"
                action={emptyActions(
                  !!wordsTotal && (
                    <Button variant="outline" size="sm" onClick={() => patch({ in: undefined })}>
                      So&apos;zlarda {formatNumber(wordsTotal)} ta natija
                    </Button>
                  ),
                )}
              />
            ) : (
              <ul className="divide-y divide-border">
                {meanings.data?.items.map((hit) => (
                  <MeaningResultItem
                    key={hit.meaning.id}
                    hit={hit}
                    query={q}
                    dictionaryTitle={dictTitles.get(hit.word.dictionaryId)}
                  />
                ))}
              </ul>
            )}
          </Card>
        </TabsContent>
      </Tabs>

      <Pagination meta={active.data?.meta} onPageChange={onPageChange} />
    </section>
  );
}
