import { CalendarDays, Repeat, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';
import { Can } from '@/features/auth';
import { useWordOfTheDay, useWotdHistory } from '../api';
import { PosBadge } from '../components/Bits';
import { WordPickerModal } from '../components/WordPickerModal';
import { WotdView, WotdViewSkeleton } from '../components/WotdView';
import type { WordOfTheDayEntry } from '../types';
import { formatDay } from '../utils';

const PAGE = 30;
const MAX = 100;

function ArchiveCard({ entry }: { entry: WordOfTheDayEntry }) {
  const { word } = entry;
  const m = word.firstMeaning;
  return (
    <li>
      <Link
        to={`/words/${word.id}`}
        className="group flex h-full flex-col gap-2 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary/40 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5" />
            {formatDay(entry.date)}
          </span>
          {entry.isManual && <Badge variant="outline">Tanlangan</Badge>}
        </span>
        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="headword text-2xl leading-tight group-hover:text-primary">
            {word.value}
          </span>
          <PosBadge title={word.partOfSpeech.title} className="px-1.5 py-0 text-xs" />
        </span>
        {m && (
          <span className="line-clamp-2 text-sm text-muted-foreground">
            {m.shortValue && <span className="font-medium text-foreground">{m.shortValue} — </span>}
            {m.value}
          </span>
        )}
      </Link>
    </li>
  );
}

export default function WordOfTheDayPage() {
  const today = useWordOfTheDay();
  const [limit, setLimit] = useState(PAGE);
  const history = useWotdHistory(limit);
  const [picking, setPicking] = useState(false);

  const todayDate = today.data?.date;
  const archive = (history.data?.items ?? []).filter((e) => e.date !== todayDate);
  const canLoadMore = (history.data?.items.length ?? 0) >= limit && limit < MAX;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        // Ota konteyner gap bilan ajratadi — PageHeader'ning o'z pastki margini ikki baravar bo'shliq beradi
        className="mb-0 sm:mb-0"
        title="Kun so'zi"
        description="Har kuni yangi so'z: ma'nosi, talaffuzi va qo'llanish misoli"
        actions={
          <Can perm="word-of-the-day:update">
            <Button variant="outline" onClick={() => setPicking(true)}>
              <Repeat />
              Kun so&apos;zini almashtirish
            </Button>
          </Can>
        }
      />

      <Card className="bg-gradient-to-br from-primary-soft/70 via-surface to-surface p-5 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-primary">
            <Sparkles className="size-4" />
            Bugun{todayDate && ` · ${formatDay(todayDate)}`}
          </span>
          {today.data?.isManual && <Badge variant="primary">Admin tanlagan</Badge>}
        </div>
        {today.isLoading ? (
          <WotdViewSkeleton />
        ) : today.error && !today.data ? (
          <ErrorState error={today.error} onRetry={() => void today.refetch()} />
        ) : today.data?.word ? (
          <WotdView word={today.data.word} size="lg" />
        ) : (
          <EmptyState
            icon={Sparkles}
            title="Bugun uchun kun so'zi yo'q"
            description="Faol lug'atlarda ma'nosi bor so'z paydo bo'lishi bilan kun so'zi avtomatik tanlanadi"
          />
        )}
      </Card>

      <section aria-labelledby="wotd-archive" className="flex flex-col gap-4">
        <h2 id="wotd-archive" className="text-lg font-semibold">
          Arxiv
        </h2>
        {history.isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))}
          </div>
        ) : history.error && !history.data ? (
          <Card>
            <ErrorState error={history.error} onRetry={() => void history.refetch()} />
          </Card>
        ) : archive.length === 0 ? (
          <Card>
            <EmptyState
              icon={CalendarDays}
              title="Arxiv hozircha bo'sh"
              description="O'tgan kunlarning so'zlari shu yerda to'planadi"
            />
          </Card>
        ) : (
          <>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {archive.map((e) => (
                <ArchiveCard key={e.date} entry={e} />
              ))}
            </ul>
            {canLoadMore && (
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  loading={history.isFetching}
                  onClick={() => setLimit((l) => Math.min(MAX, l + PAGE))}
                >
                  Ko&apos;proq ko&apos;rsatish
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      {picking && <WordPickerModal onClose={() => setPicking(false)} />}
    </div>
  );
}
