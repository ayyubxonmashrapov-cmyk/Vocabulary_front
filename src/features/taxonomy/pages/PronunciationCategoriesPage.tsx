import { Plus } from 'lucide-react';
import { pronunciationCategoryHooks } from '@/api/resources';
import type { PronunciationCategory } from '@/api/types';
import {
  ResourceFormModal,
  ResourceTable,
  RowActions,
  useCrudModal,
  type Column,
} from '@/components/data';
import {
  Button,
  FormField,
  Input,
  PageHeader,
  SearchInput,
  Select,
  Textarea,
  useConfirm,
} from '@/components/ui';
import { Can } from '@/features/auth/guards';
import { useAuth } from '@/features/auth/useAuth';
import { useListParams } from '@/lib/useListParams';
import { LanguageScopeFallback, LanguageSwitcher } from '../components/LanguageSwitcher';
import { ReorderButtons } from '../components/ReorderButtons';
import { useLanguageScope } from '../hooks/useLanguageScope';
import { useReorder } from '../hooks/useReorder';
import { asPage, FULL_LIST_LIMIT, matches, nextPosition, toId } from '../lib/utils';
import { pronunciationCategorySchema, type PronunciationCategoryFormValues } from '../schemas';

export default function PronunciationCategoriesPage() {
  const scope = useLanguageScope();
  const { params, setSearch } = useListParams();
  const languageId = scope.languageId;

  const query = { languageId: languageId ?? undefined, limit: FULL_LIST_LIMIT };
  const list = pronunciationCategoryHooks.useList(query, { enabled: languageId !== null });
  const create = pronunciationCategoryHooks.useCreate({ silentError: true });
  const update = pronunciationCategoryHooks.useUpdate({ silentError: true });
  const remove = pronunciationCategoryHooks.useRemove();
  const reorder = useReorder<PronunciationCategory>({
    update: (c) => pronunciationCategoryHooks.api.update(c.id, { position: c.position }),
    listKey: pronunciationCategoryHooks.keys.list(query),
    invalidateKey: pronunciationCategoryHooks.keys.all,
  });

  const modal = useCrudModal<PronunciationCategory>();
  const confirm = useConfirm();
  const { hasPermission } = useAuth();
  const canUpdate = hasPermission('pronunciation-categories:update');
  const canDelete = hasPermission('pronunciation-categories:delete');

  const items = list.data?.items ?? [];
  const filtered = items.filter((c) => matches(params.search, c.title, c.description));
  const isComplete = !!list.data && items.length === list.data.meta.total;
  const canReorder = canUpdate && !params.search && isComplete && !list.isPlaceholderData;

  const handleDelete = async (cat: PronunciationCategory) => {
    const ok = await confirm({
      title: `"${cat.title}" talaffuz kategoriyasi o'chirilsinmi?`,
      description:
        "Agar bu kategoriyada talaffuzlar bo'lsa, o'chirib bo'lmaydi. Amalni qaytarib bo'lmaydi.",
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (ok) remove.mutate(cat.id);
  };

  const columns: Column<PronunciationCategory>[] = [
    {
      key: 'position',
      header: '№',
      className: 'w-16',
      cell: (c) => (
        <ReorderButtons
          index={items.indexOf(c)}
          count={items.length}
          label={c.title}
          disabled={!canReorder}
          busy={reorder.isPending}
          onMove={(dir) => reorder.move(items, items.indexOf(c), dir)}
        />
      ),
    },
    {
      key: 'title',
      header: 'Nomi',
      cell: (c) => (
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="font-medium">{c.title}</span>
          {c.description && (
            <span className="line-clamp-1 text-xs text-muted-foreground md:hidden">
              {c.description}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Izoh',
      className: 'hidden md:table-cell',
      cell: (c) =>
        c.description ? (
          <span className="line-clamp-2 max-w-md text-sm text-muted-foreground">
            {c.description}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
  ];

  const editing = modal.editing;
  const defaults: PronunciationCategoryFormValues = editing
    ? {
        languageId: editing.languageId,
        title: editing.title,
        description: editing.description ?? '',
      }
    : { languageId: languageId ?? 0, title: '', description: '' };

  return (
    <>
      <PageHeader
        title="Talaffuz kategoriyalari"
        description="Talaffuz turlari, masalan: British, American, adabiy, shevaga xos"
        actions={
          <Can perm="pronunciation-categories:create">
            <Button onClick={modal.openCreate} disabled={!languageId}>
              <Plus />
              Kategoriya qo'shish
            </Button>
          </Can>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <LanguageSwitcher scope={scope} />
        {scope.language && (
          <SearchInput
            value={params.search}
            onChange={setSearch}
            placeholder="Nomi bo'yicha qidirish…"
            className="sm:max-w-xs"
          />
        )}
      </div>

      {!scope.language ? (
        <LanguageScopeFallback scope={scope} />
      ) : (
        <ResourceTable
          columns={columns}
          data={list.data ? asPage(filtered) : undefined}
          isLoading={list.isLoading}
          isFetching={list.isFetching}
          error={list.error}
          onRetry={() => void list.refetch()}
          rowKey={(c) => c.id}
          onPageChange={() => undefined}
          empty={{
            title: params.search ? 'Hech narsa topilmadi' : "Hozircha talaffuz kategoriyalari yo'q",
            description: params.search
              ? "Boshqa so'z bilan qidirib ko'ring"
              : `${scope.language.title} tili uchun birinchi kategoriyani qo'shing`,
          }}
          actions={
            canUpdate || canDelete
              ? (c) => (
                  <RowActions
                    onEdit={canUpdate ? () => modal.openEdit(c) : undefined}
                    onDelete={canDelete ? () => void handleDelete(c) : undefined}
                  />
                )
              : undefined
          }
        />
      )}

      <ResourceFormModal
        open={modal.open}
        onClose={modal.close}
        title={editing ? 'Talaffuz kategoriyasini tahrirlash' : 'Yangi talaffuz kategoriyasi'}
        schema={pronunciationCategorySchema}
        defaultValues={defaults}
        submitText={editing ? 'Saqlash' : "Qo'shish"}
        onSubmit={async (v) => {
          if (editing) {
            return update.mutateAsync({ id: editing.id, data: v });
          }
          const position = await nextPosition(pronunciationCategoryHooks.api.list, {
            languageId: v.languageId,
          });
          return create.mutateAsync({
            languageId: v.languageId,
            title: v.title,
            description: v.description,
            position,
          });
        }}
      >
        {({ register, formState: { errors } }) => (
          <>
            <FormField
              label="Til"
              required
              error={errors.languageId?.message}
              hint={
                editing
                  ? "Bu kategoriyada talaffuzlar bo'lsa, tilni o'zgartirib bo'lmaydi"
                  : undefined
              }
            >
              <Select
                options={scope.languages.map((l) => ({ value: l.id, label: l.title }))}
                placeholder="Tilni tanlang"
                {...register('languageId', { setValueAs: toId })}
              />
            </FormField>
            <FormField label="Nomi" required error={errors.title?.message} hint="Masalan: British">
              <Input autoFocus {...register('title')} />
            </FormField>
            <FormField label="Izoh" error={errors.description?.message}>
              <Textarea rows={3} {...register('description')} />
            </FormField>
          </>
        )}
      </ResourceFormModal>
    </>
  );
}
