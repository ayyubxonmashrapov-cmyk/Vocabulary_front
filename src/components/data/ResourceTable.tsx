import { Pencil, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Paginated } from '@/api/types';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Pagination,
  Skeleton,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from '@/components/ui';
import { cn } from '@/lib/cn';

export interface Column<T> {
  /** Ustun kaliti (React key) */
  key: string;
  header: ReactNode;
  /** Katak tarkibi */
  cell: (row: T) => ReactNode;
  /** <th>/<td> uchun qo'shimcha klass (masalan `w-24 text-right`, `hidden md:table-cell`) */
  className?: string;
}

export interface ResourceTableProps<T> {
  columns: Column<T>[];
  /** `useList()` dan kelgan `data` */
  data: Paginated<T> | undefined;
  isLoading?: boolean;
  /** Fon rejimida yangilanayotganda jadval biroz xiralashadi */
  isFetching?: boolean;
  error?: unknown;
  onRetry?: () => void;
  rowKey: (row: T) => string | number;
  /** Har qator oxiridagi amallar (masalan <RowActions/>) */
  actions?: (row: T) => ReactNode;
  onRowClick?: (row: T) => void;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  /** Ro'yxat bo'sh bo'lganda */
  empty?: { title: ReactNode; description?: ReactNode; action?: ReactNode };
  /** Jadval tepasidagi panel (qidiruv, filtrlar) */
  toolbar?: ReactNode;
  className?: string;
}

/**
 * Sahifalangan ro'yxat jadvali: skeleton, xato, bo'sh holat va pagination bilan.
 * Namuna: src/features/taxonomy/pages/LanguagesPage.tsx
 */
export function ResourceTable<T>({
  columns,
  data,
  isLoading,
  isFetching,
  error,
  onRetry,
  rowKey,
  actions,
  onRowClick,
  onPageChange,
  onLimitChange,
  empty = { title: "Hozircha ma'lumot yo'q" },
  toolbar,
  className,
}: ResourceTableProps<T>) {
  const items = data?.items ?? [];
  const colCount = columns.length + (actions ? 1 : 0);

  let body: ReactNode;
  if (isLoading && !data) {
    body = Array.from({ length: 5 }, (_, i) => (
      <TR key={i} className="hover:bg-transparent">
        {Array.from({ length: colCount }, (_, j) => (
          <TD key={j} className={columns[j]?.className}>
            <Skeleton className="h-4 w-full max-w-[12rem]" />
          </TD>
        ))}
      </TR>
    ));
  } else if (error && !data) {
    body = (
      <tr>
        <td colSpan={colCount}>
          <ErrorState error={error} onRetry={onRetry} />
        </td>
      </tr>
    );
  } else if (items.length === 0) {
    body = (
      <tr>
        <td colSpan={colCount}>
          <EmptyState title={empty.title} description={empty.description} action={empty.action} />
        </td>
      </tr>
    );
  } else {
    body = items.map((row) => (
      <TR
        key={rowKey(row)}
        onClick={onRowClick ? () => onRowClick(row) : undefined}
        className={cn(onRowClick && 'cursor-pointer')}
      >
        {columns.map((c) => (
          <TD key={c.key} className={c.className}>
            {c.cell(row)}
          </TD>
        ))}
        {actions && (
          <TD className="w-px whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
            {actions(row)}
          </TD>
        )}
      </TR>
    ));
  }

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {toolbar && <div className="flex flex-col gap-3 sm:flex-row sm:items-center">{toolbar}</div>}
      <Card
        className={cn('overflow-hidden transition-opacity', isFetching && data && 'opacity-70')}
      >
        <Table>
          <THead>
            <tr>
              {columns.map((c) => (
                <TH key={c.key} className={c.className}>
                  {c.header}
                </TH>
              ))}
              {actions && (
                <TH className="w-px text-right">
                  <span className="sr-only">Amallar</span>
                </TH>
              )}
            </tr>
          </THead>
          <TBody>{body}</TBody>
        </Table>
      </Card>
      <Pagination meta={data?.meta} onPageChange={onPageChange} onLimitChange={onLimitChange} />
    </div>
  );
}

/**
 * Standart "Tahrirlash / O'chirish" tugmalari. Handler berilmasa tugma chiqmaydi
 * (ruxsatga qarab `canEdit ? fn : undefined` bering).
 */
export function RowActions({
  onEdit,
  onDelete,
  children,
}: {
  onEdit?: () => void;
  onDelete?: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-end gap-1">
      {children}
      {onEdit && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onEdit}
          aria-label="Tahrirlash"
          title="Tahrirlash"
        >
          <Pencil />
        </Button>
      )}
      {onDelete && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onDelete}
          aria-label="O'chirish"
          title="O'chirish"
          className="text-destructive hover:bg-destructive-soft hover:text-destructive"
        >
          <Trash2 />
        </Button>
      )}
    </div>
  );
}
