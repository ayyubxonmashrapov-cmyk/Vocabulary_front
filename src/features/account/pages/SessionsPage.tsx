import { LogOut, MonitorSmartphone, RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Session } from '@/api/types';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  PageHeader,
  Skeleton,
  useConfirm,
} from '@/components/ui';
import { useAuth } from '@/features/auth';
import { AccountTabs } from '../components/AccountTabs';
import { SessionCard } from '../components/SessionCard';
import { useRevokeSession, useSessions } from '../hooks';
import { parseUserAgent } from '../user-agent';

function SessionsSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      <span className="sr-only" role="status">
        Yuklanmoqda…
      </span>
      {Array.from({ length: 3 }, (_, i) => (
        <Card key={i} className="flex items-center gap-4 p-4 sm:p-5">
          <Skeleton className="size-10 shrink-0 rounded-lg" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-64 max-w-full" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export default function SessionsPage() {
  const sessions = useSessions();
  const revoke = useRevokeSession();
  const { signoutAll } = useAuth();
  const confirm = useConfirm();
  const [signingOutAll, setSigningOutAll] = useState(false);

  // Joriy qurilma doim birinchi, qolganlari — yangilari birinchi (backend tartibi)
  const list = useMemo(
    () => [...(sessions.data ?? [])].sort((a, b) => Number(b.current) - Number(a.current)),
    [sessions.data],
  );
  const othersCount = list.filter((s) => !s.current).length;

  const handleRevoke = async (session: Session) => {
    const label = parseUserAgent(session.userAgent).label;
    const ok = await confirm(
      session.current
        ? {
            title: 'Joriy qurilmadan chiqilsinmi?',
            description:
              'Bu sessiya yakunlanadi va siz tizimdan chiqasiz. Davom etish uchun qayta kirishingiz kerak bo‘ladi.',
            confirmText: 'Chiqish',
            variant: 'destructive',
          }
        : {
            title: 'Sessiya yakunlansinmi?',
            description: `"${label}" qurilmasi tizimdan chiqariladi.`,
            confirmText: 'Chiqarish',
            variant: 'destructive',
          },
    );
    if (ok) revoke.mutate(session);
  };

  const handleSignoutAll = async () => {
    const ok = await confirm({
      title: 'Barcha qurilmalardan chiqilsinmi?',
      description:
        'Barcha sessiyalar, shu jumladan joriy qurilmadagi ham yakunlanadi. Keyin qayta tizimga kirishingiz kerak bo‘ladi.',
      confirmText: 'Hammasidan chiqish',
      variant: 'destructive',
    });
    if (!ok) return;
    setSigningOutAll(true);
    try {
      await signoutAll();
    } finally {
      setSigningOutAll(false);
    }
  };

  const busy = revoke.isPending || signingOutAll;

  return (
    <>
      <PageHeader
        title="Sessiyalar"
        description="Hisobingizga kirilgan faol qurilmalar"
        actions={
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => void sessions.refetch()}
              disabled={sessions.isFetching}
              aria-label="Yangilash"
              title="Yangilash"
            >
              <RefreshCw className={sessions.isFetching ? 'animate-spin' : undefined} />
            </Button>
            <Button
              variant="destructive"
              onClick={() => void handleSignoutAll()}
              loading={signingOutAll}
              disabled={busy || !list.length}
            >
              {!signingOutAll && <LogOut />}
              Barcha qurilmalardan chiqish
            </Button>
          </>
        }
      />
      <AccountTabs />

      {sessions.isPending ? (
        <SessionsSkeleton />
      ) : sessions.isError ? (
        <Card>
          <ErrorState
            title="Sessiyalarni yuklab bo'lmadi"
            error={sessions.error}
            onRetry={() => void sessions.refetch()}
          />
        </Card>
      ) : list.length === 0 ? (
        <Card>
          <EmptyState
            icon={MonitorSmartphone}
            title="Faol sessiyalar yo'q"
            description="Hozircha hech bir qurilmada faol sessiya topilmadi."
          />
        </Card>
      ) : (
        <section aria-label="Faol sessiyalar" className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            Jami {list.length} ta faol sessiya
            {othersCount > 0 ? `, ulardan ${othersCount} tasi boshqa qurilmalarda` : ''}
          </p>
          <ul className="flex flex-col gap-3">
            {list.map((s) => (
              <li key={s.id}>
                <SessionCard
                  session={s}
                  onRevoke={(x) => void handleRevoke(x)}
                  revoking={revoke.isPending && revoke.variables?.id === s.id}
                  disabled={busy}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
