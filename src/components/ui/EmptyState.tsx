import { AlertCircle, Inbox, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { getErrorMessage } from '@/api/client';
import { cn } from '@/lib/cn';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  /** Masalan "Qo'shish" tugmasi */
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)}
    >
      <span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="size-6" />
      </span>
      <h3 className="text-base font-semibold">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** So'rov xatosi uchun holat (qayta urinish tugmasi bilan). */
export function ErrorState({
  error,
  onRetry,
  title = "Ma'lumotni yuklab bo'lmadi",
  className,
}: {
  error?: unknown;
  onRetry?: () => void;
  title?: ReactNode;
  className?: string;
}) {
  return (
    <EmptyState
      icon={AlertCircle}
      title={title}
      description={error ? getErrorMessage(error) : undefined}
      action={
        onRetry && (
          <Button variant="outline" onClick={onRetry}>
            Qayta urinish
          </Button>
        )
      }
      className={className}
    />
  );
}
