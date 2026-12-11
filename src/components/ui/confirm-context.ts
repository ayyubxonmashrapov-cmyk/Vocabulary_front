import { createContext, type ReactNode } from 'react';

export interface ConfirmOptions {
  title?: ReactNode;
  description?: ReactNode;
  /** Tasdiqlash tugmasi matni (default: "Tasdiqlash") */
  confirmText?: string;
  /** Bekor qilish tugmasi matni (default: "Bekor qilish") */
  cancelText?: string;
  /** `destructive` — qizil tugma (o'chirish uchun) */
  variant?: 'primary' | 'destructive';
}

export type ConfirmFn = (options?: ConfirmOptions) => Promise<boolean>;

export const ConfirmContext = createContext<ConfirmFn | null>(null);
