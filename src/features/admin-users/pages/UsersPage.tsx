import { Eye, Plus, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { userHooks } from '@/api/resources';
import { GENDER_LABELS, type Gender, type User } from '@/api/types';
import { ResourceTable, RowActions, type Column } from '@/components/data';
import {
  Avatar,
  Badge,
  Button,
  PageHeader,
  SearchInput,
  Select,
  useConfirm,
} from '@/components/ui';
import { Can, useAuth } from '@/features/auth';
import { useListParams } from '@/lib/useListParams';
import { fullName } from '@/lib/format';
import { CreateUserModal, EditUserModal } from '../components/UserFormModals';
import { isSuperadminRole, isSuperadminUser } from '../permission-utils';

const GENDER_FILTER = [
  { value: 'male', label: GENDER_LABELS.male },
  { value: 'female', label: GENDER_LABELS.female },
];

function RoleBadges({ user }: { user: User }) {
  if (!user.roles.length) return <span className="text-xs text-muted-foreground">Rolsiz</span>;
  return (
    <div className="flex max-w-[16rem] flex-wrap gap-1">
      {user.roles.map(({ role }) => (
        <Badge key={role.id} variant={isSuperadminRole(role) ? 'warning' : 'primary'}>
          {isSuperadminRole(role) && <ShieldCheck className="size-3" />}
          {role.title}
        </Badge>
      ))}
    </div>
  );
}

export default function UsersPage() {
  const { params, setPage, setLimit, setSearch, getFilter, setFilter } = useListParams({
    limit: 20,
  });
  const genderParam = getFilter('gender');
  const gender: Gender | undefined =
    genderParam === 'male' || genderParam === 'female' ? genderParam : undefined;

  const list = userHooks.useList({ ...params, gender });
  const remove = userHooks.useRemove();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const { user: me, hasPermission, isSuperadmin } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);

  const canUpdate = hasPermission('users:update');
  const canDelete = hasPermission('users:delete');

  /** superadmin foydalanuvchini faqat superadmin o'zgartira/o'chira oladi */
  const canTouch = (u: User) => isSuperadmin || !isSuperadminUser(u);

  const handleDelete = async (u: User) => {
    const ok = await confirm({
      title: `"${fullName(u)}" o'chirilsinmi?`,
      description:
        "Foydalanuvchining barcha sessiyalari, rollari va maxsus ruxsatlari ham o'chadi. Amalni qaytarib bo'lmaydi.",
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (ok) remove.mutate(u.id);
  };

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'Foydalanuvchi',
      cell: (u) => (
        <Link
          to={`/admin/users/${u.id}`}
          className="flex min-w-0 items-center gap-3 hover:text-primary"
          onClick={(e) => e.stopPropagation()}
        >
          <Avatar src={u.profileImage} name={fullName(u)} size="sm" />
          <span className="min-w-0">
            <span className="block truncate font-medium">
              {fullName(u)}
              {me?.id === u.id && (
                <Badge variant="outline" className="ml-2 align-middle">
                  Siz
                </Badge>
              )}
            </span>
            <span className="block truncate text-xs text-muted-foreground sm:hidden">
              @{u.username}
            </span>
          </span>
        </Link>
      ),
    },
    {
      key: 'username',
      header: 'Username',
      className: 'hidden sm:table-cell',
      cell: (u) => (
        <span className="font-mono text-[13px] text-muted-foreground">@{u.username}</span>
      ),
    },
    { key: 'roles', header: 'Rollar', cell: (u) => <RoleBadges user={u} /> },
    {
      key: 'gender',
      header: 'Jinsi',
      className: 'hidden md:table-cell',
      cell: (u) => GENDER_LABELS[u.gender],
    },
    {
      key: 'phone',
      header: 'Telefon',
      className: 'hidden lg:table-cell',
      cell: (u) =>
        u.phoneNumber ? (
          <span className="whitespace-nowrap tabular-nums">{u.phoneNumber}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
  ];

  const filtered = !!params.search || !!gender;

  return (
    <>
      <PageHeader
        title="Foydalanuvchilar"
        description="Tizim foydalanuvchilari, ularning rollari va ruxsatlari"
        actions={
          <Can perm="users:create">
            <Button onClick={() => setCreateOpen(true)}>
              <Plus />
              Foydalanuvchi qo'shish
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
              placeholder="Ism, familiya yoki username…"
              className="sm:max-w-sm"
            />
            <div className="sm:w-44">
              <Select
                aria-label="Jinsi bo'yicha filtr"
                placeholder="Barcha jinslar"
                options={GENDER_FILTER}
                value={gender ?? ''}
                onChange={(e) => setFilter('gender', e.target.value || null)}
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
        rowKey={(u) => u.id}
        onRowClick={(u) => navigate(`/admin/users/${u.id}`)}
        onPageChange={setPage}
        onLimitChange={setLimit}
        empty={{
          title: filtered ? 'Hech narsa topilmadi' : "Hozircha foydalanuvchilar yo'q",
          description: filtered
            ? "Qidiruv yoki filtrni o'zgartirib ko'ring"
            : "Birinchi foydalanuvchini qo'shing",
        }}
        actions={(u) => (
          <RowActions
            onEdit={canUpdate && canTouch(u) ? () => setEditing(u) : undefined}
            onDelete={
              canDelete && canTouch(u) && me?.id !== u.id ? () => void handleDelete(u) : undefined
            }
          >
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => navigate(`/admin/users/${u.id}`)}
              aria-label="Ko'rish"
              title="Ko'rish"
            >
              <Eye />
            </Button>
          </RowActions>
        )}
      />

      <CreateUserModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <EditUserModal user={editing} onClose={() => setEditing(null)} />
    </>
  );
}
