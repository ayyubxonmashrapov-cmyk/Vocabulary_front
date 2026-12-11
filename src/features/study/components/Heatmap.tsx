import { useMemo, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { HeatmapDay } from '../types';
import {
  formatDay,
  heatLevel,
  lastDays,
  UZ_MONTHS_SHORT,
  UZ_WEEKDAYS_SHORT,
  weekdayMon0,
} from '../utils';

const LEVEL_CLASSES = [
  'bg-muted',
  'bg-primary/25',
  'bg-primary/50',
  'bg-primary/75',
  'bg-primary',
] as const;

/**
 * GitHub uslubidagi faollik xaritasi: ustunlar — haftalar (Dushanbadan boshlanadi), qatorlar — hafta kunlari.
 * `today` — server (Toshkent) bo'yicha bugungi kun.
 */
export function Heatmap({
  days,
  today,
  goal,
  span = 90,
}: {
  days: HeatmapDay[];
  today: string;
  goal: number;
  span?: number;
}) {
  const { weeks, monthLabels, activeDays, totalXp } = useMemo(() => {
    const byDate = new Map(days.map((d) => [d.date, d]));
    const list = lastDays(today, span);
    const lead = weekdayMon0(list[0]);
    const cells: (string | null)[] = [...Array<null>(lead).fill(null), ...list];
    const weeks: (string | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    let prevMonth = -1;
    const monthLabels = weeks.map((w) => {
      const first = w.find((d): d is string => d !== null);
      if (!first) return '';
      const m = Number(first.slice(5, 7)) - 1;
      if (m === prevMonth) return '';
      prevMonth = m;
      return UZ_MONTHS_SHORT[m];
    });
    const inRange = list.map((d) => byDate.get(d)).filter((d): d is HeatmapDay => !!d);
    return {
      weeks,
      monthLabels,
      activeDays: inRange.filter((d) => d.xp > 0 || d.reviews > 0 || d.quizzes > 0).length,
      totalXp: inRange.reduce((s, d) => s + d.xp, 0),
    };
  }, [days, today, span]);

  const byDate = useMemo(() => new Map(days.map((d) => [d.date, d])), [days]);

  return (
    <div>
      <div className="overflow-x-auto pb-1">
        <div
          className="inline-grid gap-[3px]"
          style={{ gridTemplateColumns: `auto repeat(${weeks.length}, minmax(0, 1fr))` }}
          role="img"
          aria-label={`So'nggi ${span} kun faolligi: ${activeDays} faol kun, jami ${totalXp} XP`}
        >
          {/* Oy nomlari */}
          <span aria-hidden />
          {monthLabels.map((m, i) => (
            <span
              key={`m${i}`}
              aria-hidden
              className="h-4 whitespace-nowrap text-[10px] leading-4 text-muted-foreground"
            >
              {m}
            </span>
          ))}
          {/* 7 qator × hafta ustunlari */}
          {UZ_WEEKDAYS_SHORT.map((wd, row) => (
            <Row key={wd} label={row % 2 === 0 ? wd : ''}>
              {weeks.map((w, col) => {
                const day = w[row] ?? null;
                if (!day) return <span key={col} className="size-3.5 sm:size-4" aria-hidden />;
                const d = byDate.get(day);
                const xp = d?.xp ?? 0;
                const level = heatLevel(xp, goal);
                const title = d
                  ? `${formatDay(day)}: ${xp} XP · ${d.reviews} takrorlash · ${d.quizzes} test`
                  : `${formatDay(day)}: faollik yo'q`;
                return (
                  <span
                    key={col}
                    title={title}
                    aria-hidden
                    className={cn(
                      'size-3.5 rounded-[3px] sm:size-4',
                      LEVEL_CLASSES[level],
                      day === today &&
                        'ring-1 ring-foreground/40 ring-offset-1 ring-offset-surface',
                    )}
                  />
                );
              })}
            </Row>
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {activeDays} faol kun · {totalXp} XP
        </span>
        <span className="flex items-center gap-1" aria-hidden>
          Kam
          {LEVEL_CLASSES.map((c) => (
            <span key={c} className={cn('size-3 rounded-[3px]', c)} />
          ))}
          Ko'p
        </span>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <span
        aria-hidden
        className="pr-1 text-[10px] leading-[14px] text-muted-foreground sm:leading-4"
      >
        {label}
      </span>
      {children}
    </>
  );
}
