import { Lock, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { userRoleHooks } from '@/api/resources';
import type { ID, User } from '@/api/types';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Select,
  useConfirm,
} from '@/components/ui';
import { manage, useAuth } from '@/features/auth';
import { useAllRoles, useCanGrant, useRoleDetails } from '../hooks/useCatalog';
import { isSuperadminRole, permissionKey } from '../permission-utils';

/** "Rollar" tabi: biriktirilgan rollar va yangi rol qo'shish (user-roles endpointlari). */
export function UserRolesTab({ user, locked }: { user: User; locked: string | null }) {
  const confirm = useConfirm();
  const { hasPermission, isSuperadmin } = useAuth();
  const canGrant = useCanGrant();
  const canAdd = hasPermission('user-roles:create') && !locked;
  const canRemove = hasPermission('user-roles:delete') && !locked;
  const canOpenRole = hasPermission([...manage('roles'), ...manage('role-permissions')]);

  // userRoleHooks ['roles'] ni ham invalidatsiya qiladi (rollardagi foydalanuvchilar soni)
  const create = userRoleHooks.useCreate({ successMessage: 'Rol biriktirildi' });
  const remove = userRoleHooks.useRemove({ successMessage: 'Rol olib tashlandi' });

  const allRoles = useAllRoles();
  const assignedIds = new Set(user.roles.map((r) => r.role.id));
  const available = (allRoles.data?.items ?? []).filter((r) => !assignedIds.has(r.id));

  // Superadmin bo'lmagan actor faqat ruxsatlari o'zida bor rolni bera oladi —
  // buni oldindan ko'rsatish uchun rollar tafsilotini yuklaymiz.
  const details = useRoleDetails(
    available.map((r) => r.id),
    canAdd && !isSuperadmin,
  );
  const options = available.map((r) => {
    let reason = '';
    if (isSuperadminRole(r) && !isSuperadmin) reason = 'faqat superadmin';
    else if (!isSuperadmin) {
      const d = details.byId.get(r.id);
      const missing = d?.permissions.filter((p) => !canGrant(permissionKey(p.permission))) ?? [];
      if (missing.length) reason = `${missing.length} ta ruxsat sizda yo'q`;
    }
    return {
      value: r.id,
      label: reason ? `${r.title} (${reason})` : r.title,
      disabled: !!reason,
    };
  });

  const [selected, setSelected] = useState<string>('');

  const handleAdd = () => {
    if (!selected) return;
    create.mutate(
      { userId: user.id, roleId: Number(selected) },
      { onSuccess: () => setSelected('') },
    );
  };

  const handleRemove = async (roleId: ID, title: string) => {
    const ok = await confirm({
      title: `"${title}" roli olib tashlansinmi?`,
      description: "Foydalanuvchi shu rol orqali olgan ruxsatlaridan mahrum bo'ladi.",
      confirmText: 'Olib tashlash',
      variant: 'destructive',
    });
    if (ok) remove.mutate(`${user.id}/${roleId}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Biriktirilgan rollar</CardTitle>
        <CardDescription>
          Foydalanuvchining ruxsatlari uning rollaridagi ruxsatlar yig'indisidan iborat.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {locked && (
          <div className="flex items-start gap-2.5 rounded-lg bg-muted px-3.5 py-3 text-sm text-muted-foreground">
            <Lock className="mt-0.5 size-4 shrink-0" />
            <p>{locked}</p>
          </div>
        )}

        {canAdd && (
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select
              aria-label="Rol tanlang"
              placeholder={
                allRoles.isLoading
                  ? 'Yuklanmoqda…'
                  : available.length
                    ? 'Rol tanlang'
                    : "Qo'shish uchun rol qolmadi"
              }
              options={options}
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              disabled={!available.length}
            />
            <Button
              onClick={handleAdd}
              disabled={!selected}
              loading={create.isPending}
              className="shrink-0"
            >
              <Plus />
              Qo'shish
            </Button>
          </div>
        )}

        {user.roles.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="Rollar biriktirilmagan"
            description="Foydalanuvchi faqat maxsus ruxsatlar orqali amal bajara oladi"
            className="py-8"
          />
        ) : (
          <ul className="divide-y divide-border rounded-xl border border-border">
            {user.roles.map(({ role }) => (
              <li key={role.id} className="flex items-center gap-3 px-4 py-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <ShieldCheck className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  {canOpenRole ? (
                    <Link
                      to={`/admin/roles/${role.id}`}
                      className="font-medium hover:text-primary hover:underline"
                    >
                      {role.title}
                    </Link>
                  ) : (
                    <span className="font-medium">{role.title}</span>
                  )}
                  {isSuperadminRole(role) && (
                    <Badge variant="warning" className="ml-2">
                      Barcha ruxsatlar
                    </Badge>
                  )}
                </div>
                {canRemove && (isSuperadmin || !isSuperadminRole(role)) && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`${role.title} rolini olib tashlash`}
                    title="Olib tashlash"
                    disabled={remove.isPending}
                    onClick={() => void handleRemove(role.id, role.title)}
                    className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                  >
                    <Trash2 />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
