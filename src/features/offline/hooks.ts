import { useEffect, useSyncExternalStore } from 'react';
import { offlineStore, syncDictionaries } from './store';

const SYNC_INTERVAL_MS = 60 * 60 * 1000;

export function useOfflineDictionaries() {
  return useSyncExternalStore(offlineStore.subscribe, offlineStore.getState);
}

/** Yuklab olingan nusxalarni sahifa ochilganda va soatiga bir marta server bilan solishtiradi. */
export function useOfflineSync() {
  useEffect(() => {
    void syncDictionaries();
    const timer = window.setInterval(() => void syncDictionaries(), SYNC_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);
}
