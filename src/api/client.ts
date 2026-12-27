import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import type { ApiError, ApiResponse } from './types';

export const API_URL: string = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';
export const ASSET_URL: string = (
  import.meta.env.VITE_ASSET_URL || 'http://localhost:3000'
).replace(/\/+$/, '');

/**
 * Yagona axios instance. Cookie (accessToken/refreshToken) bilan ishlaydi,
 * shuning uchun `withCredentials: true`.
 *
 * `Content-Type` atayin standart qilib berilmagan: axios oddiy obyektlar uchun
 * `application/json` ni o'zi qo'yadi, `FormData` uchun esa brauzer
 * `multipart/form-data; boundary=…` ni qo'yadi (aks holda FormData JSON'ga aylanib ketadi).
 *
 * @example
 * const langs = await api.get<ApiResponse<Paginated<Language>>>('/languages').then(unwrap);
 */
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

/* ------------------------------------------------------------------ */
/* 401 → refresh → retry                                               */
/* ------------------------------------------------------------------ */

/** Bu yo'llarda 401 refresh'ni ishga tushirmaydi. */
const NO_REFRESH_PATHS = ['/auth/signin', '/auth/signup', '/auth/refresh'];

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<void> | null = null;
let authFailureHandler: (() => void) | null = null;

/**
 * Refresh rad etilganda (401) chaqiriladigan handler. App darajasida bir marta
 * ro'yxatdan o'tkaziladi: foydalanuvchini mehmon holatiga o'tkazadi.
 */
export function setAuthFailureHandler(handler: (() => void) | null) {
  authFailureHandler = handler;
}

function isNoRefreshUrl(url?: string) {
  if (!url) return false;
  return NO_REFRESH_PATHS.some((p) => url.endsWith(p) || url.includes(`${p}?`));
}

/** Bir vaqtning o'zida faqat BITTA refresh so'rovi — qolganlari shu promise'ni kutadi. */
export function refreshSession(): Promise<void> {
  if (!refreshPromise) {
    refreshPromise = api
      .post('/auth/refresh', undefined, { _retry: true } as AxiosRequestConfig)
      .then(() => undefined)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const status = error.response?.status;

    if (status !== 401 || !original || original._retry || isNoRefreshUrl(original.url)) {
      return Promise.reject(error);
    }

    original._retry = true;
    try {
      await refreshSession();
    } catch (refreshError) {
      // Tarmoq yoki server xatosi sessiya tugaganini bildirmaydi
      if (getErrorStatus(refreshError) !== 401) return Promise.reject(refreshError);
      authFailureHandler?.();
      // Server eskirgan cookie'larni tozaladi: ochiq ma'lumot endi mehmon sifatida olinadi
      if (original.method !== 'get' || original.url?.startsWith('/auth/')) {
        return Promise.reject(error);
      }
    }
    return api(original);
  },
);

/* ------------------------------------------------------------------ */
/* Yordamchilar                                                        */
/* ------------------------------------------------------------------ */

/**
 * `{ statusCode, data }` konvertidan `data` ni ajratib oladi.
 *
 * @example
 * const me = await api.get<ApiResponse<Me>>('/auth/me').then(unwrap);
 */
export function unwrap<T>(res: AxiosResponse<ApiResponse<T>>): T {
  return res.data.data;
}

/**
 * Har qanday xatodan foydalanuvchiga ko'rsatiladigan o'zbekcha matn.
 * Backend `message` string yoki string[] bo'lishi mumkin.
 */
export function getErrorMessage(err: unknown, fallback = 'Kutilmagan xatolik yuz berdi'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as Partial<ApiError> | undefined;
    const msg = data?.message;
    if (Array.isArray(msg) && msg.length) return msg.join('\n');
    if (typeof msg === 'string' && msg.trim()) return msg;
    if (!err.response) return "Server bilan aloqa yo'q. Internetni yoki serverni tekshiring.";
    switch (err.response.status) {
      case 400:
        return "So'rov noto'g'ri";
      case 401:
        return 'Avval tizimga kiring';
      case 403:
        return "Bu amal uchun ruxsatingiz yo'q";
      case 404:
        return 'Topilmadi';
      case 409:
        return 'Bunday yozuv allaqachon mavjud';
      case 413:
        return 'Fayl hajmi juda katta';
      case 429:
        return "Juda ko'p so'rov. Birozdan so'ng urinib ko'ring";
      default:
        if (err.response.status >= 500) return 'Serverda xatolik yuz berdi';
    }
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

/** Xatoning HTTP status kodini qaytaradi (tarmoq xatosida `undefined`). */
export function getErrorStatus(err: unknown): number | undefined {
  return axios.isAxiosError(err) ? err.response?.status : undefined;
}

/**
 * `/uploads/avatars/x.png` kabi nisbiy yo'lni to'liq URL ga aylantiradi.
 * To'liq URL yoki `null` bo'lsa o'zgarishsiz qaytaradi.
 */
export function assetUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  return `${ASSET_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

/** Query obyektidan bo'sh qiymatlarni (`''`, `null`, `undefined`) olib tashlaydi. */
export function cleanParams<T extends object>(params?: T): Partial<T> | undefined {
  if (!params) return undefined;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== '' && v !== null && v !== undefined) out[k] = v;
  }
  return out as Partial<T>;
}
