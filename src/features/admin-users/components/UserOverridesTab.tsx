import { KeyRound, Lock, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { userPermissionHooks } from '@/api/resources';
import type { Permission, User, UserPermission } from '@/api/types';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorState,
  Select,
  Skeleton,
  Switch,
  useConfirm,
} from '@/components/ui';
import { useAuth } from '@/features/auth';
import { cn } from '@/lib/cn';
import { useAllPermissions, useCanGrant, useRoleDetails } from '../hooks/useCatalog';
import {
  computeEffective,
  groupByResource,
  isSuperadminUser,
  overrideEffectHint,
  permissionKey,
  resourceLabel,
  type EffectiveEntry,
} from '../permission-utils';

type Mode = 'allow' | 'deny';

/** "Maxsus ruxsatlar" tabi: foydalanuvchi darajasidagi allow/deny override'lar. */
export function UserOverridesTab({ user, locked }: { user: User; locked: string | null }) {
  const { hasPermission } = useAuth();
  const canGrant = useCanGrant();
  const confirm = useConfirm();
  const canCreate = hasPermission('user-permissions:create') && !locked;
  const canUpdate = hasPermission('user-permissions:update') && !locked;
  const canDelete = hasPermission('user-permissions:delete') && !locked;
  const targetIsSuperadmin = isSuperadminUser(user);

  const overridesQ = userPermissionHooks.useList({ userId: user.id, limit: 100 });
  const overrides = overridesQ.data?.items ?? [];
  const allPerms = useAllPermissions();
  const roleDetails = useRoleDetails(user.roles.map((r) => r.role.id));

  const rolePermissions: Permission[] = [];
  roleDetails.byId.forEach((d) => d.permissions.forEach((p) => rolePermissions.push(p.permission)));
  const roleKeys = new Set(rolePermissions.map(permissionKey));
  const effective = computeEffective(rolePermissions, overrides);

  const create = userPermissionHooks.useCreate({ successMessage: "Maxsus ruxsat qo'shildi" });
  const update = userPermissionHooks.useUpdate({ successMessage: 'Maxsus ruxsat yangilandi' });
  const remove = userPermissionHooks.useRemove({ successMessage: 'Maxsus ruxsat olib tashlandi' });

  /* ---------- Qo'shish formasi ---------- */
  const [permId, setPermId] = useState('');
  const [mode, setMode] = useState<Mode>('deny');
  const overriddenIds = new Set(overrides.map((o) => o.permissionId));
  const groups = groupByResource((allPerms.data ?? []).filter((p) => !overriddenIds.has(p.id)));
  const picked = allPerms.data?.find((p) => String(p.id) === permId);
  const pickedKey = picked ? permissionKey(picked) : '';
  const allowBlocked = mode === 'allow' && !!picked && !canGrant(pickedKey);

  const handleAdd = () => {
    if (!picked || allowBlocked) return;
    create.mutate(
      { userId: user.id, permissionId: picked.id, isAllowed: mode === 'allow' },
      { onSuccess: () => setPermId('') },
    );
  };

  const handleRemove = async (o: UserPermission) => {
    const ok = await confirm({
      title: `"${permissionKey(o.permission)}" override olib tashlansinmi?`,
      description: roleKeys.has(permissionKey(o.permission))
        ? 'Shundan keyin ruxsat rol orqali beriladi.'
        : "Shundan keyin foydalanuvchida bu ruxsat bo'lmaydi.",
      confirmText: 'Olib tashlash',
      variant: 'destructive',
    });
    if (ok) remove.mutate(`${user.id}/${o.permissionId}`);
  };

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Maxsus ruxsatlar</CardTitle>
          <CardDescription>
            Rollar ustidan qo'yiladigan istisnolar: alohida ruxsat berish yoki rol bergan ruxsatni
            taqiqlash. Taqiq har doim ustun turadi.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {locked && (
            <div className="flex items-start gap-2.5 rounded-lg bg-muted px-3.5 py-3 text-sm text-muted-foreground">
              <Lock className="mt-0.5 size-4 shrink-0" />
              <p>{locked}</p>
            </div>
          )}

          {canCreate && (
            <div className="flex flex-col gap-2 rounded-xl border border-dashed border-border p-3 sm:p-4">
              <div className="flex flex-col gap-2 md:flex-row">
                <Select
                  aria-label="Ruxsat tanlang"
                  value={permId}
                  onChange={(e) => setPermId(e.target.value)}
                  disabled={allPerms.isLoading}
                >
                  <option value="">{allPerms.isLoading ? 'Yuklanmoqda…' : 'Ruxsat tanlang'}</option>
                  {groups.map((g) => (
                    <optgroup key={g.resource} label={g.label}>
                      {g.items.map((p) => (
                        <option key={p.id} value={p.id}>
                          {permissionKey(p)}
                          {roleKeys.has(permissionKey(p)) ? ' · rolda bor' : ''}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </Select>
                <div className="md:w-48 md:shrink-0">
                  <Select
                    aria-label="Turi"
                    value={mode}
                    onChange={(e) => setMode(e.target.value as Mode)}
                    options={[
                      { value: 'deny', label: 'Taqiqlash' },
                      { value: 'allow', label: 'Ruxsat berish' },
                    ]}
                  />
                </div>
                <Button
                  onClick={handleAdd}
                  disabled={!picked || allowBlocked}
                  loading={create.isPending}
                  className="shrink-0"
                >
                  <Plus />
                  Qo'shish
                </Button>
              </div>
              {picked && (
                <p
                  className={cn(
                    'text-xs',
                    allowBlocked ? 'text-destructive' : 'text-muted-foreground',
                  )}
                >
                  {allowBlocked
                    ? `'${pickedKey}' ruxsati sizda yo'q — uni boshqa foydalanuvchiga bera olmaysiz`
                    : `${roleKeys.has(pickedKey) ? 'Rol orqali bor' : "Rollarda yo'q"}. ${overrideEffectHint(mode === 'allow', roleKeys.has(pickedKey))}.`}
                </p>
              )}
            </div>
          )}

          {overridesQ.isLoading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : overridesQ.error ? (
            <ErrorState error={overridesQ.error} onRetry={() => void overridesQ.refetch()} />
          ) : overrides.length === 0 ? (
            <EmptyState
              icon={KeyRound}
              title="Maxsus ruxsatlar yo'q"
              description="Foydalanuvchi ruxsatlari to'liq rollari orqali aniqlanadi"
              className="py-8"
            />
          ) : (
            <ul className="divide-y divide-border rounded-xl border border-border">
              {overrides.map((o) => {
                const key = permissionKey(o.permission);
                const fromRole = roleKeys.has(key);
                // Taqiqdan ruxsatga o'tkazish = berish: ruxsat o'zingizda bo'lishi kerak
                const canSwitch = canUpdate && (o.isAllowed || canGrant(key));
                // Taqiqni olib tashlash = ruxsatni qaytarish (backend buni "berish" deb tekshiradi)
                const canDrop = canDelete && (o.isAllowed || canGrant(key));
                return (
                  <li
                    key={o.permissionId}
                    className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="break-all font-mono text-[13px] font-medium">{key}</code>
                        <Badge variant={o.isAllowed ? 'success' : 'destructive'}>
                          {o.isAllowed ? 'Ruxsat' : 'Taqiq'}
                        </Badge>
                        {fromRole && <Badge variant="outline">Rolda bor</Badge>}
                      </div>
                      {o.permission.description && (
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          {o.permission.description}
                        </p>
                      )}
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {overrideEffectHint(o.isAllowed, fromRole)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <Switch
                        checked={o.isAllowed}
                        disabled={!canSwitch || update.isPending}
                        onCheckedChange={(isAllowed) =>
                          update.mutate({
                            id: `${user.id}/${o.permissionId}`,
                            data: { isAllowed },
                          })
                        }
                        label={o.isAllowed ? 'Ruxsat' : 'Taqiq'}
                      />
                      {canDrop && (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Olib tashlash"
                          title="Olib tashlash"
                          disabled={remove.isPending}
                          onClick={() => void handleRemove(o)}
                          className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                        >
                          <Trash2 />
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <EffectiveCard
        entries={effective}
        isLoading={roleDetails.isLoading || overridesQ.isLoading}
        superadmin={targetIsSuperadmin}
      />
    </div>
  );
}

/** Amaldagi (samarali) ruxsatlar: rol ∪ ruxsat − taqiq. */
function EffectiveCard({
  entries,
  isLoading,
  superadmin,
}: {
  entries: EffectiveEntry[];
  isLoading: boolean;
  superadmin: boolean;
}) {
  const byResource = new Map<string, EffectiveEntry[]>();
  for (const e of entries) {
    const list = byResource.get(e.permission.resource) ?? [];
    list.push(e);
    byResource.set(e.permission.resource, list);
  }
  const grantedCount = entries.filter((e) => e.granted).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Amaldagi ruxsatlar</CardTitle>
        <CardDescription>
          Rollar va maxsus ruxsatlar birlashgan natija
          {!superadmin && !isLoading && ` · ${grantedCount} ta`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {superadmin ? (
          <div className="flex items-start gap-2.5 rounded-lg bg-warning-soft px-3.5 py-3 text-sm text-warning">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" />
            <p>Superadmin barcha tekshiruvlarni chetlab o'tadi — unda hamma ruxsatlar bor.</p>
          </div>
        ) : isLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Foydalanuvchida hech qanday ruxsat yo'q — faqat ochiq (o'qish) sahifalarni ko'ra oladi.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Badge variant="primary">rol</Badge> rol orqali
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Badge variant="success">ruxsat</Badge> maxsus ruxsat
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Badge variant="destructive" className="line-through">
                  taqiq
                </Badge>{' '}
                taqiqlangan
              </span>
            </div>
            <dl className="flex flex-col divide-y divide-border">
              {[...byResource.entries()].map(([resource, list]) => (
                <div
                  key={resource}
                  className="flex flex-col gap-1.5 py-2.5 sm:flex-row sm:items-start sm:gap-4"
                >
                  <dt className="shrink-0 text-sm font-medium sm:w-48">
                    {resourceLabel(resource)}
                  </dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {list.map((e) => (
                      <Badge
                        key={e.key}
                        title={e.permission.description ?? e.key}
                        variant={
                          !e.granted ? 'destructive' : e.override === true ? 'success' : 'primary'
                        }
                        className={cn('font-mono', !e.granted && 'line-through')}
                      >
                        {e.permission.action}
                      </Badge>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
