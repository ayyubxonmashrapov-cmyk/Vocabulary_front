import { History, Sparkles } from 'lucide-react';
import type { NavItem } from '@/components/layout/nav-types';

export const navItems: NavItem[] = [
  { to: '/word-of-the-day', label: "Kun so'zi", icon: Sparkles, section: 'main', order: 25 },
  { to: '/history', label: 'Tarix', icon: History, section: 'main', order: 60 },
];
