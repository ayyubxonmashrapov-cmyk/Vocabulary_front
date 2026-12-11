import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui';
import { useWordOfTheDay } from './api';
import { WotdView, WotdViewSkeleton } from './components/WotdView';
import { formatDay } from './utils';

/**
 * SLOT (Agent D): bosh sahifadagi "Kun so'zi" kartasi.
 * So'z yo'q bo'lsa (faol lug'at/ma'no yo'q) yoki xato bo'lsa — hech narsa ko'rsatmaydi (grid `empty:hidden`).
 */
export function WordOfTheDayCard() {
  const q = useWordOfTheDay();

  if (q.isLoading) {
    return (
      <Card className="p-5 sm:p-6">
        <WotdViewSkeleton />
      </Card>
    );
  }
  const wotd = q.data;
  if (!wotd?.word) return null;

  return (
    <Card
      role="region"
      aria-labelledby="wotd-title"
      className="relative overflow-hidden bg-gradient-to-br from-primary-soft/70 via-surface to-surface p-5 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2
          id="wotd-title"
          className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-primary"
        >
          <Sparkles className="size-4" />
          Kun so&apos;zi
        </h2>
        <Link
          to="/word-of-the-day"
          className="text-xs text-muted-foreground hover:text-foreground hover:underline"
          title="Kun so'zlari arxivi"
        >
          {formatDay(wotd.date)}
        </Link>
      </div>
      <WotdView word={wotd.word} />
    </Card>
  );
}
