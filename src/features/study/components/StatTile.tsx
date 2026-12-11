import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card } from '@/components/ui';
import { cn } from '@/lib/cn';

/** Kichik statistika plitkasi (ikonka, qiymat, izoh) */
export function StatTile({
  icon: Icon,
  label,
  value,
  hint,
  tone = 'primary',
  className,
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: 'primary' | 'warning' | 'success' | 'muted';
  className?: string;
}) {
  const tones = {
    primary: 'bg-primary-soft text-primary',
    warning: 'bg-warning-soft text-warning',
    success: 'bg-success-soft text-success',
    muted: 'bg-muted text-muted-foreground',
  };
  return (
    <Card className={cn('flex items-start gap-3 p-4', className)}>
      <span
        className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', tones[tone])}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="mt-0.5 text-2xl font-semibold tabular-nums leading-tight">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      </div>
    </Card>
  );
}
