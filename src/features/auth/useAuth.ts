import { useContext } from 'react';
import { AuthContext } from './auth-context';

/**
 * @example
 * const { user, hasPermission, signout } = useAuth();
 * if (hasPermission('words:create')) …
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth AuthProvider ichida ishlatilishi kerak');
  return ctx;
}
