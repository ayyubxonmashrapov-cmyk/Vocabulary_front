import type { DictionaryExport, SavedDictionary } from './types';

/**
 * Yuklab olingan lug'atlar IndexedDB'da saqlanadi (localStorage 5 MB bilan cheklangan).
 * Ro'yxat (`meta`) va so'zlar (`data`) alohida: ro'yxatni o'qish butun lug'atni xotiraga olmaydi.
 */
const DB_NAME = 'lugat-offline';
const DB_VERSION = 1;

let opening: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      req.result.createObjectStore('meta', { keyPath: 'id' });
      req.result.createObjectStore('data', { keyPath: 'dictionary.id' });
    };
    req.onsuccess = () => {
      // Brauzer ulanishni o'zi yopsa, keyingi murojaat qayta ochadi
      req.result.onclose = () => (opening = null);
      resolve(req.result);
    };
    req.onerror = () => reject(req.error ?? new Error('IndexedDB ochilmadi'));
  }).catch((err: unknown) => {
    opening = null;
    throw err;
  });
  return opening;
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (tx: IDBTransaction) => IDBRequest<T> | void,
): Promise<T | undefined> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['meta', 'data'], mode);
    const req = action(tx);
    tx.oncomplete = () => resolve(req?.result);
    tx.onabort = () => reject(tx.error ?? new Error('IndexedDB amali bekor qilindi'));
  });
}

export const offlineDb = {
  list: () =>
    run<SavedDictionary[]>('readonly', (tx) => tx.objectStore('meta').getAll()).then(
      (items) => items ?? [],
    ),
  data: (id: number) =>
    run<DictionaryExport | undefined>('readonly', (tx) => tx.objectStore('data').get(id)),
  save: (meta: SavedDictionary, data: DictionaryExport) =>
    run('readwrite', (tx) => {
      tx.objectStore('meta').put(meta);
      tx.objectStore('data').put(data);
    }),
  saveMeta: (metas: SavedDictionary[]) =>
    run('readwrite', (tx) => {
      for (const meta of metas) tx.objectStore('meta').put(meta);
    }),
  remove: (id: number) =>
    run('readwrite', (tx) => {
      tx.objectStore('meta').delete(id);
      tx.objectStore('data').delete(id);
    }),
};
