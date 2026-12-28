import { Flame } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/useAuth';
import { cn } from '@/lib/cn';
import { useStreak } from './api';

/**
 * SLOT (Agent S): headerdagi streak olovi (GET /study/streak). Header'da ThemeToggle dan oldin renderlanadi.
 * Hover/fokusda bugungi XP va kunlik maqsad ko'rsatiladi; bosilganda /progress ga o'tadi.
 */
export function StreakBadge() {
  const { isAuthenticated } = useAuth();
  const { data } = useStreak(isAuthenticated);
  if (!isAuthenticated || !data) return null;

  const { currentStreak, activeToday, todayXp, dailyGoalXp } = data;
  const goalReached = todayXp >= dailyGoalXp;
  const tip = `Bugun: ${todayXp}/${dailyGoalXp} XP${goalReached ? ' — maqsad bajarildi!' : ''}`;
  const label = `Streak: ${currentStreak} kun. ${tip}`;

  return (
    <Link
      to="/progress"
      aria-label={label}
      className={cn(
        'group relative inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-sm font-semibold tabular-nums transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        activeToday
          ? 'bg-warning-soft text-warning hover:bg-warning/20'
          : 'text-muted-foreground hover:bg-muted',
      )}
    >
      <Flame
        aria-hidden
        className={cn('size-[18px]', activeToday && 'fill-warning/30')}
        strokeWidth={2.2}
      />
      <span>{currentStreak}</span>
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute right-0 top-full z-50 mt-2 hidden w-max max-w-[220px] rounded-lg border border-border bg-surface px-3 py-2 text-left text-xs font-normal text-foreground shadow-overlay',
          'group-hover:block group-focus-visible:block',
        )}
      >
        <span className="block font-semibold">
          {currentStreak > 0 ? `${currentStreak} kunlik streak` : 'Streak hali boshlanmagan'}
        </span>
        <span className="mt-0.5 block text-muted-foreground">{tip}</span>
        <span className="mt-1.5 block h-1.5 w-40 overflow-hidden rounded-full bg-muted">
          <span
            className="block h-full rounded-full bg-warning"
            style={{ width: `${Math.min(100, (todayXp / Math.max(1, dailyGoalXp)) * 100)}%` }}
          />
        </span>
      </span>
    </Link>
  );
}
