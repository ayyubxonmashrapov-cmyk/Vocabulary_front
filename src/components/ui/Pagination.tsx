import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PageMeta } from '@/api/types';
import { cn } from '@/lib/cn';
import { Button } from './Button';

export interface PaginationProps {
  meta: PageMeta | undefined;
  onPageChange: (page: number) => void;
  /** Berilsa — "sahifada N ta" tanlovi ko'rsatiladi */
  onLimitChange?: (limit: number) => void;
  limitOptions?: number[];
  className?: string;
}

function pageList(page: number, total: number): Array<number | '…'> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out: Array<number | '…'> = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(total - 1, page + 1);
  if (start > 2) out.push('…');
  for (let i = start; i <= end; i++) out.push(i);
  if (end < total - 1) out.push('…');
  out.push(total);
  return out;
}

/** Backend `meta` ({ total, page, limit, totalPages }) bilan ishlaydi. */
export function Pagination({
  meta,
  onPageChange,
  onLimitChange,
  limitOptions = [10, 20, 50, 100],
  className,
}: PaginationProps) {
  if (!meta || meta.total === 0) return null;
  const { page, limit, total, totalPages } = meta;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-between gap-3 text-sm text-muted-foreground sm:flex-row',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span>
          {from}–{to} / jami <span className="font-medium text-foreground">{total}</span>
        </span>
        {onLimitChange && (
          <select
            aria-label="Sahifadagi yozuvlar soni"
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="h-8 rounded-md border border-input bg-surface px-2 text-sm text-foreground"
          >
            {limitOptions.map((n) => (
              <option key={n} value={n}>
                {n} tadan
              </option>
            ))}
          </select>
        )}
      </div>
      {totalPages > 1 && (
        <nav aria-label="Sahifalash" className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Oldingi sahifa"
          >
            <ChevronLeft />
          </Button>
          {pageList(page, totalPages).map((p, i) =>
            p === '…' ? (
              <span key={`e${i}`} className="px-1.5">
                …
              </span>
            ) : (
              <Button
                key={p}
                variant={p === page ? 'outline' : 'ghost'}
                size="icon-sm"
                aria-current={p === page ? 'page' : undefined}
                onClick={() => onPageChange(p)}
                className={cn(
                  'hidden min-[420px]:inline-flex',
                  p === page && 'inline-flex font-semibold text-foreground',
                )}
              >
                {p}
              </Button>
            ),
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Keyingi sahifa"
          >
            <ChevronRight />
          </Button>
        </nav>
      )}
    </div>
  );
}
