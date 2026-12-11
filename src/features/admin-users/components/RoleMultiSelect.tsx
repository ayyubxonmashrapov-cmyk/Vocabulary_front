import { ShieldCheck } from 'lucide-react';
import type { ID } from '@/api/types';
import { Checkbox, Skeleton } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useAllRoles } from '../hooks/useCatalog';
import { isSuperadminRole } from '../permission-utils';

/** Rollarni bir nechta tanlash (checkbox ro'yxati). superadmin rolini faqat superadmin bera oladi. */
export function RoleMultiSelect({
  value,
  onChange,
  disabled,
}: {
  value: ID[];
  onChange: (ids: ID[]) => void;
  disabled?: boolean;
}) {
  const roles = useAllRoles();
  const { isSuperadmin } = useAuth();
  const items = roles.data?.items ?? [];

  if (roles.isLoading) {
    return (
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-5 w-32" />
      </div>
    );
  }
  if (!items.length) {
    return <p className="text-sm text-muted-foreground">Hozircha rollar yo'q</p>;
  }

  const toggle = (id: ID, on: boolean) =>
    onChange(on ? [...value, id] : value.filter((v) => v !== id));

  return (
    <div className="grid max-h-56 grid-cols-1 gap-3 overflow-y-auto rounded-lg border border-border p-3 sm:grid-cols-2">
      {items.map((r) => {
        const locked = isSuperadminRole(r) && !isSuperadmin;
        return (
          <Checkbox
            key={r.id}
            checked={value.includes(r.id)}
            disabled={disabled || locked}
            onChange={(e) => toggle(r.id, e.target.checked)}
            label={
              <span className="inline-flex items-center gap-1.5">
                {isSuperadminRole(r) && <ShieldCheck className="size-3.5 text-warning" />}
                {r.title}
              </span>
            }
            description={
              locked ? (
                'Faqat superadmin bera oladi'
              ) : r.description ? (
                <span className="line-clamp-2">{r.description}</span>
              ) : undefined
            }
          />
        );
      })}
    </div>
  );
}
