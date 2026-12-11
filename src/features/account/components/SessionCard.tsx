import { Globe, LogOut, Monitor, MonitorSmartphone, Smartphone, Tablet } from 'lucide-react';
import type { Session } from '@/api/types';
import { Badge, Button, Card } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/format';
import { parseUserAgent, type DeviceKind } from '../user-agent';
import { formatRelative } from '../utils';

const DEVICE_ICON: Record<DeviceKind, typeof Monitor> = {
  desktop: Monitor,
  mobile: Smartphone,
  tablet: Tablet,
  unknown: MonitorSmartphone,
};

const DEVICE_LABEL: Record<DeviceKind, string> = {
  desktop: 'Kompyuter',
  mobile: 'Telefon',
  tablet: 'Planshet',
  unknown: 'Qurilma',
};

export interface SessionCardProps {
  session: Session;
  onRevoke: (session: Session) => void;
  revoking?: boolean;
  disabled?: boolean;
}

/** Bitta faol sessiya: qurilma, IP, kirgan/tugash vaqti va "Chiqarish" tugmasi. */
export function SessionCard({ session, onRevoke, revoking, disabled }: SessionCardProps) {
  const ua = parseUserAgent(session.userAgent);
  const Icon = DEVICE_ICON[ua.device];

  return (
    <Card
      className={cn(
        'flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5',
        session.current && 'border-primary/40 bg-primary-soft/40',
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
        <span
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-lg',
            session.current
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground',
          )}
          aria-hidden
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-medium" title={session.userAgent ?? undefined}>
              <span className="sr-only">{DEVICE_LABEL[ua.device]}: </span>
              {ua.label}
            </h3>
            {session.current && <Badge variant="success">Joriy qurilma</Badge>}
          </div>
          <dl className="mt-1.5 flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-4">
            <div className="flex items-center gap-1.5">
              <Globe className="size-3.5" aria-hidden />
              <dt className="sr-only">IP manzil</dt>
              <dd className="font-mono">{session.ip || "IP noma'lum"}</dd>
            </div>
            <div className="flex gap-1">
              <dt>Kirgan:</dt>
              <dd>
                <time dateTime={session.createdAt} title={formatDateTime(session.createdAt)}>
                  {formatRelative(session.createdAt)}
                </time>
              </dd>
            </div>
            <div className="flex gap-1">
              <dt>Tugaydi:</dt>
              <dd>
                <time dateTime={session.expiresAt} title={formatDateTime(session.expiresAt)}>
                  {formatRelative(session.expiresAt)}
                </time>
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={() => onRevoke(session)}
        loading={revoking}
        disabled={disabled}
        className="self-end text-destructive sm:self-center"
        aria-label={
          session.current ? 'Joriy qurilmadan chiqish' : `${ua.label} sessiyasini yakunlash`
        }
      >
        {!revoking && <LogOut />}
        {session.current ? 'Chiqish' : 'Chiqarish'}
      </Button>
    </Card>
  );
}
