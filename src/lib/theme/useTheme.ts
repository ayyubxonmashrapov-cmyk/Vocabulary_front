import { useContext } from 'react';
import { ThemeContext } from './context';

/** `{ theme, resolvedTheme, setTheme, toggleTheme }` */
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme ThemeProvider ichida ishlatilishi kerak');
  return ctx;
}
