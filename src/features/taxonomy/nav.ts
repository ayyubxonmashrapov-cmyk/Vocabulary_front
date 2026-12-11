import { AudioLines, FolderTree, Globe, Shapes, Tags } from 'lucide-react';
import type { NavItem } from '@/components/layout/nav-types';
import { manage } from '@/features/auth/permissions';

/** "Taksonomiya" bo'limi (NAV_SECTIONS.taxonomy). */
export const navItems: NavItem[] = [
  {
    to: '/admin/languages',
    label: 'Tillar',
    icon: Globe,
    section: 'taxonomy',
    order: 10,
    perm: manage('languages'),
  },
  {
    to: '/admin/parts-of-speech',
    label: "So'z turkumlari",
    icon: Shapes,
    section: 'taxonomy',
    order: 20,
    perm: [...manage('parts-of-speech'), ...manage('pos-property-categories')],
  },
  {
    to: '/admin/property-categories',
    label: 'Xususiyat kategoriyalari',
    icon: FolderTree,
    section: 'taxonomy',
    order: 30,
    perm: manage('property-categories'),
  },
  {
    to: '/admin/properties',
    label: 'Xususiyatlar',
    icon: Tags,
    section: 'taxonomy',
    order: 40,
    perm: manage('properties'),
  },
  {
    to: '/admin/pronunciation-categories',
    label: 'Talaffuz kategoriyalari',
    icon: AudioLines,
    section: 'taxonomy',
    order: 50,
    perm: manage('pronunciation-categories'),
  },
];
