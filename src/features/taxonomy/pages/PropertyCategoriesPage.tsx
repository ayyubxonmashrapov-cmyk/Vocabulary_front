import { useQueryClient } from '@tanstack/react-query';
import { FolderTree, Plus } from 'lucide-react';
import { useState } from 'react';
import { Controller } from 'react-hook-form';
import { posPropertyCategoryHooks, propertyCategoryHooks, propertyHooks } from '@/api/resources';
import type { Property, PropertyCategory } from '@/api/types';
import { ResourceFormModal, useCrudModal } from '@/components/data';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  FormField,
  Input,
  PageHeader,
  SearchInput,
  Select,
  Skeleton,
  Switch,
  Textarea,
  useConfirm,
} from '@/components/ui';
import { Can } from '@/features/auth/guards';
import { useAuth } from '@/features/auth/useAuth';
import { cn } from '@/lib/cn';
import { useListParams } from '@/lib/useListParams';
import { CategoryCard } from '../components/CategoryCard';
import { LanguageScopeFallback, LanguageSwitcher } from '../components/LanguageSwitcher';
import { PropertyFormModal } from '../components/PropertyFormModal';
import { useLanguageScope } from '../hooks/useLanguageScope';
import { useReorder } from '../hooks/useReorder';
import { FULL_LIST_LIMIT, matches, nextPosition, toId } from '../lib/utils';
import { propertyCategorySchema, type PropertyCategoryFormValues } from '../schemas';

interface PropertyModalState {
  open: boolean;
  editing: Property | null;
  categoryId: number | null;
}

