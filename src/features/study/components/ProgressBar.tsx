import { cn } from '@/lib/cn';

/** Ingichka progress chizig'i (aria-progressbar) */
export function ProgressBar({
  value,
  max,
  label,
  className,
  barClassName,
}: {
  value: number;
  max: number;
  label: string;
  className?: string;
  barClassName?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-muted', className)}
    >
      <div
        className={cn(
          'h-full rounded-full bg-primary transition-[width] duration-300',
          barClassName,
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
