import { Link2, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, ErrorState, Skeleton, useConfirm } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { cn } from '@/lib/cn';
import { useRemoveWordRelation, useWordRelations } from './api';
import { LinkWordModal } from './components/LinkWordModal';
import { groupLabel, isSymmetricType, RELATION_DOT_CLASS } from './constants';
import type { RelationGroup, RelationItem } from './types';

/**
 * SLOT (Agent R): so'z sahifasida ma'nolar kartasidan keyin.
 * Sinonim/antonim/bog'liq/ibora/frazali fe'l chiplari (har biri /words/:id ga havola),
 * `word-relations:create` uchun "Bog'lash" modali, `word-relations:delete` uchun × tugmasi.
 * Aloqa yo'q va foydalanuvchi qo'sha olmasa — hech narsa ko'rsatmaydi.
 */
export function WordRelationsSection({
  wordId,
  dictionaryId,
}: {
  wordId: number;
  dictionaryId?: number;
}) {
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('word-relations:create');
  const canDelete = hasPermission('word-relations:delete');
  const [open, setOpen] = useState(false);
  const confirm = useConfirm();
  const remove = useRemoveWordRelation();

  const q = useWordRelations(wordId);
  const groups = q.data?.groups ?? [];
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  // Oddiy foydalanuvchi uchun bo'sh yoki hali yuklanmagan bo'lim ko'rsatilmaydi
  if (!canCreate && (q.isLoading || (q.isSuccess && total === 0))) return null;

  const handleRemove = async (item: RelationItem) => {
    const paired = item.direction === 'out' && isSymmetricType(item.type);
    const ok = await confirm({
      title: `"${item.word.value}" bilan aloqa o'chirilsinmi?`,
      description: paired
        ? "Teskari aloqa ham (ikkinchi so'z sahifasidagi) o'chiriladi."
        : undefined,
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (ok) remove.mutate(item.id);
  };

  return (
    <Card className="p-5 sm:p-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          So&apos;z aloqalari
          {total > 0 && (
            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs normal-case tracking-normal">
              {total}
            </span>
          )}
        </h2>
        {canCreate && (
          <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
            <Link2 />
            Bog&apos;lash
          </Button>
        )}
      </div>

      {q.isLoading ? (
        <div className="flex flex-col gap-4" aria-busy="true" aria-label="Yuklanmoqda…">
          {[0, 1].map((i) => (
            <div key={i} className="flex flex-col gap-2">
              <Skeleton className="h-4 w-28" />
              <div className="flex flex-wrap gap-2">
                <Skeleton className="h-8 w-24 rounded-full" />
                <Skeleton className="h-8 w-32 rounded-full" />
                <Skeleton className="h-8 w-20 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : q.isError ? (
        <ErrorState error={q.error} onRetry={() => void q.refetch()} className="py-8" />
      ) : total === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
          Hali aloqalar yo&apos;q. Sinonim, antonim, ibora yoki frazali fe&apos;llarni
          bog&apos;lang.
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          {groups.map((g) => (
            <RelationGroupRow
              key={`${g.type}:${g.direction}`}
              group={g}
              canDelete={canDelete}
              removingId={remove.isPending ? remove.variables : undefined}
              onRemove={(item) => void handleRemove(item)}
            />
          ))}
        </div>
      )}

      {canCreate && (
        <LinkWordModal
          open={open}
          onClose={() => setOpen(false)}
          wordId={wordId}
          dictionaryId={dictionaryId}
          existing={groups}
        />
      )}
    </Card>
  );
}

function RelationGroupRow({
  group,
  canDelete,
  removingId,
  onRemove,
}: {
  group: RelationGroup;
  canDelete: boolean;
  removingId?: number;
  onRemove: (item: RelationItem) => void;
}) {
  return (
    <section aria-label={groupLabel(group.type, group.direction)}>
      <h3 className="mb-2 flex items-center gap-2 text-sm font-medium">
        <span
          aria-hidden
          className={cn('size-2 shrink-0 rounded-full', RELATION_DOT_CLASS[group.type])}
        />
        {groupLabel(group.type, group.direction)}
        <span className="text-xs font-normal text-muted-foreground">{group.items.length}</span>
      </h3>
      <ul className="flex flex-wrap gap-2">
        {group.items.map((item) => (
          <li
            key={item.id}
            title={item.note ?? undefined}
            className={cn(
              'inline-flex min-w-0 max-w-full items-center rounded-full border border-border bg-surface shadow-soft transition-colors hover:border-primary/40',
              removingId === item.id && 'opacity-50',
            )}
          >
            <Link
              to={`/words/${item.word.id}`}
              className={cn(
                'flex min-w-0 items-baseline gap-2 rounded-full py-1.5 pl-3.5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
                canDelete ? 'pr-1.5' : 'pr-3.5',
              )}
            >
              <span className="headword truncate text-base leading-tight">{item.word.value}</span>
              {item.word.firstMeaning && (
                <span className="hidden max-w-[11rem] truncate text-xs text-muted-foreground sm:inline">
                  {item.word.firstMeaning.shortValue ?? item.word.firstMeaning.value}
                </span>
              )}
            </Link>
            {canDelete && (
              <button
                type="button"
                onClick={() => onRemove(item)}
                disabled={removingId === item.id}
                aria-label={`"${item.word.value}" aloqasini o'chirish`}
                className="mr-1 flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive-soft hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed"
              >
                <X className="size-3.5" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
