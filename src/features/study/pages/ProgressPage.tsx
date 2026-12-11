import {
  Bookmark,
  BrainCircuit,
  CalendarClock,
  Flame,
  ListChecks,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ErrorState,
  PageHeader,
  PageLoader,
  Select,
} from '@/components/ui';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useProgress, useUpdateGoal } from '../api';
import { GoalRing } from '../components/GoalRing';
import { Heatmap } from '../components/Heatmap';
import { StatTile } from '../components/StatTile';
import type { CardsSummary } from '../types';
import { CARD_STATE_LABELS, percent } from '../utils';

const GOAL_PRESETS = [10, 20, 30, 50, 100];

/** /progress — streak, XP, 90 kunlik faollik, kartalar va testlar statistikasi. */
export default function ProgressPage() {
  const q = useProgress();

  if (q.isLoading) return <PageLoader />;
  if (q.isError || !q.data) {
    return (
      <div>
        <PageHeader title="Natijalarim" />
        <Card>
          <ErrorState error={q.error} onRetry={() => void q.refetch()} />
        </Card>
      </div>
    );
  }

  const { streak, heatmap, cards, savedCount, quiz } = q.data;
  const nothingYet = streak.totalXp === 0 && cards.total === 0 && quiz.attempts === 0;

  return (
    <div>
      <PageHeader
        title="Natijalarim"
        description="Streak, XP va o'rganish faolligingiz (Toshkent vaqti bo'yicha)"
        actions={
          <Link to="/study" className={buttonVariants()}>
            <BrainCircuit />
            O'rganish
          </Link>
        }
      />

      {nothingYet && (
        <Card className="mb-4 flex flex-col gap-3 border-primary/30 bg-primary-soft p-4 sm:flex-row sm:items-center">
          <Sparkles className="size-5 shrink-0 text-primary" aria-hidden />
          <p className="flex-1 text-sm">
            Hali faollik yo'q. So'zlarni saqlang, kartalarni takrorlang yoki test topshiring — XP va
            streak shu yerda o'sib boradi.
          </p>
          <Link to="/study/quiz" className={buttonVariants({ size: 'sm', variant: 'outline' })}>
            Birinchi test
          </Link>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
        <StatTile
          icon={Flame}
          tone="warning"
          label="Joriy streak"
          value={`${streak.currentStreak} kun`}
          hint={
            streak.activeToday
              ? 'Bugun faol'
              : streak.currentStreak > 0
                ? 'Bugun ham davom ettiring!'
                : undefined
          }
        />
        <StatTile
          icon={Trophy}
          tone="success"
          label="Eng uzun streak"
          value={`${streak.longestStreak} kun`}
        />
        <StatTile icon={Sparkles} label="Jami XP" value={formatNumber(streak.totalXp)} />
        <StatTile
          icon={Bookmark}
          tone="muted"
          label="Saqlangan so'zlar"
          value={formatNumber(savedCount)}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Faollik</CardTitle>
            <CardDescription>So'nggi 90 kun (kunlik XP)</CardDescription>
          </CardHeader>
          <CardContent>
            <Heatmap days={heatmap} today={streak.today} goal={streak.dailyGoalXp} />
          </CardContent>
        </Card>

        <GoalCard todayXp={streak.todayXp} goal={streak.dailyGoalXp} />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <CardsCard cards={cards} />
        <Card>
          <CardHeader>
            <CardTitle>Testlar</CardTitle>
            <CardDescription>Yakunlangan testlar bo'yicha</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-surface-2 p-3">
                <p className="text-xs text-muted-foreground">Topshirilgan</p>
                <p className="text-2xl font-semibold tabular-nums">{quiz.attempts}</p>
              </div>
              <div className="rounded-lg bg-surface-2 p-3">
                <p className="text-xs text-muted-foreground">O'rtacha natija</p>
                <p className="text-2xl font-semibold tabular-nums">
                  {quiz.attempts ? `${Math.round(quiz.avgScore * 100)}%` : '—'}
                </p>
              </div>
            </div>
            <Link
              to="/study/quiz"
              className={buttonVariants({
                variant: 'outline',
                className: 'w-full sm:w-auto sm:self-start',
              })}
            >
              <ListChecks />
              Test topshirish
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function GoalCard({ todayXp, goal }: { todayXp: number; goal: number }) {
  const [value, setValue] = useState(goal);
  const update = useUpdateGoal();
  const options = Array.from(new Set([...GOAL_PRESETS, goal])).sort((a, b) => a - b);
  const done = todayXp >= goal;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="size-4 text-primary" aria-hidden />
          Kunlik maqsad
        </CardTitle>
        <CardDescription>
          {done ? 'Bugungi maqsad bajarildi!' : `Yana ${goal - todayXp} XP qoldi`}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-5">
        <GoalRing value={todayXp} goal={goal} size={140} />
        <form
          className="flex w-full items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (value !== goal) update.mutate(value);
          }}
        >
          <label className="flex-1 text-sm">
            <span className="mb-1.5 block font-medium">Maqsad (XP / kun)</span>
            <Select
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              options={options.map((n) => ({ value: n, label: `${n} XP` }))}
            />
          </label>
          <Button
            type="submit"
            variant="outline"
            loading={update.isPending}
            disabled={value === goal}
          >
            Saqlash
          </Button>
        </form>
        <p className="text-xs text-muted-foreground">
          Takrorlash +2 XP · to'g'ri javob +1 XP · test +5 XP
        </p>
      </CardContent>
    </Card>
  );
}

function CardsCard({ cards }: { cards: CardsSummary }) {
  const rows: { key: 'new' | 'learning' | 'mature'; bar: string; hint: string }[] = [
    { key: 'new', bar: 'bg-primary', hint: 'hali takrorlanmagan' },
    { key: 'learning', bar: 'bg-warning', hint: 'interval < 21 kun' },
    { key: 'mature', bar: 'bg-success', hint: 'interval ≥ 21 kun' },
  ];
  return (
    <Card>
      <CardHeader>
        <CardTitle>Kartalar</CardTitle>
        <CardDescription>Jami {cards.total} ta karta</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {cards.total > 0 && (
          <div className="flex h-3 overflow-hidden rounded-full bg-muted" aria-hidden>
            {rows.map((r) => (
              <div
                key={r.key}
                className={r.bar}
                style={{ width: `${percent(cards[r.key], cards.total)}%` }}
              />
            ))}
          </div>
        )}
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.key} className="flex items-center gap-2 text-sm">
              <span className={cn('size-2.5 rounded-full', r.bar)} aria-hidden />
              <span className="font-medium">{CARD_STATE_LABELS[r.key]}</span>
              <span className="text-xs text-muted-foreground">({r.hint})</span>
              <span className="ml-auto tabular-nums">{cards[r.key]}</span>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between gap-3 rounded-lg bg-warning-soft px-3 py-2 text-sm">
          <span className="inline-flex items-center gap-1.5 text-warning">
            <CalendarClock className="size-4" aria-hidden />
            Bugun takrorlash
          </span>
          <span className="font-semibold tabular-nums">{cards.dueToday}</span>
        </div>
        <Link
          to="/study"
          className={buttonVariants({
            variant: 'outline',
            className: 'w-full sm:w-auto sm:self-start',
          })}
        >
          <BrainCircuit />
          Takrorlashga o'tish
        </Link>
      </CardContent>
    </Card>
  );
}
