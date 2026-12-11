/**
 * Backend'dagi barcha ruxsat kalitlari (`resource:action`), manba:
 * ../Vocabulary/src/common/helper/permissions.ts. O'qish (GET) endpointlari
 * odatda istalgan tizimga kirgan foydalanuvchi uchun ochiq — faqat `users:read` bundan mustasno.
 */
export const PERMISSION_KEYS = [
  'words:create',
  'words:update',
  'words:delete',
  'meanings:create',
  'meanings:update',
  'meanings:delete',
  'meaning-properties:create',
  'meaning-properties:delete',
  'examples:create',
  'examples:update',
  'examples:delete',
  'dictionaries:create',
  'dictionaries:update',
  'dictionaries:delete',
  'languages:create',
  'languages:update',
  'languages:delete',
  'parts-of-speech:create',
  'parts-of-speech:update',
  'parts-of-speech:delete',
  'pos-property-categories:create',
  'pos-property-categories:delete',
  'properties:create',
  'properties:update',
  'properties:delete',
  'property-categories:create',
  'property-categories:update',
  'property-categories:delete',
  'pronunciations:create',
  'pronunciations:update',
  'pronunciations:delete',
  'pronunciation-categories:create',
  'pronunciation-categories:update',
  'pronunciation-categories:delete',
  'users:read',
  'users:create',
  'users:update',
  'users:delete',
  'roles:create',
  'roles:update',
  'roles:delete',
  'permissions:create',
  'permissions:update',
  'permissions:delete',
  'user-roles:create',
  'user-roles:delete',
  'role-permissions:create',
  'role-permissions:delete',
  'user-permissions:create',
  'user-permissions:update',
  'user-permissions:delete',
  // Learner features (Phase 0)
  'word-relations:create',
  'word-relations:update',
  'word-relations:delete',
  'word-of-the-day:update',
] as const;

export type PermissionKey = (typeof PERMISSION_KEYS)[number];

/** Bitta kalit yoki kalitlar ro'yxati. */
export type PermissionInput = PermissionKey | readonly PermissionKey[];

/** `'any'` — kamida bittasi (default), `'all'` — hammasi. */
export type PermissionMode = 'any' | 'all';

export const SUPERADMIN_ROLE = 'superadmin';

/** Resursning boshqaruv ruxsatlari (create/update/delete) — admin sahifa/nav uchun qulay. */
export function manage(resource: string): PermissionKey[] {
  return PERMISSION_KEYS.filter((k) => k.startsWith(`${resource}:`) && !k.endsWith(':read'));
}

export function checkPermission(
  granted: ReadonlySet<string>,
  isSuperadmin: boolean,
  required: PermissionInput | undefined,
  mode: PermissionMode = 'any',
): boolean {
  if (!required) return true;
  if (isSuperadmin) return true;
  const list: readonly string[] = typeof required === 'string' ? [required] : required;
  if (list.length === 0) return true;
  return mode === 'all' ? list.every((p) => granted.has(p)) : list.some((p) => granted.has(p));
}
