/**
 * Barcha backend resurslari uchun tayyor CRUD hook'lari (createResourceHooks).
 * Bir resurs bir nechta feature'da ishlatilsa ham query kalitlari bir xil bo'ladi —
 * shuning uchun yangi hook YARATMANG, shu yerdagisini import qiling.
 *
 * Query kaliti = resurs nomi (API yo'li): `['languages', 'list', query]`, `['languages', 'detail', '5']`.
 *
 * Kompozit kalitli resurslar (user-roles, role-permissions, user-permissions,
 * pos-property-categories, meaning-properties) uchun `useRemove().mutate('3/7')`,
 * `useOne('3/7')` — id o'rniga `a/b` yo'li beriladi.
 */
import { createResourceHooks } from './crud';
import type * as T from './types';

/* ---------- Foydalanuvchilar va ruxsatlar ---------- */

/** `['roles']` ham invalidatsiya qilinadi: rollardagi foydalanuvchilar soni (`_count.users`) o'zgaradi. */
export const userHooks = createResourceHooks<T.User, T.CreateUserDto, T.UpdateUserDto, T.UserQuery>(
  'users',
  { label: 'Foydalanuvchi', invalidates: ['roles'] },
);

export const roleHooks = createResourceHooks<
  T.RoleListItem,
  T.CreateRoleDto,
  T.UpdateRoleDto,
  T.RoleQuery,
  T.RoleDetail
>('roles', { label: 'Rol' });

export const permissionHooks = createResourceHooks<
  T.Permission,
  T.CreatePermissionDto,
  T.UpdatePermissionDto,
  T.PermissionQuery
>('permissions', { label: 'Ruxsat' });

export const userRoleHooks = createResourceHooks<
  T.UserRole,
  T.CreateUserRoleDto,
  never,
  T.UserRoleQuery
>('user-roles', { label: 'Rol biriktirish', invalidates: ['users', 'roles', 'auth'] });

export const rolePermissionHooks = createResourceHooks<
  T.RolePermission,
  T.CreateRolePermissionDto,
  never,
  T.RolePermissionQuery
>('role-permissions', { label: 'Rol ruxsati', invalidates: ['roles', 'auth'] });

export const userPermissionHooks = createResourceHooks<
  T.UserPermission,
  T.CreateUserPermissionDto,
  T.UpdateUserPermissionDto,
  T.UserPermissionQuery
>('user-permissions', { label: 'Foydalanuvchi ruxsati', invalidates: ['auth'] });

/* ---------- Taksonomiya ---------- */

export const languageHooks = createResourceHooks<
  T.Language,
  T.CreateLanguageDto,
  T.UpdateLanguageDto,
  T.LanguageQuery
>('languages', { label: 'Til' });

export const partOfSpeechHooks = createResourceHooks<
  T.PartOfSpeech,
  T.CreatePartOfSpeechDto,
  T.UpdatePartOfSpeechDto,
  T.PartOfSpeechQuery
>('parts-of-speech', { label: "So'z turkumi" });

export const propertyCategoryHooks = createResourceHooks<
  T.PropertyCategory,
  T.CreatePropertyCategoryDto,
  T.UpdatePropertyCategoryDto,
  T.PropertyCategoryQuery
>('property-categories', { label: 'Xususiyat kategoriyasi' });

export const posPropertyCategoryHooks = createResourceHooks<
  T.PosPropertyCategory,
  T.CreatePosPropertyCategoryDto,
  never,
  T.PosPropertyCategoryQuery
>('pos-property-categories', { label: "Bog'lanish" });

export const propertyHooks = createResourceHooks<
  T.Property,
  T.CreatePropertyDto,
  T.UpdatePropertyDto,
  T.PropertyQuery
>('properties', { label: 'Xususiyat' });

export const pronunciationCategoryHooks = createResourceHooks<
  T.PronunciationCategory,
  T.CreatePronunciationCategoryDto,
  T.UpdatePronunciationCategoryDto,
  T.PronunciationCategoryQuery
>('pronunciation-categories', { label: 'Talaffuz kategoriyasi' });

/* ---------- Lug'at ---------- */

export const dictionaryHooks = createResourceHooks<
  T.Dictionary,
  T.CreateDictionaryDto,
  T.UpdateDictionaryDto,
  T.DictionaryQuery
>('dictionaries', { label: "Lug'at" });

export const wordHooks = createResourceHooks<
  T.WordListItem,
  T.CreateWordDto,
  T.UpdateWordDto,
  T.WordQuery,
  T.WordDetail
>('words', { label: "So'z", invalidates: ['dictionaries'] });

export const meaningHooks = createResourceHooks<
  T.Meaning,
  T.CreateMeaningDto,
  T.UpdateMeaningDto,
  T.MeaningQuery,
  T.MeaningDetail
>('meanings', { label: "Ma'no", invalidates: ['words'] });

export const meaningPropertyHooks = createResourceHooks<
  T.MeaningProperty,
  T.CreateMeaningPropertyDto,
  never,
  T.MeaningPropertyQuery
>('meaning-properties', { label: 'Xususiyat', invalidates: ['meanings', 'words'] });

export const exampleHooks = createResourceHooks<
  T.Example,
  T.CreateExampleDto,
  T.UpdateExampleDto,
  T.ExampleQuery
>('examples', { label: 'Misol', invalidates: ['meanings', 'words'] });

export const pronunciationHooks = createResourceHooks<
  T.Pronunciation,
  T.CreatePronunciationDto,
  T.UpdatePronunciationDto,
  T.PronunciationQuery
>('pronunciations', { label: 'Talaffuz', invalidates: ['words'] });
