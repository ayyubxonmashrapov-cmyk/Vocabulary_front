import { Lock, Plus } from 'lucide-react';
import { useId } from 'react';
import { permissionHooks } from '@/api/resources';
import type { Permission } from '@/api/types';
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
import { Can, useAuth } from '@/features/auth';
import { useListParams } from '@/lib/useListParams';
import { useAllPermissions } from '../hooks/useCatalog';
import {
  actionLabel,
  COMMON_ACTIONS,
  isSystemPermission,
  permissionKey,
  resourceLabel,
} from '../permission-utils';
import { permissionSchema, type PermissionFormValues } from '../schemas';

const EMPTY: PermissionFormValues = { resource: '', action: '', description: '' };

const columns: Column<Permission>[] = [
  {
    key: 'key',
    header: 'Kalit',
    cell: (p) => (
      <div className="flex min-w-0 flex-col gap-1">
        <span className="flex flex-wrap items-center gap-2">
          <code className="break-all font-mono text-[13px] font-medium">{permissionKey(p)}</code>
          {isSystemPermission(p) ? (
            <Badge variant="outline" title="Tizim ruxsati: faqat tavsifini o'zgartirish mumkin">
              <Lock className="size-3" />
              Tizim
            </Badge>
          ) : (
            <Badge variant="primary">Maxsus</Badge>
          )}
        </span>
        {p.description && (
          <span className="text-xs text-muted-foreground md:hidden">{p.description}</span>
        )}
      </div>
    ),
  },
  {
    key: 'resource',
    header: 'Resurs',
    className: 'hidden sm:table-cell',
    cell: (p) => <span className="whitespace-nowrap">{resourceLabel(p.resource)}</span>,
  },
  {
    key: 'action',
    header: 'Amal',
    className: 'hidden sm:table-cell',
    cell: (p) => <Badge>{actionLabel(p.action)}</Badge>,
  },
  {
    key: 'description',
    header: 'Tavsif',
    className: 'hidden md:table-cell',
    cell: (p) =>
      p.description ? (
        <span className="line-clamp-2 max-w-sm text-muted-foreground">{p.description}</span>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
];

export default function PermissionsPage() {
  const { params, setPage, setLimit, setSearch, getFilter, setFilter } = useListParams({
    limit: 50,
  });
  const resource = getFilter('resource');
  const list = permissionHooks.useList({ ...params, resource: resource || undefined });
  const all = useAllPermissions();
  const create = permissionHooks.useCreate({ silentError: true });
  const update = permissionHooks.useUpdate({ silentError: true });
  const remove = permissionHooks.useRemove();
  const modal = useCrudModal<Permission>();
  const confirm = useConfirm();
  const { hasPermission } = useAuth();
  const resourceListId = useId();
  const actionListId = useId();

  const canUpdate = hasPermission('permissions:update');
  const canDelete = hasPermission('permissions:delete');

  const resources = [...new Set((all.data ?? []).map((p) => p.resource))].sort();
  const resourceOptions = resources.map((r) => ({ value: r, label: resourceLabel(r) }));

  const editing = modal.editing;
  const system = !!editing && isSystemPermission(editing);

  const handleDelete = async (p: Permission) => {
    const ok = await confirm({
      title: `"${permissionKey(p)}" ruxsati o'chirilsinmi?`,
      description:
        "Ruxsat barcha rollar va foydalanuvchilardan ham olib tashlanadi. Amalni qaytarib bo'lmaydi.",
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (ok) remove.mutate(p.id);
  };

  const filtered = !!params.search || !!resource;

  return (
    <>
      <PageHeader
        title="Ruxsatlar"
        description="Tizimdagi barcha ruxsatlar (resurs:amal). Tizim ruxsatlarining faqat tavsifini o'zgartirish mumkin."
        actions={
          <Can perm="permissions:create">
            <Button onClick={modal.openCreate}>
              <Plus />
              Ruxsat qo'shish
            </Button>
          </Can>
        }
      />

      <ResourceTable
        toolbar={
          <>
            <SearchInput
              value={params.search}
              onChange={setSearch}
              placeholder="Resurs yoki amal bo'yicha qidirish…"
              className="sm:max-w-sm"
            />
            <div className="sm:w-64">
              <Select
                aria-label="Resurs bo'yicha filtr"
                placeholder="Barcha resurslar"
                options={resourceOptions}
                value={resource}
                onChange={(e) => setFilter('resource', e.target.value || null)}
              />
            </div>
          </>
        }
        columns={columns}
        data={list.data}
        isLoading={list.isLoading}
        isFetching={list.isFetching}
        error={list.error}
        onRetry={() => void list.refetch()}
        rowKey={(p) => p.id}
        onPageChange={setPage}
        onLimitChange={setLimit}
        empty={{
          title: filtered ? 'Hech narsa topilmadi' : "Hozircha ruxsatlar yo'q",
          description: filtered ? "Qidiruv yoki filtrni o'zgartirib ko'ring" : undefined,
        }}
        actions={
          canUpdate || canDelete
            ? (p) => (
                <RowActions
                  onEdit={canUpdate ? () => modal.openEdit(p) : undefined}
                  onDelete={
                    canDelete && !isSystemPermission(p) ? () => void handleDelete(p) : undefined
                  }
                />
              )
            : undefined
        }
      />

      <ResourceFormModal
        open={modal.open}
        onClose={modal.close}
        title={editing ? 'Ruxsatni tahrirlash' : 'Yangi ruxsat'}
        description={
          system
            ? "Bu tizim ruxsati — kod ichida ishlatiladi, shuning uchun faqat tavsifini o'zgartirish mumkin."
            : undefined
        }
        schema={permissionSchema}
        defaultValues={
          editing
            ? {
                resource: editing.resource,
                action: editing.action,
                description: editing.description ?? '',
              }
            : EMPTY
        }
        submitText={editing ? 'Saqlash' : "Qo'shish"}
        onSubmit={(v) => {
          if (!editing) {
            return create.mutateAsync({
              resource: v.resource,
              action: v.action,
              description: v.description || undefined,
            });
          }
          return update.mutateAsync({
            id: editing.id,
            data: system
              ? { description: v.description || null }
              : { resource: v.resource, action: v.action, description: v.description || null },
          });
        }}
      >
        {({ register, formState: { errors } }) => (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <FormField
                label="Resurs"
                required
                error={errors.resource?.message}
                hint="Masalan: words, user-roles"
              >
                <Input
                  autoFocus={!system}
                  readOnly={system}
                  list={resourceListId}
                  autoCapitalize="none"
                  spellCheck={false}
                  className="font-mono"
                  {...register('resource')}
                />
              </FormField>
              <FormField
                label="Amal"
                required
                error={errors.action?.message}
                hint="Masalan: create, read, update, delete"
              >
                <Input
                  readOnly={system}
                  list={actionListId}
                  autoCapitalize="none"
                  spellCheck={false}
                  className="font-mono"
                  {...register('action')}
                />
              </FormField>
            </div>
            <datalist id={resourceListId}>
              {resources.map((r) => (
                <option key={r} value={r}>
                  {resourceLabel(r)}
                </option>
              ))}
            </datalist>
            <datalist id={actionListId}>
              {COMMON_ACTIONS.map((a) => (
                <option key={a} value={a}>
                  {actionLabel(a)}
                </option>
              ))}
            </datalist>
            <FormField label="Tavsif" error={errors.description?.message}>
              <Textarea rows={3} autoFocus={system} {...register('description')} />
            </FormField>
          </>
        )}
      </ResourceFormModal>
    </>
  );
}
