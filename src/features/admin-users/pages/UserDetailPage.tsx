import { Cake, Phone, ShieldCheck, Trash2, UserX } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getErrorStatus } from '@/api/client';
import { userHooks } from '@/api/resources';
import { GENDER_LABELS } from '@/api/types';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  PageHeader,
  PageLoader,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  useConfirm,
} from '@/components/ui';
import { useAuth } from '@/features/auth';
import { formatDate, fullName } from '@/lib/format';
import { UserInfoTab } from '../components/UserInfoTab';
import { UserOverridesTab } from '../components/UserOverridesTab';
import { UserRolesTab } from '../components/UserRolesTab';
import { isSuperadminRole, isSuperadminUser } from '../permission-utils';

const TABS = ['info', 'roles', 'permissions'] as const;
type TabKey = (typeof TABS)[number];
const BACK = { to: '/admin/users', label: 'Foydalanuvchilar' };

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const userId = Number(id);
  const validId = Number.isInteger(userId) && userId > 0;
  const q = userHooks.useOne(validId ? userId : null);
  const remove = userHooks.useRemove();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const { user: me, isSuperadmin, hasPermission } = useAuth();

  const [sp, setSp] = useSearchParams();
  const tabParam = sp.get('tab');
  const tab: TabKey = TABS.includes(tabParam as TabKey) ? (tabParam as TabKey) : 'info';
  const setTab = (v: string) =>
    setSp(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (v === 'info') next.delete('tab');
        else next.set('tab', v);
        return next;
      },
      { replace: true },
    );

  if (!validId || getErrorStatus(q.error) === 404) {
    return (
      <>
        <PageHeader title="Foydalanuvchi" back={BACK} />
        <EmptyState
          icon={UserX}
          title="Foydalanuvchi topilmadi"
          description="U o'chirilgan yoki havola noto'g'ri bo'lishi mumkin"
        />
      </>
    );
  }
  if (q.isLoading) return <PageLoader label="Yuklanmoqda…" />;
  if (q.error || !q.data) {
    return (
      <>
        <PageHeader title="Foydalanuvchi" back={BACK} />
        <ErrorState error={q.error} onRetry={() => void q.refetch()} />
      </>
    );
  }

  const user = q.data;
  const isSelf = me?.id === user.id;
  const targetIsSuperadmin = isSuperadminUser(user);
  /** superadmin foydalanuvchini faqat superadmin o'zgartira oladi */
  const superadminLock =
    targetIsSuperadmin && !isSuperadmin
      ? "Superadmin foydalanuvchini faqat superadmin o'zgartira oladi."
      : null;
  const rolesLock = isSelf
    ? "O'z rollaringizni o'zgartira olmaysiz — buni boshqa administrator bajarishi kerak."
    : superadminLock;
  const overridesLock = isSelf
    ? "O'z maxsus ruxsatlaringizni o'zgartira olmaysiz."
    : superadminLock;
  const canDelete = hasPermission('users:delete') && !isSelf && !superadminLock;

  const handleDelete = async () => {
    const ok = await confirm({
      title: `"${fullName(user)}" o'chirilsinmi?`,
      description:
        "Foydalanuvchining barcha sessiyalari, rollari va maxsus ruxsatlari ham o'chadi. Amalni qaytarib bo'lmaydi.",
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (ok)
      remove.mutate(user.id, { onSuccess: () => navigate('/admin/users', { replace: true }) });
  };

  return (
    <>
      <PageHeader
        back={BACK}
        title="Foydalanuvchi"
        actions={
          canDelete && (
            <Button
              variant="outline"
              onClick={() => void handleDelete()}
              loading={remove.isPending}
            >
              <Trash2 />
              O'chirish
            </Button>
          )
        }
        className="mb-4 sm:mb-6"
      />

      <Card className="mb-6 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          <Avatar src={user.profileImage} name={fullName(user)} size="xl" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-xl font-semibold sm:text-2xl">{fullName(user)}</h2>
              {isSelf && <Badge variant="outline">Siz</Badge>}
            </div>
            <p className="mt-0.5 font-mono text-sm text-muted-foreground">@{user.username}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {user.roles.length ? (
                user.roles.map(({ role }) => (
                  <Badge key={role.id} variant={isSuperadminRole(role) ? 'warning' : 'primary'}>
                    {isSuperadminRole(role) && <ShieldCheck className="size-3" />}
                    {role.title}
                  </Badge>
                ))
              ) : (
                <Badge>Rolsiz</Badge>
              )}
            </div>
            <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
              <div className="inline-flex items-center gap-1.5">
                <dt className="sr-only">Jinsi</dt>
                <dd>{GENDER_LABELS[user.gender]}</dd>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <dt>
                  <Cake className="size-4" aria-label="Tug'ilgan sana" />
                </dt>
                <dd>{formatDate(user.birthDate)}</dd>
              </div>
              {user.phoneNumber && (
                <div className="inline-flex items-center gap-1.5">
                  <dt>
                    <Phone className="size-4" aria-label="Telefon" />
                  </dt>
                  <dd className="tabular-nums">{user.phoneNumber}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </Card>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="info">Ma'lumotlar</TabsTrigger>
          <TabsTrigger value="roles">
            Rollar
            <Badge className="px-1.5">{user.roles.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="permissions">Maxsus ruxsatlar</TabsTrigger>
        </TabsList>
        <TabsContent value="info">
          <UserInfoTab user={user} locked={superadminLock} />
        </TabsContent>
        <TabsContent value="roles">
          <UserRolesTab user={user} locked={rolesLock} />
        </TabsContent>
        <TabsContent value="permissions">
          <UserOverridesTab user={user} locked={overridesLock} />
        </TabsContent>
      </Tabs>
    </>
  );
}
