import { useEffect, useRef, useState } from 'react';
import type { ID, Permission } from '@/api/types';
import { Card, EmptyState, SearchInput, Table, TBody, TD, TH, THead, TR } from '@/components/ui';
import { cn } from '@/lib/cn';
import { actionLabel, groupByResource, permissionKey, sortActions } from '../permission-utils';

function MatrixCheckbox({
  checked,
  indeterminate,
  disabled,
  busy,
  title,
  label,
  onChange,
}: {
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  busy?: boolean;
  title?: string;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!indeterminate;
  }, [indeterminate]);
  return (
    <label
      title={title}
      className={cn(
        'inline-flex size-8 items-center justify-center rounded-md',
        !disabled && 'cursor-pointer hover:bg-muted',
        busy && 'animate-pulse',
      )}
    >
      <input
        ref={ref}
        type="checkbox"
        aria-label={label}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="size-4 cursor-pointer rounded border-input accent-[hsl(var(--primary))] disabled:cursor-not-allowed disabled:opacity-50"
      />
    </label>
  );
}

export interface PermissionMatrixProps {
  permissions: Permission[];
  assigned: ReadonlySet<ID>;
  pending: ReadonlySet<ID>;
  /** Berilsa — matritsa faqat o'qish uchun */
  readOnly?: boolean;
  canAttach: boolean;
  canDetach: boolean;
  /** Actor bu ruxsatni bera oladimi (o'zida bormi) */
  canGrant: (key: string) => boolean;
  onToggle: (perms: Permission[], attach: boolean) => void;
}

/** Qatorlar — resurslar, ustunlar — amallar. Har bir mavjud ruxsat uchun checkbox. */
export function PermissionMatrix({
  permissions,
  assigned,
  pending,
  readOnly,
  canAttach,
  canDetach,
  canGrant,
  onToggle,
}: PermissionMatrixProps) {
  const [search, setSearch] = useState('');
  const q = search.trim().toLowerCase();
  const groups = groupByResource(permissions).filter(
    (g) => !q || g.resource.includes(q) || g.label.toLowerCase().includes(q),
  );
  const actions = sortActions(permissions.map((p) => p.action));

  /** Katakni o'zgartirib bo'lmasa — sababi (tooltip uchun); bo'lsa — null. */
  const blockReason = (p: Permission): string | null => {
    if (readOnly) return "Faqat ko'rish";
    if (pending.has(p.id)) return 'Saqlanmoqda…';
    if (assigned.has(p.id)) return canDetach ? null : 'role-permissions:delete ruxsati kerak';
    if (!canAttach) return 'role-permissions:create ruxsati kerak';
    if (!canGrant(permissionKey(p))) return "Bu ruxsat sizda yo'q — uni rolga biriktira olmaysiz";
    return null;
  };

  return (
    <div className="flex flex-col gap-4">
      <SearchInput
        value={search}
        onChange={setSearch}
        delay={0}
        placeholder="Resurs bo'yicha filtrlash…"
        className="sm:max-w-sm"
      />
      <Card className="overflow-hidden">
        {groups.length === 0 ? (
          <EmptyState title="Hech narsa topilmadi" description="Boshqa nom bilan qidirib ko'ring" />
        ) : (
          <Table>
            <THead>
              <tr>
                <TH className="sticky left-0 z-10 min-w-40 bg-surface-2">Resurs</TH>
                {actions.map((a) => (
                  <TH key={a} className="px-2 text-center">
                    {actionLabel(a)}
                  </TH>
                ))}
                <TH className="px-2 text-center">Hammasi</TH>
              </tr>
            </THead>
            <TBody>
              {groups.map((g) => {
                const byAction = new Map(g.items.map((p) => [p.action, p]));
                const on = g.items.filter((p) => assigned.has(p.id));
                const allOn = on.length === g.items.length;
                // "Hammasi" bosilganda o'zgaradigan (ruxsat etilgan) ruxsatlar
                const targets = g.items.filter(
                  (p) => assigned.has(p.id) === allOn && !blockReason(p),
                );
                return (
                  <TR key={g.resource}>
                    <TD className="sticky left-0 z-10 bg-surface py-2">
                      <div className="font-medium">{g.label}</div>
                      <div className="font-mono text-xs text-muted-foreground">{g.resource}</div>
                    </TD>
                    {actions.map((a) => {
                      const p = byAction.get(a);
                      if (!p) {
                        return (
                          <TD key={a} className="px-2 py-2 text-center text-muted-foreground/50">
                            <span aria-hidden>—</span>
                          </TD>
                        );
                      }
                      const reason = blockReason(p);
                      const key = permissionKey(p);
                      return (
                        <TD key={a} className="px-2 py-2 text-center">
                          <MatrixCheckbox
                            label={key}
                            title={`${key}${p.description ? ` — ${p.description}` : ''}${reason && !readOnly ? `\n${reason}` : ''}`}
                            checked={assigned.has(p.id)}
                            disabled={!!reason}
                            busy={pending.has(p.id)}
                            onChange={(c) => onToggle([p], c)}
                          />
                        </TD>
                      );
                    })}
                    <TD className="px-2 py-2 text-center">
                      <MatrixCheckbox
                        label={`${g.label}: hammasi`}
                        title={allOn ? 'Hammasini olib tashlash' : 'Hammasini biriktirish'}
                        checked={allOn}
                        indeterminate={!allOn && on.length > 0}
                        disabled={readOnly || targets.length === 0}
                        onChange={() => onToggle(targets, !allOn)}
                      />
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
