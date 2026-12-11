import { Link2, Pencil, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { posPropertyCategoryHooks, propertyCategoryHooks } from '@/api/resources';
import type { PartOfSpeech } from '@/api/types';
import {
  Badge,
  Button,
  buttonVariants,
  Drawer,
  ErrorState,
  Select,
  Skeleton,
  useConfirm,
} from '@/components/ui';
import { Can } from '@/features/auth/guards';
import { useAuth } from '@/features/auth/useAuth';
import { FULL_LIST_LIMIT } from '../lib/utils';

export interface PosDetailsDrawerProps {
  pos: PartOfSpeech;
  onClose: () => void;
  onEdit?: () => void;
}

/**
 * So'z turkumi tafsilotlari: unga bog'langan xususiyat kategoriyalari
 * (pos-property-categories) — qo'shish va olib tashlash bilan.
 */
export function PosDetailsDrawer({ pos, onClose, onEdit }: PosDetailsDrawerProps) {
  const links = posPropertyCategoryHooks.useList({
    partOfSpeechId: pos.id,
    limit: FULL_LIST_LIMIT,
  });
  const categories = propertyCategoryHooks.useList({
    languageId: pos.languageId,
    limit: FULL_LIST_LIMIT,
  });
  const create = posPropertyCategoryHooks.useCreate({ successMessage: "Kategoriya bog'landi" });
  const remove = posPropertyCategoryHooks.useRemove({
    successMessage: "Bog'lanish olib tashlandi",
  });
  const confirm = useConfirm();
  const { hasPermission } = useAuth();
  const canUnlink = hasPermission('pos-property-categories:delete');

  const [selected, setSelected] = useState('');

  const linked = links.data?.items ?? [];
  const linkedIds = new Set(linked.map((l) => l.propertyCategoryId));
  const available = (categories.data?.items ?? []).filter((c) => !linkedIds.has(c.id));

  const handleLink = () => {
    if (!selected) return;
    create.mutate(
      { partOfSpeechId: pos.id, propertyCategoryId: Number(selected) },
      { onSuccess: () => setSelected('') },
    );
  };

  const handleUnlink = async (categoryId: number, title: string) => {
    const ok = await confirm({
      title: `"${title}" bog'lanishi olib tashlansinmi?`,
      description:
        "Kategoriyaning o'zi va uning xususiyatlari o'chmaydi, faqat bu so'z turkumidan ajratiladi.",
      confirmText: 'Olib tashlash',
      variant: 'destructive',
    });
    if (ok) remove.mutate(`${pos.id}/${categoryId}`);
  };

  const categoriesHref = `/admin/property-categories?languageId=${pos.languageId}`;

  return (
    <Drawer
      open
      onClose={onClose}
      title="So'z turkumi"
      className="w-[30rem]"
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          {onEdit && (
            <Button variant="outline" onClick={onEdit}>
              <Pencil />
              Tahrirlash
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            Yopish
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-6 p-4 sm:p-5">
        <section className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="headword text-2xl leading-tight">{pos.title}</h3>
            {pos.shortTitle && (
              <Badge variant="outline" className="font-mono">
                {pos.shortTitle}
              </Badge>
            )}
          </div>
          {pos.description ? (
            <p className="whitespace-pre-line text-sm text-muted-foreground">{pos.description}</p>
          ) : (
            <p className="text-sm italic text-muted-foreground">Izoh yo'q</p>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <div>
            <h4 className="text-sm font-semibold">Xususiyat kategoriyalari</h4>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Shu turkumdagi so'z ma'nolariga qaysi xususiyatlar biriktirilishi mumkinligini
              belgilaydi.
            </p>
          </div>

          {links.isLoading ? (
            <div className="flex flex-col gap-2">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          ) : links.error ? (
            <ErrorState className="py-6" error={links.error} onRetry={() => void links.refetch()} />
          ) : linked.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
              Hali hech qanday kategoriya bog'lanmagan
            </div>
          ) : (
            <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
              {linked.map(({ propertyCategory: c }) => (
                <li key={c.id} className="flex items-center gap-3 px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{c.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.isMutuallyExclusive
                        ? 'Bitta qiymat tanlanadi'
                        : 'Bir nechta qiymat mumkin'}
                    </p>
                  </div>
                  {canUnlink && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                      onClick={() => void handleUnlink(c.id, c.title)}
                      disabled={remove.isPending}
                      aria-label={`"${c.title}" bog'lanishini olib tashlash`}
                      title="Olib tashlash"
                    >
                      <X />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}

          <Can perm="pos-property-categories:create">
            <div className="flex flex-col gap-2 rounded-lg bg-muted/50 p-3">
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Link2 className="size-3.5" aria-hidden />
                Kategoriya bog'lash
              </span>
              {categories.isLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : categories.data && categories.data.items.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Bu tilda xususiyat kategoriyalari yo'q.{' '}
                  <Link to={categoriesHref} className="font-medium text-primary hover:underline">
                    Kategoriya qo'shish
                  </Link>
                </p>
              ) : available.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Bu tildagi barcha kategoriyalar bog'langan.
                </p>
              ) : (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Select
                    aria-label="Bog'lanadigan kategoriya"
                    value={selected}
                    onChange={(e) => setSelected(e.target.value)}
                    placeholder="Kategoriyani tanlang"
                    options={available.map((c) => ({ value: c.id, label: c.title }))}
                  />
                  <Button
                    onClick={handleLink}
                    disabled={!selected}
                    loading={create.isPending}
                    className="shrink-0"
                  >
                    <Plus />
                    Bog'lash
                  </Button>
                </div>
              )}
            </div>
          </Can>

          <Link
            to={categoriesHref}
            className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'w-fit' })}
          >
            Barcha xususiyat kategoriyalari →
          </Link>
        </section>
      </div>
    </Drawer>
  );
}
