import { BrainCircuit, Flame, ListChecks } from 'lucide-react';
import type { NavItem } from '@/components/layout/nav-types';

export const navItems: NavItem[] = [
  { to: '/study', label: "O'rganish", icon: BrainCircuit, section: 'main', order: 40 },
  { to: '/study/quiz', label: 'Testlar', icon: ListChecks, section: 'main', order: 45 },
  { to: '/progress', label: 'Natijalarim', icon: Flame, section: 'main', order: 50 },
];
