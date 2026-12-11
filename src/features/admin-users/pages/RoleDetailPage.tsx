import { Lock, Pencil, ShieldCheck, ShieldX, Trash2, Users } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { getErrorStatus } from '@/api/client';
import { roleHooks } from '@/api/resources';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  PageHeader,
  PageLoader,
  Skeleton,
  useConfirm,
} from '@/components/ui';
import { useAuth } from '@/features/auth';
import { formatNumber } from '@/lib/format';
import { useCrudModal } from '@/components/data';
import type { Role } from '@/api/types';
import { PermissionMatrix } from '../components/PermissionMatrix';
import { RoleFormModal } from '../components/RoleFormModal';
import { useAllPermissions, useCanGrant } from '../hooks/useCatalog';
import { useRolePermissionToggle } from '../hooks/useRolePermissionToggle';
import { isSuperadminRole } from '../permission-utils';

const BACK = { to: '/admin/roles', label: 'Rollar' };

export default function RoleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const roleId = Number(id);
  const validId = Number.isInteger(roleId) && roleId > 0;
  const q = roleHooks.useOne(validId ? roleId : null);
  const perms = useAllPermissions();
  const { toggle, pending } = useRolePermissionToggle(roleId);
  const remove = roleHooks.useRemove();
  const modal = useCrudModal<Role>();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const canGrant = useCanGrant();
  const { user: me, hasPermission, isSuperadmin } = useAuth();

  if (!validId || getErrorStatus(q.error) === 404) {
    return (
      <>
        <PageHeader title="Rol" back={BACK} />
        <EmptyState
          icon={ShieldX}
          title="Rol topilmadi"
          description="U o'chirilgan yoki havola noto'g'ri bo'lishi mumkin"
        />
      </>
    );
  }
  if (q.isLoading) return <PageLoader label="Yuklanmoqda…" />;
  if (q.error || !q.data) {
    return (
      <>
        <PageHeader title="Rol" back={BACK} />
        <ErrorState error={q.error} onRetry={() => void q.refetch()} />
      </>
    );
  }

  const role = q.data;
  const isSuper = isSuperadminRole(role);
  const holdsRole = !!me?.roles.includes(role.title);
  const canAttach = hasPermission('role-permissions:create');
  const canDetach = hasPermission('role-permissions:delete');

  const lockReason = isSuper
    ? "superadmin roli barcha tekshiruvlarni chetlab o'tadi — uning ruxsatlarini o'zgartirib bo'lmaydi."
    : holdsRole && !isSuperadmin
      ? "Bu rol sizga biriktirilgan — o'z rolingiz ruxsatlarini o'zgartira olmaysiz."
      : !canAttach && !canDetach
        ? "Rol ruxsatlarini o'zgartirish uchun role-permissions:create/delete ruxsati kerak."
        : null;

  const assigned = new Set(role.permissions.map((p) => p.permission.id));
  const total = perms.data?.length ?? 0;

  const handleDelete = async () => {
    const ok = await confirm({
      title: `"${role.title}" roli o'chirilsinmi?`,
      description: role._count.users
        ? `Bu rol ${role._count.users} ta foydalanuvchiga biriktirilgan — ular shu rol orqali olgan ruxsatlaridan mahrum bo'ladi.`
        : "Amalni qaytarib bo'lmaydi.",
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (ok)
      remove.mutate(role.id, { onSuccess: () => navigate('/admin/roles', { replace: true }) });
  };

  return (
    <>
      <PageHeader
        back={BACK}
        title={
          <span className="inline-flex items-center gap-2">
            {isSuper && <ShieldCheck className="size-6 text-warning" />}
            {role.title}
          </span>
        }
        description={role.description || 'Tavsif kiritilmagan'}
        actions={
          <>
            {hasPermission('roles:update') && (
              <Button variant="outline" onClick={() => modal.openEdit(role)}>
                <Pencil />
                Tahrirlash
              </Button>
            )}
            {hasPermission('roles:delete') && !isSuper && (
              <Button
                variant="outline"
                onClick={() => void handleDelete()}
                loading={remove.isPending}
                className="text-destructive hover:bg-destructive-soft hover:text-destructive"
              >
                <Trash2 />
                O'chirish
              </Button>
            )}
          </>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <Badge variant="outline" className="gap-1.5 px-2.5 py-1 text-sm">
          <Users className="size-3.5" />
          {formatNumber(role._count.users)} ta foydalanuvchi
        </Badge>
        <Badge variant="outline" className="gap-1.5 px-2.5 py-1 text-sm">
          <ShieldCheck className="size-3.5" />
          {perms.isLoading ? '…' : `${assigned.size} / ${total}`} ruxsat
        </Badge>
      </div>

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-semibold">Ruxsatlar matritsasi</h2>
          <p className="text-sm text-muted-foreground">
            Belgilash darhol saqlanadi. Faqat o'zingizda bor ruxsatlarni rolga biriktira olasiz.
          </p>
        </div>

        {lockReason && (
          <div className="flex items-start gap-2.5 rounded-lg bg-muted px-3.5 py-3 text-sm text-muted-foreground">
            <Lock className="mt-0.5 size-4 shrink-0" />
            <p>{lockReason}</p>
          </div>
        )}

        {perms.isLoading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : perms.error ? (
          <ErrorState error={perms.error} onRetry={() => void perms.refetch()} />
        ) : total === 0 ? (
          <EmptyState title="Ruxsatlar yo'q" description="Avval ruxsatlar yarating" />
        ) : (
          <PermissionMatrix
            permissions={perms.data ?? []}
            assigned={assigned}
            pending={pending}
            readOnly={!!lockReason}
            canAttach={canAttach}
            canDetach={canDetach}
            canGrant={canGrant}
            onToggle={(list, attach) => void toggle(list, attach)}
          />
        )}
      </section>

      <RoleFormModal open={modal.open} role={modal.editing} onClose={modal.close} />
    </>
  );
}
