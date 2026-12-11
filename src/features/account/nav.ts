import { KeyRound, MonitorSmartphone, UserRound } from 'lucide-react';
import type { NavItem } from '@/components/layout/nav-types';

export const navItems: NavItem[] = [
  { to: '/profile', label: 'Profil', icon: UserRound, section: 'account', order: 10, end: true },
  { to: '/profile/security', label: 'Xavfsizlik', icon: KeyRound, section: 'account', order: 20 },
  {
    to: '/profile/sessions',
    label: 'Sessiyalar',
    icon: MonitorSmartphone,
    section: 'account',
    order: 30,
  },
];
