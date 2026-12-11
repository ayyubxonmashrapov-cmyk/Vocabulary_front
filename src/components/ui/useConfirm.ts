import { useContext } from 'react';
import { ConfirmContext } from './confirm-context';

/**
 * Promise qaytaradigan tasdiqlash dialogi.
 * @example
 * const confirm = useConfirm();
 * if (await confirm({ title: "O'chirilsinmi?", variant: 'destructive', confirmText: "O'chirish" })) remove.mutate(id);
 */
export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm ConfirmProvider ichida ishlatilishi kerak');
  return ctx;
}