export default function PropertyCategoriesPage() {
  const scope = useLanguageScope();
  const { params, setSearch } = useListParams();
  const languageId = scope.languageId;

  const query = { languageId: languageId ?? undefined, limit: FULL_LIST_LIMIT };
  const list = propertyCategoryHooks.useList(query, { enabled: languageId !== null });
  const create = propertyCategoryHooks.useCreate({ silentError: true });
  const update = propertyCategoryHooks.useUpdate({ silentError: true });
  const qc = useQueryClient();
  const remove = propertyCategoryHooks.useRemove({
    // Kategoriya bilan birga uning xususiyatlari va bog'lanishlari ham (cascade) o'chadi
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: propertyHooks.keys.all });
      void qc.invalidateQueries({ queryKey: posPropertyCategoryHooks.keys.all });
    },
  });
  const removeProperty = propertyHooks.useRemove();
  const reorder = useReorder<PropertyCategory>({
    update: (c) => propertyCategoryHooks.api.update(c.id, { position: c.position }),
    listKey: propertyCategoryHooks.keys.list(query),
    invalidateKey: propertyCategoryHooks.keys.all,
  });

  const modal = useCrudModal<PropertyCategory>();
  const [propModal, setPropModal] = useState<PropertyModalState>({
    open: false,
    editing: null,
    categoryId: null,
  });
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set());

  const confirm = useConfirm();
  const { hasPermission } = useAuth();
  const canUpdate = hasPermission('property-categories:update');
  const canDelete = hasPermission('property-categories:delete');

  const items = list.data?.items ?? [];
  const filtered = items.filter((c) => matches(params.search, c.title, c.description));
  const isComplete = !!list.data && items.length === list.data.meta.total;
  const canReorder = canUpdate && !params.search && isComplete && !list.isPlaceholderData;

  const toggle = (id: number) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const handleDelete = async (cat: PropertyCategory) => {
    const ok = await confirm({
      title: `"${cat.title}" kategoriyasi o'chirilsinmi?`,
      description:
        "Kategoriyaning barcha xususiyatlari va so'z turkumlari bilan bog'lanishlari ham o'chadi. Xususiyatlari ma'nolarda ishlatilgan bo'lsa, o'chirib bo'lmaydi.",
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (ok) remove.mutate(cat.id);
  };

  const handleDeleteProperty = async (p: Property) => {
    const ok = await confirm({
      title: `"${p.value}" xususiyati o'chirilsinmi?`,
      description: "Ma'nolarda ishlatilgan xususiyatni o'chirib bo'lmaydi.",
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (ok) removeProperty.mutate(p.id);
  };

  const editing = modal.editing;
  const defaults: PropertyCategoryFormValues = editing
    ? {
        languageId: editing.languageId,
        title: editing.title,
        isMutuallyExclusive: editing.isMutuallyExclusive,
        description: editing.description ?? '',
      }
    : { languageId: languageId ?? 0, title: '', isMutuallyExclusive: false, description: '' };

  let content;
  if (!scope.language) {
    content = <LanguageScopeFallback scope={scope} />;
  } else if (list.isLoading && !list.data) {
    content = (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-xl" />
        ))}
      </div>
    );
  } else if (list.error && !list.data) {
    content = (
      <Card>
        <ErrorState error={list.error} onRetry={() => void list.refetch()} />
      </Card>
    );
  } else if (filtered.length === 0) {
    content = (
      <Card>
        <EmptyState
          icon={FolderTree}
          title={params.search ? 'Hech narsa topilmadi' : "Hozircha xususiyat kategoriyalari yo'q"}
          description={
            params.search
              ? "Boshqa so'z bilan qidirib ko'ring"
              : `${scope.language.title} tili uchun kategoriya qo'shing, masalan: Number, Gender, Tense`
          }
        />
      </Card>
    );
  } else {
    content = (
      <div
        className={cn(
          'flex flex-col gap-3 transition-opacity',
          list.isFetching && list.isPlaceholderData && 'opacity-70',
        )}
      >
        {filtered.map((c) => {
          const index = items.indexOf(c);
          return (
            <CategoryCard
              key={c.id}
              category={c}
              expanded={expanded.has(c.id)}
              onToggle={() => toggle(c.id)}
              reorder={{
                index,
                count: items.length,
                disabled: !canReorder,
                busy: reorder.isPending,
                onMove: (dir) => reorder.move(items, index, dir),
              }}
              onEdit={canUpdate ? () => modal.openEdit(c) : undefined}
              onDelete={canDelete ? () => void handleDelete(c) : undefined}
              onAddProperty={() => {
                setExpanded((prev) => new Set(prev).add(c.id));
                setPropModal({ open: true, editing: null, categoryId: c.id });
              }}
              onEditProperty={(p) => setPropModal({ open: true, editing: p, categoryId: c.id })}
              onDeleteProperty={(p) => void handleDeleteProperty(p)}
            />
          );
        })}
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Xususiyat kategoriyalari"
        description="Grammatik kategoriyalar (son, rod, zamon…) va ularning qiymatlari. Kategoriyani bosib xususiyatlarini oching"
        actions={
          <Can perm="property-categories:create">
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

      {content}

      <ResourceFormModal
        open={modal.open}
        onClose={modal.close}
        title={editing ? 'Kategoriyani tahrirlash' : 'Yangi xususiyat kategoriyasi'}
        schema={propertyCategorySchema}
        defaultValues={defaults}
        submitText={editing ? 'Saqlash' : "Qo'shish"}
        onSubmit={async (v) => {
          if (editing) {
            return update.mutateAsync({ id: editing.id, data: v });
          }
          const position = await nextPosition(propertyCategoryHooks.api.list, {
            languageId: v.languageId,
          });
          return create.mutateAsync({
            languageId: v.languageId,
            title: v.title,
            isMutuallyExclusive: v.isMutuallyExclusive,
            description: v.description,
            position,
          });
        }}
      >
        {({ register, control, formState: { errors } }) => (
          <>
            <FormField
              label="Til"
              required
              error={errors.languageId?.message}
              hint={
                editing
                  ? "Xususiyatlari yoki bog'langan so'z turkumlari bo'lsa, tilni o'zgartirib bo'lmaydi"
                  : undefined
              }
            >
              <Select
                options={scope.languages.map((l) => ({ value: l.id, label: l.title }))}
                placeholder="Tilni tanlang"
                {...register('languageId', { setValueAs: toId })}
              />
            </FormField>
            <FormField label="Nomi" required error={errors.title?.message} hint="Masalan: Number">
              <Input autoFocus {...register('title')} />
            </FormField>
            <Controller
              control={control}
              name="isMutuallyExclusive"
              render={({ field }) => (
                <Switch
                  checked={!!field.value}
                  onCheckedChange={field.onChange}
                  label="Yagona tanlov"
                  description="Yoqilsa, bitta ma'noga shu kategoriyadan faqat bitta xususiyat biriktiriladi (masalan, birlik yoki ko'plik)"
                />
              )}
            />
            <FormField label="Izoh" error={errors.description?.message}>
              <Textarea rows={3} {...register('description')} />
            </FormField>
          </>
        )}
      </ResourceFormModal>

      <PropertyFormModal
        open={propModal.open}
        onClose={() => setPropModal((s) => ({ ...s, open: false }))}
        editing={propModal.editing}
        categories={items}
        defaultCategoryId={propModal.categoryId}
      />
    </>
  );
}
