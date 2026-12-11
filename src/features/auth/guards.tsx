import { ShieldOff } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { buttonVariants, EmptyState, PageLoader } from '@/components/ui';
import { safeNext, signOutIntent } from './next';
import type { PermissionInput, PermissionMode } from './permissions';
import { useAuth } from './useAuth';

/** Tizimga kirmagan foydalanuvchini `/login?next=…` ga yo'naltiradi. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return <PageLoader className="min-h-screen" />;
  if (!user) {
    if (signOutIntent.active) return <Navigate to="/login" replace />;
    const next = location.pathname + location.search;
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />;
  }
  return <>{children}</>;
}

/** Login/Signup sahifalari uchun: tizimga kirgan bo'lsa `next` (yoki /) ga qaytaradi. */
export function RequireGuest({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return <PageLoader className="min-h-screen" />;
  if (user) {
    const next = new URLSearchParams(location.search).get('next');
    return <Navigate to={safeNext(next)} replace />;
  }
  return <>{children}</>;
}

/** Ruxsat yo'q bo'lganda ko'rsatiladigan standart blok. */
export function Forbidden() {
  return (
    <EmptyState
      icon={ShieldOff}
      title="Ruxsat yo'q"
      description="Bu sahifani ko'rish uchun sizda yetarli huquq mavjud emas. Administratorga murojaat qiling."
      action={
        <Link to="/" className={buttonVariants({ variant: 'outline' })}>
          Bosh sahifaga qaytish
        </Link>
      }
      className="min-h-[50vh]"
    />
  );
}

export interface RequirePermissionProps {
  perm: PermissionInput;
  mode?: PermissionMode;
  /** Ruxsat bo'lmasa ko'rsatiladi (default: <Forbidden/>) */
  fallback?: ReactNode;
  children: ReactNode;
}

/** Sahifa darajasidagi ruxsat tekshiruvi. */
export function RequirePermission({
  perm,
  mode,
  fallback = <Forbidden />,
  children,
}: RequirePermissionProps) {
  const { hasPermission } = useAuth();
  return <>{hasPermission(perm, mode) ? children : fallback}</>;
}

/**
 * Element darajasidagi tekshiruv (tugma, menyu bandi).
 * @example <Can perm="languages:create"><Button>Qo'shish</Button></Can>
 */
export function Can({
  perm,
  mode,
  fallback = null,
  children,
}: {
  perm: PermissionInput;
  mode?: PermissionMode;
  fallback?: ReactNode;
  children: ReactNode;
}) {
  const { hasPermission } = useAuth();
  return <>{hasPermission(perm, mode) ? children : fallback}</>;
}
