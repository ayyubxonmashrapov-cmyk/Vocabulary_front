import type { LucideIcon } from 'lucide-react';
import type { PermissionInput, PermissionMode } from '@/features/auth/permissions';

/** Sidebar bo'limlari (tartib bo'yicha). */
export const NAV_SECTIONS = {
  main: 'Asosiy',
  taxonomy: 'Taksonomiya',
  account: 'Hisob',
  admin: 'Boshqaruv',
} as const;

export type NavSection = keyof typeof NAV_SECTIONS;

export interface NavItem {
  /** Marshrut, masalan `/dictionaries` */
  to: string;
  /** O'zbekcha nom */
  label: string;
  icon: LucideIcon;
  section: NavSection;
  /** Bo'lim ichidagi tartib (kichigi tepada). Default 100. */
  order?: number;
  /** Ruxsat (default mode: `any`). Berilmasa — hamma ko'radi (`account` bo'limi — faqat tizimga kirganlar). */
  perm?: PermissionInput;
  permMode?: PermissionMode;
  /** NavLink `end` — faqat aniq mos kelganda faol (masalan `/`) */
  end?: boolean;
}
