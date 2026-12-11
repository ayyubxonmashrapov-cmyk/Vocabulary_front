import { cn } from '@/lib/cn';

/** Kunlik XP maqsadi halqasi */
export function GoalRing({
  value,
  goal,
  size = 120,
  className,
}: {
  value: number;
  goal: number;
  size?: number;
  className?: string;
}) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, value / Math.max(1, goal));
  const done = value >= goal;
  return (
    <div
      className={cn('relative inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Bugun ${value} XP, maqsad ${goal} XP`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className={cn(
            'transition-[stroke-dashoffset] duration-500',
            done ? 'stroke-success' : 'stroke-primary',
          )}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-semibold tabular-nums leading-none">{value}</span>
        <span className="mt-1 text-xs text-muted-foreground">/ {goal} XP</span>
      </div>
    </div>
  );
}
