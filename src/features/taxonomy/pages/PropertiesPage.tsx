import { FolderTree, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { propertyCategoryHooks, propertyHooks } from '@/api/resources';
import type { Paginated, Property, PropertyCategory } from '@/api/types';
import { ResourceTable, RowActions, type Column } from '@/components/data';
import {
  Badge,
  Button,
  buttonVariants,
  Card,
  EmptyState,
  PageHeader,
  SearchInput,
  Select,
  useConfirm,
} from '@/components/ui';
import { Can } from '@/features/auth/guards';
import { useAuth } from '@/features/auth/useAuth';
import { useListParams } from '@/lib/useListParams';
import { LanguageScopeFallback, LanguageSwitcher } from '../components/LanguageSwitcher';
import { PropertyFormModal } from '../components/PropertyFormModal';
import { useLanguageScope } from '../hooks/useLanguageScope';
import { FULL_LIST_LIMIT } from '../lib/utils';

type Row = Property & { category: PropertyCategory };

interface ModalState {
  open: boolean;
  editing: Property | null;
}

/**
 * Xususiyatlarning tekis jadvali (kategoriya bo'yicha filtr bilan).
 * Bitta sahifalangan so'rov: `GET /properties?languageId=&categoryId=&search=&page=&limit=`.
 * Kategoriya nomi joriy tilning kategoriyalar ro'yxatidan `categoryId` bo'yicha olinadi.
 */
export default function PropertiesPage() {
  const scope = useLanguageScope();
  const { params, setPage, setLimit, setSearch, getFilter, setFilter } = useListParams({
    limit: 20,
  });
  const languageId = scope.languageId;

  const categories = propertyCategoryHooks.useList(
    { languageId: languageId ?? undefined, limit: FULL_LIST_LIMIT },
    { enabled: languageId !== null },
  );
  const allCategories = useMemo(() => categories.data?.items ?? [], [categories.data]);
  const categoryId = Number(getFilter('categoryId')) || null;
  const activeCategory = allCategories.find((c) => c.id === categoryId) ?? null;
  const categoryById = useMemo(() => new Map(allCategories.map((c) => [c.id, c])), [allCategories]);

  // Kategoriyalar yuklangach yuboriladi: URL'dagi categoryId shu tilga tegishli ekani aniq bo'lsin
  const list = propertyHooks.useList(
    {
      languageId: languageId ?? undefined,
      categoryId: activeCategory?.id,
      search: params.search,
      page: params.page,
      limit: params.limit,
    },
    { enabled: languageId !== null && !!categories.data },
  );

  const remove = propertyHooks.useRemove();
  const confirm = useConfirm();
  const { hasPermission } = useAuth();
  const canUpdate = hasPermission('properties:update');
  const canDelete = hasPermission('properties:delete');
  const [modal, setModal] = useState<ModalState>({ open: false, editing: null });

  const isLoading = categories.isLoading || list.isLoading;
  const isFetching = categories.isFetching || list.isFetching;
  const error = categories.error ?? list.error;
  // Til almashganda (placeholder) eski tilning xususiyatlari kategoriyasiz qolishi mumkin — ular tashlab ketiladi
  const pageData: Paginated<Row> | undefined = list.data && {
    ...list.data,
    items: list.data.items.flatMap((p) => {
      const category = categoryById.get(p.categoryId);
      return category ? [{ ...p, category }] : [];
    }),
  };

  const handleDelete = async (p: Property) => {
    const ok = await confirm({
      title: `"${p.value}" xususiyati o'chirilsinmi?`,
      description: "Ma'nolarda ishlatilgan xususiyatni o'chirib bo'lmaydi.",
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (ok) remove.mutate(p.id);
  };

  const columns: Column<Row>[] = [
    {
      key: 'value',
      header: 'Qiymat',
      cell: (r) => (
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="font-medium">{r.value}</span>
          <span className="text-xs text-muted-foreground sm:hidden">{r.category.title}</span>
          {r.description && (
            <span className="line-clamp-1 text-xs text-muted-foreground md:hidden">
              {r.description}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Kategoriya',
      className: 'hidden sm:table-cell',
      cell: (r) => (
        <button
          type="button"
          onClick={() => setFilter('categoryId', r.category.id)}
          className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="Shu kategoriya bo'yicha filtrlash"
        >
          <Badge variant={r.category.isMutuallyExclusive ? 'primary' : 'default'}>
            {r.category.title}
          </Badge>
        </button>
      ),
    },
    {
      key: 'description',
      header: 'Izoh',
      className: 'hidden md:table-cell',
      cell: (r) =>
        r.description ? (
          <span className="line-clamp-2 max-w-md text-sm text-muted-foreground">
            {r.description}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      key: 'position',
      header: 'Tartib',
      className: 'hidden w-20 text-center lg:table-cell',
      cell: (r) => <span className="tabular-nums text-muted-foreground">{r.position}</span>,
    },
  ];

  const categoriesHref = languageId
    ? `/admin/property-categories?languageId=${languageId}`
    : '/admin/property-categories';
  const noCategories = !!categories.data && allCategories.length === 0;

  return (
    <>
      <PageHeader
        title="Xususiyatlar"
        description="Tanlangan tildagi barcha xususiyatlar bitta jadvalda. Tartibni kategoriyalar sahifasida o'zgartiring"
        actions={
          <Can perm="properties:create">
            <Button
              onClick={() => setModal({ open: true, editing: null })}
              disabled={!languageId || allCategories.length === 0}
            >
              <Plus />
              Xususiyat qo'shish
            </Button>
          </Can>
        }
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <LanguageSwitcher scope={scope} />
        {scope.language && !noCategories && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:flex-1">
            <div className="w-full sm:w-56">
              <Select
                aria-label="Kategoriya bo'yicha filtr"
                value={activeCategory?.id ?? ''}
                onChange={(e) => setFilter('categoryId', e.target.value || null)}
                disabled={!categories.data}
                placeholder="Barcha kategoriyalar"
                options={allCategories.map((c) => ({ value: c.id, label: c.title }))}
              />
            </div>
            <SearchInput
              value={params.search}
              onChange={setSearch}
              placeholder="Qiymat bo'yicha qidirish…"
              className="sm:max-w-xs"
            />
          </div>
        )}
      </div>

      {!scope.language ? (
        <LanguageScopeFallback scope={scope} />
      ) : noCategories ? (
        <Card>
          <EmptyState
            icon={FolderTree}
            title="Bu tilda xususiyat kategoriyalari yo'q"
            description="Xususiyatlar kategoriyalar ichida saqlanadi. Avval kategoriya qo'shing."
            action={
              <Link to={categoriesHref} className={buttonVariants({ variant: 'outline' })}>
                Kategoriyalarga o'tish
              </Link>
            }
          />
        </Card>
      ) : (
        <>
          <ResourceTable
            columns={columns}
            data={pageData}
            isLoading={isLoading}
            isFetching={isFetching}
            error={error}
            onRetry={() => {
              void categories.refetch();
              void list.refetch();
            }}
            rowKey={(r) => r.id}
            onPageChange={setPage}
            onLimitChange={setLimit}
            empty={{
              title: params.search ? 'Hech narsa topilmadi' : "Hozircha xususiyatlar yo'q",
              description: params.search
                ? "Boshqa so'z bilan qidirib ko'ring"
                : activeCategory
                  ? `"${activeCategory.title}" kategoriyasiga birinchi xususiyatni qo'shing`
                  : "Birinchi xususiyatni qo'shing",
            }}
            actions={
              canUpdate || canDelete
                ? (r) => (
                    <RowActions
                      onEdit={canUpdate ? () => setModal({ open: true, editing: r }) : undefined}
                      onDelete={canDelete ? () => void handleDelete(r) : undefined}
                    />
                  )
                : undefined
            }
          />
        </>
      )}

      <PropertyFormModal
        open={modal.open}
        onClose={() => setModal((s) => ({ ...s, open: false }))}
        editing={modal.editing}
        categories={allCategories}
        defaultCategoryId={activeCategory?.id ?? null}
      />
    </>
  );
}
