import { Plus, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { roleHooks } from '@/api/resources';
import type { Role, RoleListItem } from '@/api/types';
import { ResourceTable, RowActions, useCrudModal, type Column } from '@/components/data';
import { Badge, Button, PageHeader, SearchInput, useConfirm } from '@/components/ui';
import { Can, useAuth } from '@/features/auth';
import { formatNumber } from '@/lib/format';
import { useListParams } from '@/lib/useListParams';
import { RoleFormModal } from '../components/RoleFormModal';
import { isSuperadminRole } from '../permission-utils';

export default function RolesPage() {
  const { params, setPage, setLimit, setSearch } = useListParams({ limit: 20 });
  const list = roleHooks.useList(params);
  const remove = roleHooks.useRemove();
  const modal = useCrudModal<Role>();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const canUpdate = hasPermission('roles:update');
  const canDelete = hasPermission('roles:delete');

  const handleDelete = async (role: RoleListItem) => {
    const users = role._count.users;
    const ok = await confirm({
      title: `"${role.title}" roli o'chirilsinmi?`,
      description: users
        ? `Bu rol ${users} ta foydalanuvchiga biriktirilgan — ular shu rol orqali olgan ruxsatlaridan mahrum bo'ladi. Amalni qaytarib bo'lmaydi.`
        : "Amalni qaytarib bo'lmaydi.",
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (ok) remove.mutate(role.id);
  };

  const columns: Column<RoleListItem>[] = [
    {
      key: 'title',
      header: 'Nomi',
      cell: (r) => (
        <Link
          to={`/admin/roles/${r.id}`}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-2 font-medium hover:text-primary"
        >
          {isSuperadminRole(r) && <ShieldCheck className="size-4 text-warning" />}
          {r.title}
        </Link>
      ),
    },
    {
      key: 'description',
      header: 'Tavsif',
      className: 'hidden md:table-cell',
      cell: (r) =>
        r.description ? (
          <span className="line-clamp-2 max-w-md text-muted-foreground">{r.description}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      key: 'users',
      header: 'Foydalanuvchilar',
      className: 'w-px text-right tabular-nums',
      cell: (r) => <span className="inline-flex justify-end">{formatNumber(r._count.users)}</span>,
    },
    {
      key: 'permissions',
      header: 'Ruxsatlar',
      className: 'hidden w-px text-right tabular-nums sm:table-cell',
      cell: (r) =>
        isSuperadminRole(r) ? (
          <Badge variant="warning">Hammasi</Badge>
        ) : (
          <span className="inline-flex justify-end">{formatNumber(r._count.permissions)}</span>
        ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Rollar"
        description="Rollar va ularga biriktirilgan ruxsatlar"
        actions={
          <Can perm="roles:create">
            <Button onClick={modal.openCreate}>
              <Plus />
              Rol qo'shish
            </Button>
          </Can>
        }
      />

      <ResourceTable
        toolbar={
          <SearchInput
            value={params.search}
            onChange={setSearch}
            placeholder="Rol nomi bo'yicha qidirish…"
            className="sm:max-w-sm"
          />
        }
        columns={columns}
        data={list.data}
        isLoading={list.isLoading}
        isFetching={list.isFetching}
        error={list.error}
        onRetry={() => void list.refetch()}
        rowKey={(r) => r.id}
        onRowClick={(r) => navigate(`/admin/roles/${r.id}`)}
        onPageChange={setPage}
        onLimitChange={setLimit}
        empty={{
          title: params.search ? 'Hech narsa topilmadi' : "Hozircha rollar yo'q",
          description: params.search
            ? "Boshqa so'z bilan qidirib ko'ring"
            : "Birinchi rolni qo'shing",
        }}
        actions={
          canUpdate || canDelete
            ? (r) => (
                <RowActions
                  onEdit={canUpdate ? () => modal.openEdit(r) : undefined}
                  onDelete={
                    canDelete && !isSuperadminRole(r) ? () => void handleDelete(r) : undefined
                  }
                />
              )
            : undefined
        }
      />

      <RoleFormModal open={modal.open} role={modal.editing} onClose={modal.close} />
    </>
  );
}
