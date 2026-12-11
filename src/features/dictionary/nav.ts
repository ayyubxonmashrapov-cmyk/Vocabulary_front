import { BookOpen, Home } from 'lucide-react';
import type { NavItem } from '@/components/layout/nav-types';

export const navItems: NavItem[] = [
  { to: '/', label: 'Bosh sahifa', icon: Home, section: 'main', order: 10, end: true },
  { to: '/dictionaries', label: "Lug'atlar", icon: BookOpen, section: 'main', order: 20 },
];
