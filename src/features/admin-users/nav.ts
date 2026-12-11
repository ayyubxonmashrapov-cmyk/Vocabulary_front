import { KeySquare, ShieldCheck, Users } from 'lucide-react';
import type { NavItem } from '@/components/layout/nav-types';
import { manage } from '@/features/auth/permissions';

export const navItems: NavItem[] = [
  {
    to: '/admin/users',
    label: 'Foydalanuvchilar',
    icon: Users,
    section: 'admin',
    order: 10,
    perm: 'users:read',
  },
  {
    to: '/admin/roles',
    label: 'Rollar',
    icon: ShieldCheck,
    section: 'admin',
    order: 20,
    perm: [...manage('roles'), ...manage('role-permissions')],
  },
  {
    to: '/admin/permissions',
    label: 'Ruxsatlar',
    icon: KeySquare,
    section: 'admin',
    order: 30,
    perm: manage('permissions'),
  },
];
