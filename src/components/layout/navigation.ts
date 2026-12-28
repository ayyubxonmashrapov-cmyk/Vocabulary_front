import { navItems as accountNav } from '@/features/account/nav';
import { navItems as adminUsersNav } from '@/features/admin-users/nav';
import { navItems as dictionaryNav } from '@/features/dictionary/nav';
import { navItems as discoveryNav } from '@/features/discovery/nav';
import { navItems as studyNav } from '@/features/study/nav';
import { navItems as taxonomyNav } from '@/features/taxonomy/nav';
import { navItems as wordListsNav } from '@/features/word-lists/nav';
import { navItems as wordRelationsNav } from '@/features/word-relations/nav';
import { NAV_SECTIONS, type NavItem, type NavSection } from './nav-types';

/** Har bir feature o'z `nav.ts` faylida `navItems` eksport qiladi — bu yerda birlashtiriladi. */
export const allNavItems: NavItem[] = [
  ...dictionaryNav,
  ...accountNav,
  ...adminUsersNav,
  ...taxonomyNav,
  // Learner features (Phase 0)
  ...wordListsNav,
  ...studyNav,
  ...discoveryNav,
  ...wordRelationsNav,
];

export interface NavGroup {
  section: NavSection;
  label: string;
  items: NavItem[];
}

/** Ruxsat bo'yicha filtrlab, bo'limlarga guruhlaydi. Mehmonga "Hisob" bo'limi ko'rsatilmaydi. */
export function buildNav(
  can: (perm: NavItem['perm'], mode?: NavItem['permMode']) => boolean,
  isAuthenticated: boolean,
): NavGroup[] {
  return (Object.keys(NAV_SECTIONS) as NavSection[])
    .filter((section) => isAuthenticated || section !== 'account')
    .map((section) => ({
      section,
      label: NAV_SECTIONS[section],
      items: allNavItems
        .filter((i) => i.section === section && can(i.perm, i.permMode))
        .sort((a, b) => (a.order ?? 100) - (b.order ?? 100)),
    }))
    .filter((g) => g.items.length > 0);
}
