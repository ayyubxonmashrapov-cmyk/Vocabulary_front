import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { TabsContext, useTabsContext } from './tabs-context';

export interface TabsProps {
  /** Boshqariladigan qiymat (ixtiyoriy) */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: ReactNode;
  className?: string;
}

/**
 * Kompozitsion tablar.
 * @example
 * <Tabs defaultValue="a">
 *   <TabsList><TabsTrigger value="a">Ma'nolar</TabsTrigger><TabsTrigger value="b">Talaffuz</TabsTrigger></TabsList>
 *   <TabsContent value="a">…</TabsContent><TabsContent value="b">…</TabsContent>
 * </Tabs>
 */
export function Tabs({ value, defaultValue = '', onValueChange, children, className }: TabsProps) {
  const [inner, setInner] = useState(defaultValue);
  const baseId = useId();
  const current = value ?? inner;
  const setValue = (v: string) => {
    if (value === undefined) setInner(v);
    onValueChange?.(v);
  };
  return (
    <TabsContext.Provider value={{ value: current, setValue, baseId }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
}

const listClass = 'flex gap-1 overflow-x-auto border-b border-border';
const triggerClass =
  '-mb-px inline-flex h-10 shrink-0 items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4';
const activeClass = 'border-primary text-foreground';
const inactiveClass = 'border-transparent text-muted-foreground hover:text-foreground';

export function TabsList({ children, className }: { children: ReactNode; className?: string }) {
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const idx = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (idx < 0) return;
    const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
    next.focus();
    next.click();
  };
  return (
    <div role="tablist" className={cn(listClass, className)} onKeyDown={onKeyDown}>
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  children,
  className,
}: {
  value: string;
  children: ReactNode;
  className?: string;
}) {
  const ctx = useTabsContext();
  const selected = ctx.value === value;
  return (
    <button
      type="button"
      role="tab"
      id={`${ctx.baseId}-tab-${value}`}
      aria-selected={selected}
      aria-controls={`${ctx.baseId}-panel-${value}`}
      tabIndex={selected ? 0 : -1}
      onClick={() => ctx.setValue(value)}
      className={cn(triggerClass, selected ? activeClass : inactiveClass, className)}
    >
      {children}
    </button>
  );
}

export function TabsContent({
  value,
  children,
  className,
}: {
  value: string;
  children: ReactNode;
  className?: string;
}) {
  const ctx = useTabsContext();
  if (ctx.value !== value) return null;
  return (
    <div
      role="tabpanel"
      id={`${ctx.baseId}-panel-${value}`}
      aria-labelledby={`${ctx.baseId}-tab-${value}`}
      className={cn('pt-5', className)}
    >
      {children}
    </div>
  );
}

/**
 * Marshrutga bog'langan tablar (masalan /profile, /profile/security).
 * Sahifada bir nechta `<nav>` bo'lgani uchun `aria-label` bering.
 * @example <TabsNav aria-label="Profil bo'limlari" items={[{ to: '/profile', label: 'Profil', end: true }, { to: '/profile/security', label: 'Xavfsizlik' }]} />
 */
export function TabsNav({
  items,
  className,
  'aria-label': ariaLabel,
}: {
  items: { to: string; label: ReactNode; end?: boolean }[];
  className?: string;
  /** Navigatsiya nomi ekran o'quvchilar uchun, masalan "Profil bo'limlari" */
  'aria-label'?: string;
}) {
  return (
    <nav aria-label={ariaLabel} className={cn(listClass, className)}>
      {items.map((it) => (
        <NavLink
          key={it.to}
          to={it.to}
          end={it.end}
          className={({ isActive }) => cn(triggerClass, isActive ? activeClass : inactiveClass)}
        >
          {it.label}
        </NavLink>
      ))}
    </nav>
  );
}
