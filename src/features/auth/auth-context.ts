import { createContext } from 'react';
import type { Me, SignInDto, SignUpDto } from '@/api/types';
import type { PermissionInput, PermissionMode } from './permissions';

export interface AuthContextValue {
  /** Joriy foydalanuvchi; tizimga kirmagan bo'lsa `null` */
  user: Me | null;
  /** Samarali ruxsatlar to'plami (`"resource:action"`) */
  permissions: ReadonlySet<string>;
  /** Birinchi /auth/me so'rovi davom etmoqda */
  isLoading: boolean;
  isAuthenticated: boolean;
  isSuperadmin: boolean;
  /** Kirish; muvaffaqiyatli bo'lsa `Me` qaytaradi. Xatoni o'zi toast qilmaydi (formada ko'rsating). */
  signin: (dto: SignInDto) => Promise<Me>;
  /** Ro'yxatdan o'tish (backend darhol sessiya ochadi). */
  signup: (dto: SignUpDto) => Promise<Me>;
  /** Joriy qurilmadan chiqish → bosh sahifa (mehmon sifatida) */
  signout: () => Promise<void>;
  /** Barcha qurilmalardan chiqish → bosh sahifa (mehmon sifatida) */
  signoutAll: () => Promise<void>;
  /**
   * Lokal chiqish (API chaqirmaydi): query keshini va auth holatini tozalaydi, `to` ga (default: /login) o'tadi.
   * Server cookie'larni allaqachon tozalagan holatlar uchun (joriy sessiyani bekor qilish, parol almashtirish).
   */
  clearSession: (to?: string) => void;
  /** Profil o'zgargach (avatar, ism, rollar) /auth/me ni qayta yuklash */
  refetchMe: () => Promise<Me | null>;
  /** `hasPermission('languages:create')`, `hasPermission(['a:b','c:d'], 'all')` */
  hasPermission: (perm: PermissionInput | undefined, mode?: PermissionMode) => boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
