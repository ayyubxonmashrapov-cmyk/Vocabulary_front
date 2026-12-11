/**
 * API turlari.
 *
 * - DTO (so'rov tanasi) va query turlari `schema.d.ts` dan olinadi
 *   (`npm run gen:api` bilan docs/openapi.json dan generatsiya qilinadi).
 * - Swagger'da javob sxemalari yo'q, shuning uchun entity interfeyslari
 *   backend servislaridagi `select`/`include` lar asosida qo'lda yozilgan
 *   (../Vocabulary/src/module/*.service.ts, prisma/schema.prisma).
 */
import type { components, operations } from './schema';

/* ------------------------------------------------------------------ */
/* Konvert va pagination                                               */
/* ------------------------------------------------------------------ */

/** Muvaffaqiyatli javob: `{ statusCode, data }` */
export interface ApiResponse<T> {
  statusCode: number;
  data: T;
}

/** Xato javobi: `{ statusCode, message, error }` */
export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}

export interface PageMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Sahifalangan ro'yxat: `data = { items, meta }` */
export interface Paginated<T> {
  items: T[];
  meta: PageMeta;
}

/** Barcha ro'yxat endpointlari uchun umumiy query (`limit` ≤ 100). */
export interface PageQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export type ID = number;

/* ------------------------------------------------------------------ */
/* Generatsiya qilingan turlardan yordamchilar                         */
/* ------------------------------------------------------------------ */

type Schemas = components['schemas'];
/** `Dto<'CreateLanguageDto'>` → so'rov tanasi turi */
export type Dto<K extends keyof Schemas> = Schemas[K];
/** `QueryOf<'LanguageController_findAll'>` → GET ro'yxat query turi */
export type QueryOf<K extends keyof operations> = NonNullable<
  operations[K] extends { parameters: { query?: infer Q } } ? Q : never
>;

type Simplify<T> = { [K in keyof T]: T[K] } & {};

/**
 * Generatsiya qilingan DTO'ni backend haqiqatiga moslaydi:
 * - `Opt` — backend default qiymat beradigan maydonlar (`position`, `isRtl`, …). openapi-typescript
 *   `default` bor maydonlarni majburiy qilib qo'yadi, aslida ular ixtiyoriy;
 * - `Null` — Prisma'da nullable ustunlar: `null` yuborilsa qiymat tozalanadi.
 */
type FixDto<T, Opt extends keyof T = never, Null extends keyof T = never> = Simplify<
  Omit<T, Opt | Null> & { [P in Opt]?: T[P] } & { [P in Null]?: Exclude<T[P], undefined> | null }
>;

export type Gender = 'male' | 'female';
export type CefrLevel = 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2';
export const CEFR_LEVELS: CefrLevel[] = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];
export const GENDER_LABELS: Record<Gender, string> = { male: 'Erkak', female: 'Ayol' };

/* ------------------------------------------------------------------ */
/* Auth                                                                */
/* ------------------------------------------------------------------ */

/** GET /auth/me */
export interface Me {
  id: ID;
  username: string;
  firstName: string;
  lastName: string;
  profileImage: string | null;
  gender: Gender;
  /** ISO sana-vaqt */
  birthDate: string;
  phoneNumber: string | null;
  /** Rol nomlari, masalan `['superadmin']` */
  roles: string[];
  /** `"resource:action"` ko'rinishidagi samarali ruxsatlar */
  permissions: string[];
}

/** GET /auth/sessions elementi */
export interface Session {
  id: string;
  createdAt: string;
  expiresAt: string;
  userAgent: string | null;
  ip: string | null;
  /** Joriy qurilma sessiyasimi */
  current: boolean;
}

export type SignInDto = Dto<'SignInDto'>;
export type SignUpDto = Dto<'SignUpDto'>;

/* ------------------------------------------------------------------ */
/* Foydalanuvchilar, rollar, ruxsatlar                                 */
/* ------------------------------------------------------------------ */

export interface Role {
  id: ID;
  title: string;
  description: string | null;
}

/** GET /roles elementi */
export interface RoleListItem extends Role {
  _count: { users: number; permissions: number };
}

/** GET /roles/:id */
export interface RoleDetail extends Role {
  permissions: { permission: Permission }[];
  _count: { users: number };
}

export interface Permission {
  id: ID;
  resource: string;
  action: string;
  description: string | null;
}

/** GET /users, /users/:id, /users/me (USER_SELECT) */
export interface User {
  id: ID;
  username: string;
  firstName: string;
  lastName: string;
  profileImage: string | null;
  gender: Gender;
  birthDate: string;
  phoneNumber: string | null;
  roles: { role: Pick<Role, 'id' | 'title'> }[];
}

export type UserBrief = Pick<User, 'id' | 'username' | 'firstName' | 'lastName'>;

export interface UserRole {
  userId: ID;
  roleId: ID;
  user: UserBrief;
  role: Role;
}

