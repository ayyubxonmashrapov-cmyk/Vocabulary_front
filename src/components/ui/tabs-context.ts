import { createContext, useContext } from 'react';

export interface TabsContextValue {
  value: string;
  setValue: (v: string) => void;
  baseId: string;
}

export const TabsContext = createContext<TabsContextValue | null>(null);

export function useTabsContext() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tabs komponentlari <Tabs> ichida ishlatilishi kerak');
  return ctx;
}
