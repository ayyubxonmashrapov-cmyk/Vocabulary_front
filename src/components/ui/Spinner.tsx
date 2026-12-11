import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export function Spinner({
  className,
  label = 'Yuklanmoqda…',
}: {
  className?: string;
  label?: string;
}) {
  return (
    <Loader2 role="status" aria-label={label} className={cn('size-4 animate-spin', className)} />
  );
}

/** Butun sahifa/blok markazidagi yuklanish ko'rsatkichi. */
export function PageLoader({ className, label }: { className?: string; label?: string }) {
  return (
    <div className={cn('flex min-h-[40vh] w-full items-center justify-center', className)}>
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Spinner className="size-6 text-primary" />
        {label && <p className="text-sm">{label}</p>}
      </div>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-md bg-muted', className)} />;
}
