import { ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';

export interface ReorderButtonsProps {
  /** Ro'yxatdagi tartib raqami (1 dan) */
  index: number;
  count: number;
  onMove: (direction: -1 | 1) => void;
  /** Ko'chirish mumkin emas (ruxsat yo'q, qidiruv faol) — faqat raqam ko'rinadi */
  disabled?: boolean;
  busy?: boolean;
  /** Ekran o'quvchilar uchun element nomi */
  label: string;
  className?: string;
}

/** Tartib raqami + yuqoriga/pastga tugmalari. */
export function ReorderButtons({
  index,
  count,
  onMove,
  disabled,
  busy,
  label,
  className,
}: ReorderButtonsProps) {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      <span className="w-6 text-center text-sm tabular-nums text-muted-foreground">
        {index + 1}
      </span>
      {!disabled && (
        <div className="flex flex-col">
          <Button
            variant="ghost"
            size="icon-sm"
            className="h-5 w-7 rounded-sm"
            disabled={busy || index === 0}
            onClick={(e) => {
              e.stopPropagation();
              onMove(-1);
            }}
            aria-label={`"${label}" ni yuqoriga ko'chirish`}
            title="Yuqoriga"
          >
            <ChevronUp />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            className="h-5 w-7 rounded-sm"
            disabled={busy || index === count - 1}
            onClick={(e) => {
              e.stopPropagation();
              onMove(1);
            }}
            aria-label={`"${label}" ni pastga ko'chirish`}
            title="Pastga"
          >
            <ChevronDown />
          </Button>
        </div>
      )}
    </div>
  );
}
