import { KeyRound, MonitorSmartphone, UserRound } from 'lucide-react';
import { TabsNav } from '@/components/ui';

const ITEMS = [
  {
    to: '/profile',
    end: true,
    label: (
      <>
        <UserRound aria-hidden />
        Profil
      </>
    ),
  },
  {
    to: '/profile/security',
    label: (
      <>
        <KeyRound aria-hidden />
        Xavfsizlik
      </>
    ),
  },
  {
    to: '/profile/sessions',
    label: (
      <>
        <MonitorSmartphone aria-hidden />
        Sessiyalar
      </>
    ),
  },
];

/** /profile, /profile/security, /profile/sessions uchun umumiy ichki navigatsiya. */
export function AccountTabs() {
  return <TabsNav aria-label="Hisob bo'limlari" items={ITEMS} className="mb-6" />;
}
