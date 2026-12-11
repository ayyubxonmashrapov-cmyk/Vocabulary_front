import type { Permission, Role, User, UserPermission } from '@/api/types';
import { PERMISSION_KEYS, SUPERADMIN_ROLE } from '@/features/auth';

/**
 * Tizim (seed qilinadigan) ruxsatlari — backend `ALL_PERMISSIONS`
 * (../Vocabulary/src/common/helper/permissions.ts) bilan bir xil ro'yxat.
 * Ularning resource/action qiymatini o'zgartirib ham, o'chirib ham bo'lmaydi (403).
 */
const SYSTEM_KEYS: ReadonlySet<string> = new Set(PERMISSION_KEYS);

export const permissionKey = (p: Pick<Permission, 'resource' | 'action'>) =>
  `${p.resource}:${p.action}`;

export const isSystemPermission = (p: Pick<Permission, 'resource' | 'action'>) =>
  SYSTEM_KEYS.has(permissionKey(p));

export const isSuperadminRole = (role: Pick<Role, 'title'>) => role.title === SUPERADMIN_ROLE;

export const isSuperadminUser = (user: Pick<User, 'roles'>) =>
  user.roles.some((r) => r.role.title === SUPERADMIN_ROLE);

/* ------------------------------------------------------------------ */
/* Nomlar                                                              */
/* ------------------------------------------------------------------ */

const RESOURCE_LABELS: Record<string, string> = {
  words: "So'zlar",
  meanings: "Ma'nolar",
  'meaning-properties': "Ma'no xususiyatlari",
  examples: 'Misollar',
  dictionaries: "Lug'atlar",
  languages: 'Tillar',
  'parts-of-speech': "So'z turkumlari",
  'pos-property-categories': "Turkum ↔ kategoriya bog'lanishi",
  properties: 'Xususiyatlar',
  'property-categories': 'Xususiyat kategoriyalari',
  pronunciations: 'Talaffuzlar',
  'pronunciation-categories': 'Talaffuz kategoriyalari',
  users: 'Foydalanuvchilar',
  roles: 'Rollar',
  permissions: 'Ruxsatlar',
  'user-roles': 'Foydalanuvchi rollari',
  'role-permissions': 'Rol ruxsatlari',
  'user-permissions': 'Maxsus ruxsatlar',
};

const ACTION_LABELS: Record<string, string> = {
  read: "Ko'rish",
  create: 'Yaratish',
  update: 'Tahrirlash',
  delete: "O'chirish",
};

/** Ma'lum amallarning ustun tartibi; qolganlari alifbo bo'yicha oxirida. */
const ACTION_ORDER = ['read', 'create', 'update', 'delete'];

export const resourceLabel = (resource: string) => RESOURCE_LABELS[resource] ?? resource;
export const actionLabel = (action: string) => ACTION_LABELS[action] ?? action;

export function sortActions(actions: Iterable<string>): string[] {
  return [...new Set(actions)].sort((a, b) => {
    const ia = ACTION_ORDER.indexOf(a);
    const ib = ACTION_ORDER.indexOf(b);
    if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    return a.localeCompare(b);
  });
}

/** Standart amallar — yangi ruxsat formasi uchun takliflar. */
export const COMMON_ACTIONS = ACTION_ORDER;

/* ------------------------------------------------------------------ */
/* Guruhlash va samarali ruxsatlar                                     */
/* ------------------------------------------------------------------ */

export interface PermissionGroup {
  resource: string;
  label: string;
  items: Permission[];
}

/** Ruxsatlarni resurs bo'yicha guruhlaydi (resurs nomi va amal tartibida). */
export function groupByResource(permissions: readonly Permission[]): PermissionGroup[] {
  const map = new Map<string, Permission[]>();
  for (const p of permissions) {
    const list = map.get(p.resource) ?? [];
    list.push(p);
    map.set(p.resource, list);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([resource, items]) => {
      const order = sortActions(items.map((i) => i.action));
      return {
        resource,
        label: resourceLabel(resource),
        items: [...items].sort((a, b) => order.indexOf(a.action) - order.indexOf(b.action)),
      };
    });
}

export interface EffectiveEntry {
  key: string;
  permission: Permission;
  /** Rol orqali berilganmi */
  fromRole: boolean;
  /** Override bo'lsa — uning qiymati */
  override?: boolean;
  /** Natija: foydalanuvchida bu ruxsat bormi */
  granted: boolean;
}

/**
 * Backend `getEffectivePermissions` bilan bir xil qoida:
 * rol ruxsatlari ∪ override(true) − override(false). Taqiq har doim ustun.
 */
export function computeEffective(
  rolePermissions: readonly Permission[],
  overrides: readonly UserPermission[],
): EffectiveEntry[] {
  const map = new Map<string, EffectiveEntry>();
  for (const p of rolePermissions) {
    const key = permissionKey(p);
    map.set(key, { key, permission: p, fromRole: true, granted: true });
  }
  for (const o of overrides) {
    const key = permissionKey(o.permission);
    const prev = map.get(key);
    map.set(key, {
      key,
      permission: o.permission,
      fromRole: prev?.fromRole ?? false,
      override: o.isAllowed,
      granted: o.isAllowed,
    });
  }
  return [...map.values()].sort((a, b) => a.key.localeCompare(b.key));
}

/** Override'ning rol ruxsatiga nisbatan ta'sirini tushuntiruvchi matn. */
export function overrideEffectHint(isAllowed: boolean, fromRole: boolean): string {
  if (isAllowed) {
    return fromRole
      ? 'Rol allaqachon beradi — rol olib tashlansa ham ruxsat qoladi'
      : "Qo'shimcha ruxsat — rollarda yo'q";
  }
  return fromRole
    ? 'Rol orqali berilgan ruxsatni bekor qiladi'
    : "Rollarda yo'q — kelajakda rol bersa ham taqiqlangan bo'ladi";
}