export interface RolePermission {
  roleId: ID;
  permissionId: ID;
  role: Role;
  permission: Permission;
}

export interface UserPermission {
  userId: ID;
  permissionId: ID;
  isAllowed: boolean;
  user: UserBrief;
  permission: Permission;
}

export type CreateUserDto = FixDto<Dto<'CreateUserDto'>, never, 'profileImage' | 'phoneNumber'>;
export type UpdateUserDto = Partial<
  FixDto<Dto<'UpdateUserDto'>, never, 'profileImage' | 'phoneNumber'>
>;
export type UpdateMeDto = Partial<FixDto<Dto<'UpdateMeDto'>, never, 'phoneNumber'>>;
export type ChangePasswordDto = Dto<'ChangePasswordDto'>;
export type CreateRoleDto = FixDto<Dto<'CreateRoleDto'>, never, 'description'>;
export type UpdateRoleDto = Partial<FixDto<Dto<'UpdateRoleDto'>, never, 'description'>>;
export type CreatePermissionDto = FixDto<Dto<'CreatePermissionDto'>, never, 'description'>;
export type UpdatePermissionDto = Partial<FixDto<Dto<'UpdatePermissionDto'>, never, 'description'>>;
export type CreateUserRoleDto = Dto<'CreateUserRoleDto'>;
export type CreateRolePermissionDto = Dto<'CreateRolePermissionDto'>;
export type CreateUserPermissionDto = Dto<'CreateUserPermissionDto'>;
/** Backendda `PickType` (Partial emas): `isAllowed` majburiy. */
export type UpdateUserPermissionDto = Dto<'UpdateUserPermissionDto'>;

export type UserQuery = QueryOf<'UserController_findAll'>;
export type RoleQuery = QueryOf<'RoleController_findAll'>;
export type PermissionQuery = QueryOf<'PermissionController_findAll'>;
export type UserRoleQuery = QueryOf<'UserRoleController_findAll'>;
export type RolePermissionQuery = QueryOf<'RolePermissionController_findAll'>;
export type UserPermissionQuery = QueryOf<'UserPermissionController_findAll'>;

/* ------------------------------------------------------------------ */
/* Taksonomiya                                                         */
/* ------------------------------------------------------------------ */

export interface Language {
  id: ID;
  title: string;
  nativeTitle: string;
  shortCode: string;
  isRtl: boolean;
}

export type LanguageBrief = Pick<Language, 'id' | 'title' | 'shortCode'>;

export interface PartOfSpeech {
  id: ID;
  languageId: ID;
  title: string;
  shortTitle: string | null;
  description: string | null;
  position: number;
  /** Faqat GET /parts-of-speech/:id da */
  language?: Language;
}

export interface PropertyCategory {
  id: ID;
  languageId: ID;
  title: string;
  description: string | null;
  isMutuallyExclusive: boolean;
  position: number;
  /** Faqat GET /property-categories/:id da */
  language?: Language;
}

/** Turkum ↔ xususiyat kategoriyasi bog'lanishi */
export interface PosPropertyCategory {
  partOfSpeechId: ID;
  propertyCategoryId: ID;
  partOfSpeech: PartOfSpeech;
  propertyCategory: PropertyCategory;
}

export interface Property {
  id: ID;
  categoryId: ID;
  value: string;
  description: string | null;
  position: number;
  /** Faqat GET /properties/:id da */
  category?: PropertyCategory;
}

export interface PronunciationCategory {
  id: ID;
  languageId: ID;
  title: string;
  description: string | null;
  position: number;
  /** Faqat GET /pronunciation-categories/:id da */
  language?: Language;
}

export type CreateLanguageDto = FixDto<Dto<'CreateLanguageDto'>, 'isRtl'>;
export type UpdateLanguageDto = Partial<CreateLanguageDto>;
export type CreatePartOfSpeechDto = FixDto<
  Dto<'CreatePartOfSpeechDto'>,
  'position',
  'shortTitle' | 'description'
>;
export type UpdatePartOfSpeechDto = Partial<CreatePartOfSpeechDto>;
export type CreatePropertyCategoryDto = FixDto<
  Dto<'CreatePropertyCategoryDto'>,
  'position' | 'isMutuallyExclusive',
  'description'
>;
export type UpdatePropertyCategoryDto = Partial<CreatePropertyCategoryDto>;
export type CreatePosPropertyCategoryDto = Dto<'CreatePosPropertyCategoryDto'>;
export type CreatePropertyDto = FixDto<Dto<'CreatePropertyDto'>, 'position', 'description'>;
export type UpdatePropertyDto = Partial<CreatePropertyDto>;
export type CreatePronunciationCategoryDto = FixDto<
  Dto<'CreatePronunciationCategoryDto'>,
  'position',
  'description'
>;
export type UpdatePronunciationCategoryDto = Partial<CreatePronunciationCategoryDto>;

