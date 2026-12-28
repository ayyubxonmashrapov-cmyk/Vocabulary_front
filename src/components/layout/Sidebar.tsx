import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/useAuth';
import { cn } from '@/lib/cn';
import { Logo } from './Logo';
import { buildNav } from './navigation';

/** Sidebar ichidagi navigatsiya (desktop va mobil drawer uchun umumiy). */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { hasPermission, isAuthenticated } = useAuth();
  const groups = useMemo(
    () => buildNav(hasPermission, isAuthenticated),
    [hasPermission, isAuthenticated],
  );
  const { pathname } = useLocation();

  // Ichma-ich marshrutlarda (`/study` va `/study/quiz`) faqat eng aniq mos kelgan band faol bo'ladi
  const activeTo = useMemo(() => {
    let best: string | undefined;
    for (const item of groups.flatMap((g) => g.items)) {
      const matches = item.end
        ? pathname === item.to
        : pathname === item.to || pathname.startsWith(`${item.to.replace(/\/$/, '')}/`);
      if (matches && (!best || item.to.length > best.length)) best = item.to;
    }
    return best;
  }, [groups, pathname]);

  return (
    <nav aria-label="Asosiy navigatsiya" className="flex flex-col gap-6 px-3 py-4">
      {groups.map((group) => (
        <div key={group.section}>
          <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
            {group.label}
          </p>
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={onNavigate}
                  aria-current={item.to === activeTo ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    item.to === activeTo
                      ? 'bg-primary-soft text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <item.icon className="size-[18px] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Desktop (lg+) uchun qotirilgan sidebar. */
export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-surface lg:flex">
      <div className="flex h-16 shrink-0 items-center border-b border-border px-6">
        <Logo />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <SidebarNav />
      </div>
    </aside>
  );
}
