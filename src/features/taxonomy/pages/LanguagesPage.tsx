/**
 * NAMUNAVIY CRUD SAHIFA — boshqa ro'yxat sahifalarini shu andoza bo'yicha quring:
 *  1. `useListParams()` — page/limit/search URL'da
 *  2. `xxxHooks.useList(params)` — ro'yxat (src/api/resources.ts)
 *  3. `ResourceTable` — jadval + pagination + bo'sh/xato holatlar
 *  4. `useCrudModal()` + `ResourceFormModal` — yaratish/tahrirlash (zod sxema)
 *  5. `useConfirm()` + `useRemove()` — o'chirish
 *  6. `useAuth().hasPermission` / `<Can>` — ruxsatlar
 */
import { Plus } from 'lucide-react';
import { Controller } from 'react-hook-form';
import { languageHooks } from '@/api/resources';
import type { Language } from '@/api/types';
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
  Switch,
  useConfirm,
} from '@/components/ui';
import { Can } from '@/features/auth/guards';
import { useAuth } from '@/features/auth/useAuth';
import { useListParams } from '@/lib/useListParams';
import { languageSchema, type LanguageFormValues } from '../schemas';

const EMPTY: LanguageFormValues = { title: '', nativeTitle: '', shortCode: '', isRtl: false };

const columns: Column<Language>[] = [
  {
    key: 'title',
    header: 'Nomi',
    cell: (l) => <span className="font-medium">{l.title}</span>,
  },
  {
    key: 'nativeTitle',
    header: "O'z tilida",
    cell: (l) => (
      <span dir={l.isRtl ? 'rtl' : undefined} className="headword text-base">
        {l.nativeTitle}
      </span>
    ),
  },
  {
    key: 'shortCode',
    header: 'Kod',
    cell: (l) => (
      <Badge variant="outline" className="font-mono uppercase">
        {l.shortCode}
      </Badge>
    ),
  },
  {
    key: 'isRtl',
    header: "Yo'nalish",
    className: 'hidden sm:table-cell',
    cell: (l) => (l.isRtl ? <Badge variant="warning">RTL</Badge> : <Badge>LTR</Badge>),
  },
];

export default function LanguagesPage() {
  const { params, setPage, setLimit, setSearch } = useListParams({ limit: 20 });
  const list = languageHooks.useList(params);
  const create = languageHooks.useCreate({ silentError: true });
  const update = languageHooks.useUpdate({ silentError: true });
  const remove = languageHooks.useRemove();
  const modal = useCrudModal<Language>();
  const confirm = useConfirm();
  const { hasPermission } = useAuth();

  const canUpdate = hasPermission('languages:update');
  const canDelete = hasPermission('languages:delete');

  const handleDelete = async (lang: Language) => {
    const ok = await confirm({
      title: `"${lang.title}" tili o'chirilsinmi?`,
      description:
        "Bu tilga bog'langan so'z turkumlari va kategoriyalar ham o'chib ketishi mumkin. Amalni qaytarib bo'lmaydi.",
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (ok) remove.mutate(lang.id);
  };

  const editing = modal.editing;

  return (
    <>
      <PageHeader
        title="Tillar"
        description="Lug'atlarda ishlatiladigan tillar ro'yxati"
        actions={
          <Can perm="languages:create">
            <Button onClick={modal.openCreate}>
              <Plus />
              Til qo'shish
            </Button>
          </Can>
        }
      />

      <ResourceTable
        toolbar={
          <SearchInput
            value={params.search}
            onChange={setSearch}
            placeholder="Nomi yoki kodi bo'yicha qidirish…"
            className="sm:max-w-sm"
          />
        }
        columns={columns}
        data={list.data}
        isLoading={list.isLoading}
        isFetching={list.isFetching}
        error={list.error}
        onRetry={() => void list.refetch()}
        rowKey={(l) => l.id}
        onPageChange={setPage}
        onLimitChange={setLimit}
        empty={{
          title: params.search ? 'Hech narsa topilmadi' : "Hozircha tillar yo'q",
          description: params.search
            ? "Boshqa so'z bilan qidirib ko'ring"
            : "Birinchi tilni qo'shing",
        }}
        actions={
          canUpdate || canDelete
            ? (l) => (
                <RowActions
                  onEdit={canUpdate ? () => modal.openEdit(l) : undefined}
                  onDelete={canDelete ? () => void handleDelete(l) : undefined}
                />
              )
            : undefined
        }
      />

      <ResourceFormModal
        open={modal.open}
        onClose={modal.close}
        title={editing ? 'Tilni tahrirlash' : "Yangi til qo'shish"}
        schema={languageSchema}
        defaultValues={
          editing
            ? {
                title: editing.title,
                nativeTitle: editing.nativeTitle,
                shortCode: editing.shortCode,
                isRtl: editing.isRtl,
              }
            : EMPTY
        }
        submitText={editing ? 'Saqlash' : "Qo'shish"}
        onSubmit={(dto) =>
          editing ? update.mutateAsync({ id: editing.id, data: dto }) : create.mutateAsync(dto)
        }
      >
        {({ register, control, formState: { errors } }) => (
          <>
            <FormField label="Nomi" required error={errors.title?.message} hint="Masalan: English">
              <Input autoFocus {...register('title')} />
            </FormField>
            <FormField
              label="O'z tilidagi nomi"
              required
              error={errors.nativeTitle?.message}
              hint="Masalan: O'zbekcha, Русский"
            >
              <Input {...register('nativeTitle')} />
            </FormField>
            <FormField
              label="Qisqa kod"
              required
              error={errors.shortCode?.message}
              hint="ISO kod, masalan: uz, en, ru"
            >
              <Input className="font-mono" autoCapitalize="none" {...register('shortCode')} />
            </FormField>
            <Controller
              control={control}
              name="isRtl"
              render={({ field }) => (
                <Switch
                  checked={!!field.value}
                  onCheckedChange={field.onChange}
                  label="O'ngdan chapga (RTL)"
                  description="Arab, fors kabi tillar uchun yoqing"
                />
              )}
            />
          </>
        )}
      </ResourceFormModal>
    </>
  );
}
