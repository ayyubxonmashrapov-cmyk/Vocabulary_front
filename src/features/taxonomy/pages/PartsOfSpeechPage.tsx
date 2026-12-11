import { useQueryClient } from '@tanstack/react-query';
import { ListTree, Plus } from 'lucide-react';
import { useState } from 'react';
import { partOfSpeechHooks, posPropertyCategoryHooks } from '@/api/resources';
import type { PartOfSpeech } from '@/api/types';
import {
  ResourceFormModal,
  ResourceTable,
  RowActions,
  useCrudModal,
  type Column,
} from '@/components/data';
import {
  Badge,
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
import { PosDetailsDrawer } from '../components/PosDetailsDrawer';
import { ReorderButtons } from '../components/ReorderButtons';
import { useLanguageScope } from '../hooks/useLanguageScope';
import { useReorder } from '../hooks/useReorder';
import { asPage, FULL_LIST_LIMIT, matches, nextPosition, toId } from '../lib/utils';
import { partOfSpeechSchema, type PartOfSpeechFormValues } from '../schemas';

export default function PartsOfSpeechPage() {
  const scope = useLanguageScope();
  const { params, setSearch } = useListParams();
  const languageId = scope.languageId;

  const query = { languageId: languageId ?? undefined, limit: FULL_LIST_LIMIT };
  const list = partOfSpeechHooks.useList(query, { enabled: languageId !== null });
  const create = partOfSpeechHooks.useCreate({ silentError: true });
  const update = partOfSpeechHooks.useUpdate({ silentError: true });
  const qc = useQueryClient();
  const remove = partOfSpeechHooks.useRemove({
    // O'chirilgan turkumning kategoriya bog'lanishlari ham (cascade) o'chadi
    onSuccess: () => void qc.invalidateQueries({ queryKey: posPropertyCategoryHooks.keys.all }),
  });
  const reorder = useReorder<PartOfSpeech>({
    update: (p) => partOfSpeechHooks.api.update(p.id, { position: p.position }),
    listKey: partOfSpeechHooks.keys.list(query),
    invalidateKey: partOfSpeechHooks.keys.all,
  });

  const modal = useCrudModal<PartOfSpeech>();
  const confirm = useConfirm();
  const { hasPermission } = useAuth();
  const canUpdate = hasPermission('parts-of-speech:update');
  const canDelete = hasPermission('parts-of-speech:delete');

  const [detailsId, setDetailsId] = useState<number | null>(null);

  const items = list.data?.items ?? [];
  const filtered = items.filter((p) => matches(params.search, p.title, p.shortTitle));
  const isComplete = !!list.data && items.length === list.data.meta.total;
  const canReorder = canUpdate && !params.search && isComplete && !list.isPlaceholderData;
  const details = items.find((p) => p.id === detailsId) ?? null;

  const handleDelete = async (pos: PartOfSpeech) => {
    const ok = await confirm({
      title: `"${pos.title}" so'z turkumi o'chirilsinmi?`,
      description:
        "Unga bog'langan xususiyat kategoriyalari ham ajratiladi. Agar bu turkumda so'zlar bo'lsa, o'chirib bo'lmaydi.",
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (ok) {
      remove.mutate(pos.id, {
        onSuccess: () => setDetailsId((id) => (id === pos.id ? null : id)),
      });
    }
  };

  const columns: Column<PartOfSpeech>[] = [
    {
      key: 'position',
      header: '№',
      className: 'w-16',
      cell: (p) => (
        <ReorderButtons
          index={items.indexOf(p)}
          count={items.length}
          label={p.title}
          disabled={!canReorder}
          busy={reorder.isPending}
          onMove={(dir) => reorder.move(items, items.indexOf(p), dir)}
        />
      ),
    },
    {
      key: 'title',
      header: 'Nomi',
      cell: (p) => (
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{p.title}</span>
            {p.shortTitle && (
              <Badge variant="outline" className="font-mono">
                {p.shortTitle}
              </Badge>
            )}
          </div>
          {p.description && (
            <span className="line-clamp-1 text-xs text-muted-foreground md:hidden">
              {p.description}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Izoh',
      className: 'hidden md:table-cell',
      cell: (p) =>
        p.description ? (
          <span className="line-clamp-2 max-w-md text-sm text-muted-foreground">
            {p.description}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
  ];

  const editing = modal.editing;
  const defaults: PartOfSpeechFormValues = editing
    ? {
        languageId: editing.languageId,
        title: editing.title,
        shortTitle: editing.shortTitle ?? '',
        description: editing.description ?? '',
      }
    : { languageId: languageId ?? 0, title: '', shortTitle: '', description: '' };

  return (
    <>
      <PageHeader
        title="So'z turkumlari"
        description="Har bir til uchun so'z turkumlari (ot, fe'l, sifat…) va ularning xususiyat kategoriyalari"
        actions={
          <Can perm="parts-of-speech:create">
            <Button onClick={modal.openCreate} disabled={!languageId}>
              <Plus />
              Turkum qo'shish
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
          rowKey={(p) => p.id}
          onRowClick={(p) => setDetailsId(p.id)}
          onPageChange={() => undefined}
          empty={{
            title: params.search ? 'Hech narsa topilmadi' : "Hozircha so'z turkumlari yo'q",
            description: params.search
              ? "Boshqa so'z bilan qidirib ko'ring"
              : `${scope.language.title} tili uchun birinchi so'z turkumini qo'shing`,
          }}
          actions={(p) => (
            <RowActions
              onEdit={canUpdate ? () => modal.openEdit(p) : undefined}
              onDelete={canDelete ? () => void handleDelete(p) : undefined}
            >
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setDetailsId(p.id)}
                aria-label="Xususiyat kategoriyalari"
                title="Xususiyat kategoriyalari"
              >
                <ListTree />
              </Button>
            </RowActions>
          )}
        />
      )}

      {details && (
        <PosDetailsDrawer
          pos={details}
          onClose={() => setDetailsId(null)}
          onEdit={
            canUpdate
              ? () => {
                  setDetailsId(null);
                  modal.openEdit(details);
                }
              : undefined
          }
        />
      )}

      <ResourceFormModal
        open={modal.open}
        onClose={modal.close}
        title={editing ? "So'z turkumini tahrirlash" : "Yangi so'z turkumi"}
        schema={partOfSpeechSchema}
        defaultValues={defaults}
        submitText={editing ? 'Saqlash' : "Qo'shish"}
        onSubmit={async (v) => {
          if (editing) {
            return update.mutateAsync({ id: editing.id, data: v });
          }
          const position = await nextPosition(partOfSpeechHooks.api.list, {
            languageId: v.languageId,
          });
          return create.mutateAsync({
            languageId: v.languageId,
            title: v.title,
            shortTitle: v.shortTitle,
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
                  ? "So'zlar yoki kategoriyalar bog'langan bo'lsa, tilni o'zgartirib bo'lmaydi"
                  : undefined
              }
            >
              <Select
                options={scope.languages.map((l) => ({ value: l.id, label: l.title }))}
                placeholder="Tilni tanlang"
                {...register('languageId', { setValueAs: toId })}
              />
            </FormField>
            <div className="grid gap-5 sm:grid-cols-[1fr_9rem]">
              <FormField label="Nomi" required error={errors.title?.message} hint="Masalan: Noun">
                <Input autoFocus {...register('title')} />
              </FormField>
              <FormField label="Qisqartma" error={errors.shortTitle?.message} hint="Masalan: n.">
                <Input className="font-mono" {...register('shortTitle')} />
              </FormField>
            </div>
            <FormField label="Izoh" error={errors.description?.message}>
              <Textarea rows={3} {...register('description')} />
            </FormField>
          </>
        )}
      </ResourceFormModal>
    </>
  );
}
