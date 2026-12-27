import { BookOpen } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { buttonVariants, Card, EmptyState, ErrorState, Select } from '@/components/ui';
import { Can } from '@/features/auth/guards';
import { RecentlyViewed } from '@/features/discovery/RecentlyViewed';
import { SearchAutocomplete } from '@/features/discovery/SearchAutocomplete';
import { SearchResults } from '@/features/discovery/SearchResults';
import { WordOfTheDayCard } from '@/features/discovery/WordOfTheDayCard';
import { OfflineSearchStatus } from '@/features/offline/OfflineControls';
import { formatNumber } from '@/lib/format';
import { DictionaryCard, DictionaryCardSkeleton } from '../components/DictionaryCard';
import { SEARCH_MAX } from '../constants';
import { useActiveDictionaries } from '../hooks';

export default function HomePage() {
  const [sp, setSp] = useSearchParams();
  const q = (sp.get('q') ?? '').trim().slice(0, SEARCH_MAX);
  const dictionaryId = Number(sp.get('d')) || undefined;
  const page = Math.max(1, Number(sp.get('page')) || 1);

  const patch = (values: Record<string, string | number | undefined>) =>
    setSp(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(values)) {
          if (v === undefined || v === '') next.delete(k);
          else next.set(k, String(v));
        }
        return next;
      },
      { replace: true },
    );

  const dictionaries = useActiveDictionaries();
  const dictItems = useMemo(() => dictionaries.data?.items ?? [], [dictionaries.data]);
  const dictTitles = useMemo(() => new Map(dictItems.map((d) => [d.id, d.title])), [dictItems]);
  const searchedDictionaries = dictionaryId
    ? dictItems.filter((d) => d.id === dictionaryId)
    : dictItems;

  return (
    <div className="flex flex-col gap-10">
      {/* ---------- Qidiruv ---------- */}
      <section
        aria-labelledby="home-hero"
        className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary-soft via-surface to-surface px-5 py-10 sm:px-10 sm:py-14"
      >
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 px-3 py-1 text-xs font-medium text-muted-foreground">
            <BookOpen className="size-3.5 text-primary" />
            {dictionaries.data
              ? `${formatNumber(dictionaries.data.meta.total)} ta faol lug'at`
              : "Lug'at"}
          </span>
          <h1
            id="home-hero"
            className="font-serif text-3xl font-semibold tracking-tight sm:text-5xl"
          >
            So&apos;zning ma&apos;nosini toping
          </h1>
          <p className="mt-3 max-w-lg text-sm text-muted-foreground sm:text-base">
            So&apos;zni yozing — ma&apos;nolari, talaffuzi va qo&apos;llanish misollarini
            ko&apos;ring
          </p>

          <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row">
            <div className="min-w-0 flex-1">
              {/* Slot: Agent D (discovery) — autocomplete */}
              <SearchAutocomplete
                value={q}
                onChange={(v) => patch({ q: v.trim().slice(0, SEARCH_MAX), page: undefined })}
                delay={350}
                dictionaryId={dictionaryId}
                placeholder="So'z qidirish…"
                aria-label="So'z qidirish"
                inputClassName="h-12 rounded-xl text-base shadow-soft"
                autoFocus
              />
            </div>
            <div className="sm:w-60">
              <Select
                aria-label="Lug'at"
                value={dictionaryId ?? ''}
                onChange={(e) => patch({ d: e.target.value, page: undefined })}
                placeholder="Barcha lug'atlar"
                options={dictItems.map((d) => ({ value: d.id, label: d.title }))}
                className="h-12 rounded-xl shadow-soft"
              />
            </div>
          </div>
          <div className="mt-3 flex min-h-8 items-center">
            <OfflineSearchStatus dictionaries={searchedDictionaries} />
          </div>
        </div>
      </section>

      {/* ---------- Natijalar (slot: Agent D) ---------- */}
      {q && (
        <SearchResults
          q={q}
          dictionaryId={dictionaryId}
          page={page}
          onPageChange={(p) => patch({ page: p > 1 ? p : undefined })}
          dictTitles={dictTitles}
        />
      )}

      {/* ---------- Kun so'zi + yaqinda ko'rilganlar (slotlar: Agent D) ---------- */}
      <div className="grid gap-4 empty:hidden lg:grid-cols-2 lg:[&>:only-child]:col-span-2">
        <WordOfTheDayCard />
        <RecentlyViewed />
      </div>

      {/* ---------- Faol lug'atlar ---------- */}
      <section aria-labelledby="home-dicts" className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="home-dicts" className="text-lg font-semibold">
              Faol lug&apos;atlar
            </h2>
            <p className="text-sm text-muted-foreground">
              Lug&apos;atni ochib so&apos;zlarini ko&apos;ring
            </p>
          </div>
          <Link
            to="/dictionaries"
            className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'shrink-0' })}
          >
            Barchasi
          </Link>
        </div>

        {dictionaries.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, i) => (
              <DictionaryCardSkeleton key={i} />
            ))}
          </div>
        ) : dictionaries.error && !dictionaries.data ? (
          <Card>
            <ErrorState error={dictionaries.error} onRetry={() => void dictionaries.refetch()} />
          </Card>
        ) : dictItems.length === 0 ? (
          <Card>
            <EmptyState
              icon={BookOpen}
              title="Hozircha faol lug'at yo'q"
              description="Lug'at yaratilib, faol qilinganidan so'ng shu yerda ko'rinadi"
              action={
                <Can perm="dictionaries:create">
                  <Link to="/dictionaries" className={buttonVariants({ variant: 'outline' })}>
                    Lug&apos;atlarga o&apos;tish
                  </Link>
                </Can>
              }
            />
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dictItems.map((d) => (
              <DictionaryCard key={d.id} dictionary={d} showStatus={false} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