export type LanguageQuery = QueryOf<'LanguageController_findAll'>;
export type PartOfSpeechQuery = QueryOf<'PartOfSpeechController_findAll'>;
export type PropertyCategoryQuery = QueryOf<'PropertyCategoryController_findAll'>;
export type PosPropertyCategoryQuery = QueryOf<'PosPropertyCategoryController_findAll'>;
export type PropertyQuery = QueryOf<'PropertyController_findAll'>;
export type PronunciationCategoryQuery = QueryOf<'PronunciationCategoryController_findAll'>;

/* ------------------------------------------------------------------ */
/* Lug'at, so'z, ma'no                                                 */
/* ------------------------------------------------------------------ */

/** GET /dictionaries va /dictionaries/:id */
export interface Dictionary {
  id: ID;
  title: string;
  description: string | null;
  sourceLanguageId: ID;
  targetLanguageId: ID;
  wordCount: number;
  isActive: boolean;
  sourceLanguage: LanguageBrief;
  targetLanguage: LanguageBrief;
}

/** So'z maydonlari (GET /words/:id va mutatsiya javoblarida ham shu asos) */
export interface Word {
  id: ID;
  dictionaryId: ID;
  partOfSpeechId: ID;
  value: string;
  normalizedValue: string;
  partOfSpeech: Pick<PartOfSpeech, 'id' | 'title'>;
}

/** GET /words elementi: birinchi ma'no (position, keyin id bo'yicha) yoki `null` */
export interface WordListItem extends Word {
  firstMeaning: Pick<Meaning, 'id' | 'shortValue' | 'value' | 'cefrLevel'> | null;
}

export interface Example {
  id: ID;
  meaningId: ID;
  /** Misol matni */
  value: string;
  /** Tarjimasi / izohi */
  usage: string;
}

export interface Meaning {
  id: ID;
  wordId: ID;
  shortValue: string | null;
  value: string;
  normalizedValue: string | null;
  notes: string | null;
  cefrLevel: CefrLevel | null;
  position: number;
}

/** GET /meanings/:id */
export interface MeaningDetail extends Meaning {
  word: Pick<Word, 'id' | 'value'>;
  examples: Example[];
  properties: { property: Property }[];
}

export interface MeaningProperty {
  meaningId: ID;
  propertyId: ID;
  meaning: Meaning;
  property: Property & { category: PropertyCategory };
}

export interface Pronunciation {
  id: ID;
  wordId: ID;
  categoryId: ID;
  value: string;
  /** Audio fayl yo'li yoki URL */
  audio: string | null;
  /** Ro'yxatda `{id,title}`, /pronunciations/:id da to'liq kategoriya */
  category: Pick<PronunciationCategory, 'id' | 'title'> & Partial<PronunciationCategory>;
}

/** GET /words/:id — so'z sahifasi uchun to'liq daraxt */
export interface WordDetail extends Omit<Word, 'partOfSpeech'> {
  dictionary: Pick<Dictionary, 'id' | 'title'>;
  partOfSpeech: Pick<PartOfSpeech, 'id' | 'title'>;
  meanings: Array<
    Meaning & {
      examples: Example[];
      properties: {
        property: Pick<Property, 'id' | 'value'> & {
          category: Pick<PropertyCategory, 'id' | 'title'>;
        };
      }[];
    }
  >;
  pronunciations: Pronunciation[];
}

export type CreateDictionaryDto = FixDto<Dto<'CreateDictionaryDto'>, 'isActive', 'description'>;
export type UpdateDictionaryDto = Partial<CreateDictionaryDto>;
export type CreateWordDto = Dto<'CreateWordDto'>;
export type UpdateWordDto = Partial<CreateWordDto>;
export type CreateMeaningDto = FixDto<
  Dto<'CreateMeaningDto'>,
  'position',
  'shortValue' | 'normalizedValue' | 'notes' | 'cefrLevel'
>;
export type UpdateMeaningDto = Partial<CreateMeaningDto>;
export type CreateMeaningPropertyDto = Dto<'CreateMeaningPropertyDto'>;
export type CreateExampleDto = Dto<'CreateExampleDto'>;
export type UpdateExampleDto = Partial<CreateExampleDto>;
export type CreatePronunciationDto = FixDto<Dto<'CreatePronunciationDto'>, never, 'audio'>;
export type UpdatePronunciationDto = Partial<CreatePronunciationDto>;

export type DictionaryQuery = QueryOf<'DictionaryController_findAll'>;
export type WordQuery = QueryOf<'WordController_findAll'>;
export type MeaningQuery = QueryOf<'MeaningController_findAll'>;
export type MeaningPropertyQuery = QueryOf<'MeaningPropertyController_findAll'>;
export type ExampleQuery = QueryOf<'ExampleController_findAll'>;
export type PronunciationQuery = QueryOf<'PronunciationController_findAll'>;
