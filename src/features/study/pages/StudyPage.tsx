import {
  BookmarkPlus,
  BrainCircuit,
  CalendarClock,
  Flame,
  GraduationCap,
  Layers,
  ListChecks,
  Play,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorState,
  PageHeader,
  Select,
  Skeleton,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import {
  studyKeys,
  useCardsSummary,
  useMyLists,
  useStreak,
  useStudyQueue,
  useSyncCards,
} from '../api';
import { StatTile } from '../components/StatTile';
import type { CardsSummary } from '../types';
import { CARD_STATE_LABELS, percent } from '../utils';

/** /study — takrorlash markazi: navbat, manba (ro'yxat) tanlash, kartalar holati. */
export default function StudyPage() {
  const [params, setParams] = useSearchParams();
  const listIdRaw = Number(params.get('listId'));
  const listId = Number.isInteger(listIdRaw) && listIdRaw > 0 ? listIdRaw : undefined;

  const queue = useStudyQueue(listId, { limit: 1 });
  const summary = useCardsSummary();
  const lists = useMyLists();
  const streak = useStreak();
  const sync = useSyncCards();
  const qc = useQueryClient();

  // GET /study/queue ro'yxat elementlari uchun kartalarni avtomatik yaratadi; summary u bilan parallel
  // yuklansa eskirgan (masalan, "Kartalar (0)") bo'lib qoladi — navbat kelgach qayta so'raladi.
  const queueUpdatedAt = queue.dataUpdatedAt;
  useEffect(() => {
    if (queueUpdatedAt) void qc.invalidateQueries({ queryKey: studyKeys.summary });
  }, [queueUpdatedAt, qc]);

  const setList = (v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set('listId', v);
    else next.delete('listId');
    setParams(next, { replace: true });
  };

  const q = queue.data;
  const toStudy = q ? q.dueCount + q.newCount : 0;
  const reviewHref = listId ? `/study/review?listId=${listId}` : '/study/review';
  const quizHref = listId ? `/study/quiz?source=list&sourceId=${listId}` : '/study/quiz';
  const noCardsAtAll =
    summary.data?.total === 0 && q !== undefined && q.newTotal === 0 && q.dueCount === 0;

  return (
    <div>
      <PageHeader
        title="O'rganish"
        description="Interval takrorlash (SM-2): har bir so'z unutilishidan oldin qayta ko'rsatiladi"
        actions={
          <Link to="/progress" className={buttonVariants({ variant: 'outline' })}>
            <Flame />
            Natijalarim
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Bugungi takrorlash</CardTitle>
            <CardDescription>Manbani tanlang va sessiyani boshlang</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <label className="flex-1 text-sm">
                <span className="mb-1.5 block font-medium">Manba</span>
                <Select
                  value={listId ?? ''}
                  onChange={(e) => setList(e.target.value)}
                  disabled={lists.isLoading}
                  aria-label="Takrorlash manbasi"
                >
                  <option value="">Barcha so'zlarim</option>
                  {lists.data?.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title}
                      {typeof l.itemCount === 'number' ? ` (${l.itemCount})` : ''}
                    </option>
                  ))}
                </Select>
              </label>
              <Button
                variant="outline"
                loading={sync.isPending}
                onClick={() => sync.mutate(listId)}
                title="Ro'yxatdagi yangi so'zlarni kartaga aylantirish"
              >
                <RefreshCw />
                Yangilash
              </Button>
            </div>

            {queue.isLoading ? (
              <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
              </div>
            ) : queue.isError ? (
              <ErrorState
                error={queue.error}
                onRetry={() => void queue.refetch()}
                className="py-6"
              />
            ) : noCardsAtAll ? (
              <EmptyState
                icon={BookmarkPlus}
                title="Avval so'zlarni saqlang"
                description="So'z sahifasida yulduzcha bilan saqlangan so'zlar shu yerda kartaga aylanadi."
                className="py-6"
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Link to="/" className={buttonVariants()}>
                      So'z qidirish
                    </Link>
                    <Link to="/lists" className={buttonVariants({ variant: 'outline' })}>
                      Ro'yxatlarim
                    </Link>
                  </div>
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Counter
                    icon={CalendarClock}
                    label="Takrorlash vaqti keldi"
                    value={q?.dueCount ?? 0}
                    tone="warning"
                  />
                  <Counter
                    icon={Sparkles}
                    label="Bugun yangi"
                    value={q?.newCount ?? 0}
                    hint={q && q.newTotal > q.newCount ? `jami ${q.newTotal} ta yangi` : undefined}
                    tone="primary"
                  />
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  {toStudy > 0 ? (
                    <Link
                      to={reviewHref}
                      className={buttonVariants({ size: 'lg', className: 'flex-1' })}
                    >
                      <Play />
                      Takrorlashni boshlash ({toStudy})
                    </Link>
                  ) : (
                    <p className="flex-1 rounded-lg bg-success-soft px-4 py-3 text-sm text-success">
                      Bugun uchun hammasi takrorlandi. Ajoyib!
                    </p>
                  )}
                  <Link
                    to={quizHref}
                    className={buttonVariants({ size: 'lg', variant: 'outline' })}
                  >
                    <ListChecks />
                    Test
                  </Link>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <StatTile
            icon={Flame}
            tone="warning"
            label="Streak"
            value={streak.data ? `${streak.data.currentStreak} kun` : '—'}
            hint={
              streak.data ? `Bugun ${streak.data.todayXp}/${streak.data.dailyGoalXp} XP` : undefined
            }
          />
          <CardStates summary={summary.data} loading={summary.isLoading} />
        </div>
      </div>

      <Card className="mt-4">
        <CardContent className="grid gap-4 pt-5 sm:grid-cols-3 sm:pt-6">
          <Tip icon={BrainCircuit} title="Esla, keyin och">
            Javobni ko'rishdan oldin ma'nosini eslashga harakat qiling.
          </Tip>
          <Tip icon={GraduationCap} title="Halol baholang">
            "Qayta" — 10 daqiqadan so'ng, "Oson" — eng uzoq interval.
          </Tip>
          <Tip icon={Layers} title="Har kuni ozgina">
            Kunlik maqsadga yetib, streakni uzmaslik eng samarali yo'l.
          </Tip>
        </CardContent>
      </Card>
    </div>
  );
}

function Counter({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: typeof Flame;
  label: string;
  value: number;
  hint?: string;
  tone: 'warning' | 'primary';
}) {
  return (
    <div
      className={cn(
        'rounded-xl border p-4',
        tone === 'warning'
          ? 'border-warning/30 bg-warning-soft'
          : 'border-primary/30 bg-primary-soft',
      )}
    >
      <p
        className={cn(
          'flex items-center gap-1.5 text-xs font-medium',
          tone === 'warning' ? 'text-warning' : 'text-primary',
        )}
      >
        <Icon className="size-4" aria-hidden />
        {label}
      </p>
      <p className="mt-1 text-3xl font-semibold tabular-nums">{value}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function CardStates({ summary, loading }: { summary?: CardsSummary; loading: boolean }) {
  const rows: { key: 'new' | 'learning' | 'mature'; bar: string }[] = [
    { key: 'new', bar: 'bg-primary' },
    { key: 'learning', bar: 'bg-warning' },
    { key: 'mature', bar: 'bg-success' },
  ];
  return (
    <Card className="p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Kartalar ({summary?.total ?? 0})
      </p>
      {loading ? (
        <Skeleton className="mt-3 h-16" />
      ) : (
        <ul className="mt-3 space-y-2.5">
          {rows.map((r) => {
            const n = summary?.[r.key] ?? 0;
            return (
              <li key={r.key}>
                <div className="flex justify-between text-sm">
                  <span>{CARD_STATE_LABELS[r.key]}</span>
                  <span className="tabular-nums text-muted-foreground">{n}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn('h-full rounded-full', r.bar)}
                    style={{ width: `${percent(n, summary?.total ?? 0)}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function Tip({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Flame;
  title: string;
  children: string;
}) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}
