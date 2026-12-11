import { CEFR_LEVELS, type CefrLevel } from '@/api/types';
import { cn } from '@/lib/cn';
import { CEFR_LABELS } from '../constants';

const chip =
  'inline-flex h-8 items-center rounded-full border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40';
const on = 'border-primary bg-primary text-primary-foreground';
const off =
  'border-border bg-surface text-muted-foreground hover:border-primary/50 hover:text-foreground';

/** CEFR filtri: bir nechtasini tanlash mumkin; "Barchasi" — filtrni olib tashlaydi. */
export function CefrChips({
  value,
  onChange,
  className,
}: {
  value: CefrLevel[];
  onChange: (next: CefrLevel[]) => void;
  className?: string;
}) {
  const toggle = (l: CefrLevel) =>
    onChange(value.includes(l) ? value.filter((v) => v !== l) : [...value, l]);
  return (
    <div
      role="group"
      aria-label="CEFR darajasi"
      className={cn('flex flex-wrap gap-1.5', className)}
    >
      <button
        type="button"
        aria-pressed={value.length === 0}
        onClick={() => onChange([])}
        className={cn(chip, value.length === 0 ? on : off)}
      >
        Barchasi
      </button>
      {CEFR_LEVELS.map((l) => {
        const pressed = value.includes(l);
        return (
          <button
            key={l}
            type="button"
            aria-pressed={pressed}
            title={CEFR_LABELS[l]}
            onClick={() => toggle(l)}
            className={cn(chip, 'font-mono uppercase', pressed ? on : off)}
          >
            {l}
          </button>
        );
      })}
    </div>
  );
}
