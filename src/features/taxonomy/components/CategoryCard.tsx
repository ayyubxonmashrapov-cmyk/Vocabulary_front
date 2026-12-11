import { ChevronRight, Plus } from 'lucide-react';
import { posPropertyCategoryHooks, propertyHooks } from '@/api/resources';
import type { Property, PropertyCategory } from '@/api/types';
import { RowActions } from '@/components/data';
import { Badge, Button, Card, ErrorState, Skeleton } from '@/components/ui';
import { Can } from '@/features/auth/guards';
import { useAuth } from '@/features/auth/useAuth';
import { cn } from '@/lib/cn';
import { useReorder } from '../hooks/useReorder';
import { FULL_LIST_LIMIT } from '../lib/utils';
import { ReorderButtons } from './ReorderButtons';

export interface CategoryCardProps {
  category: PropertyCategory;
  expanded: boolean;
  onToggle: () => void;
  /** Kategoriyalar ro'yxatidagi tartib (yuqoriga/pastga) */
  reorder: {
    index: number;
    count: number;
    disabled: boolean;
    busy: boolean;
    onMove: (direction: -1 | 1) => void;
  };
  onEdit?: () => void;
  onDelete?: () => void;
  onAddProperty: () => void;
  onEditProperty: (p: Property) => void;
  onDeleteProperty: (p: Property) => void;
}

/**
 * Xususiyat kategoriyasi kartasi: sarlavha, belgilar, bog'langan so'z turkumlari va
 * ochilganda — kategoriya xususiyatlari (qo'shish/tahrirlash/o'chirish, tartiblash).
 */
export function CategoryCard({
  category,
  expanded,
  onToggle,
  reorder,
  onEdit,
  onDelete,
  onAddProperty,
  onEditProperty,
  onDeleteProperty,
}: CategoryCardProps) {
  const propsQuery = { categoryId: category.id, limit: FULL_LIST_LIMIT };
  const properties = propertyHooks.useList(propsQuery);
  const links = posPropertyCategoryHooks.useList({
    propertyCategoryId: category.id,
    limit: FULL_LIST_LIMIT,
  });
  const propReorder = useReorder<Property>({
    update: (p) => propertyHooks.api.update(p.id, { position: p.position }),
    listKey: propertyHooks.keys.list(propsQuery),
    invalidateKey: propertyHooks.keys.all,
  });

  const { hasPermission } = useAuth();
  const canUpdateProp = hasPermission('properties:update');
  const canDeleteProp = hasPermission('properties:delete');

  const items = properties.data?.items ?? [];
  const total = properties.data?.meta.total;
  const canReorderProps = canUpdateProp && !!properties.data && items.length === total;
  const linkedPos = links.data?.items.map((l) => l.partOfSpeech) ?? [];
  const panelId = `category-${category.id}-properties`;

  return (
    <Card className={cn('transition-shadow', expanded && 'shadow-soft')}>
      <div className="flex items-start gap-1 p-3 sm:gap-2 sm:p-4">
        <ReorderButtons
          className="pt-0.5"
          label={category.title}
          index={reorder.index}
          count={reorder.count}
          disabled={reorder.disabled}
          busy={reorder.busy}
          onMove={reorder.onMove}
        />
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="flex min-w-0 flex-1 items-start gap-2 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronRight
            aria-hidden
            className={cn(
              'mt-1 size-4 shrink-0 text-muted-foreground transition-transform',
              expanded && 'rotate-90',
            )}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium">{category.title}</span>
              {category.isMutuallyExclusive ? (
                <Badge variant="primary" title="Bitta ma'noga shu kategoriyadan faqat bitta qiymat">
                  Yagona tanlov
                </Badge>
              ) : (
                <Badge title="Bitta ma'noga bir nechta qiymat biriktirish mumkin">
                  Ko'p tanlov
                </Badge>
              )}
              {total !== undefined ? (
                <Badge variant="outline">{total} ta xususiyat</Badge>
              ) : (
                <Skeleton className="h-5 w-20" />
              )}
            </div>
            {category.description && (
              <p className="line-clamp-2 text-sm text-muted-foreground">{category.description}</p>
            )}
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <span>So'z turkumlari:</span>
              {links.isLoading ? (
                <Skeleton className="h-4 w-24" />
              ) : linkedPos.length === 0 ? (
                <span className="italic">bog'lanmagan</span>
              ) : (
                linkedPos.map((p) => (
                  <Badge key={p.id} variant="outline" className="font-normal">
                    {p.title}
                  </Badge>
                ))
              )}
            </div>
          </div>
        </button>
        <RowActions onEdit={onEdit} onDelete={onDelete} />
      </div>

      {expanded && (
        <div id={panelId} className="border-t border-border bg-muted/30 px-3 py-3 sm:px-4">
          {properties.isLoading ? (
            <div className="flex flex-col gap-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : properties.error ? (
            <ErrorState
              className="py-6"
              error={properties.error}
              onRetry={() => void properties.refetch()}
            />
          ) : items.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              Bu kategoriyada hali xususiyatlar yo'q
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
              {items.map((p, i) => (
                <li key={p.id} className="flex items-center gap-2 px-2 py-2 sm:px-3">
                  <ReorderButtons
                    label={p.value}
                    index={i}
                    count={items.length}
                    disabled={!canReorderProps}
                    busy={propReorder.isPending}
                    onMove={(dir) => propReorder.move(items, i, dir)}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.value}</p>
                    {p.description && (
                      <p className="line-clamp-1 text-xs text-muted-foreground">{p.description}</p>
                    )}
                  </div>
                  <RowActions
                    onEdit={canUpdateProp ? () => onEditProperty(p) : undefined}
                    onDelete={canDeleteProp ? () => onDeleteProperty(p) : undefined}
                  />
                </li>
              ))}
            </ul>
          )}
          <Can perm="properties:create">
            <Button variant="outline" size="sm" className="mt-3" onClick={onAddProperty}>
              <Plus />
              Xususiyat qo'shish
            </Button>
          </Can>
        </div>
      )}
    </Card>
  );
}
