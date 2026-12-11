import { Cake, Phone, ShieldCheck, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';
import { GENDER_LABELS, type User } from '@/api/types';
import { Avatar, Badge, Card, CardContent } from '@/components/ui';
import { formatDate, fullName } from '@/lib/format';
import { SUPERADMIN_ROLE } from '@/features/auth';

function Detail({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-muted-foreground [&_svg]:size-4" aria-hidden>
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="break-words text-sm font-medium">{value}</dd>
      </div>
    </div>
  );
}

/** Profil xulosasi: katta avatar, ism, @username, rollar, shaxsiy ma'lumotlar. */
export function ProfileCard({ user }: { user: User }) {
  const name = fullName(user);
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-5 pt-6 text-center sm:pt-6">
        <Avatar src={user.profileImage} name={name} size="xl" />
        <div className="min-w-0 max-w-full">
          <h2 className="break-words text-xl font-semibold tracking-tight">{name}</h2>
          <p className="mt-0.5 break-all font-mono text-sm text-muted-foreground">
            @{user.username}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-1.5" aria-label="Rollar">
          {user.roles.length ? (
            user.roles.map(({ role }) => (
              <Badge
                key={role.id}
                variant={role.title === SUPERADMIN_ROLE ? 'primary' : 'outline'}
                className="capitalize"
              >
                {role.title === SUPERADMIN_ROLE && <ShieldCheck className="size-3.5" aria-hidden />}
                {role.title}
              </Badge>
            ))
          ) : (
            <Badge>Rol biriktirilmagan</Badge>
          )}
        </div>
        <dl className="grid w-full gap-4 border-t border-border pt-5 text-left">
          <Detail icon={<UserRound />} label="Jinsi" value={GENDER_LABELS[user.gender] ?? '—'} />
          <Detail icon={<Cake />} label="Tug'ilgan sana" value={formatDate(user.birthDate)} />
          <Detail
            icon={<Phone />}
            label="Telefon"
            value={user.phoneNumber || <span className="text-muted-foreground">Kiritilmagan</span>}
          />
        </dl>
      </CardContent>
    </Card>
  );
}
