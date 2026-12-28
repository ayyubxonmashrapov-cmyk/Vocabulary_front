/**
 * Yuklab olingan lug'atlar holati. Qidiruv hook'lari `getLocalDictionaries()` ni so'raydi:
 * nusxa bo'lsa qidiruv shu yerda bajariladi, bo'lmasa (`null`) odatdagidek serverda.
 */
import { api, getErrorStatus, unwrap } from '@/api/client';
import { dictionaryHooks } from '@/api/resources';
import type { ApiResponse, ID } from '@/api/types';
import { queryClient } from '@/app/queryClient';
import { ACTIVE_DICTIONARIES_QUERY } from '@/features/dictionary/constants';
import { offlineDb } from './db';
import { indexDictionary, type LocalDictionary } from './search';
import type { DictionaryExport, SavedDictionary } from './types';

export interface OfflineState {
  saved: ReadonlyMap<ID, SavedDictionary>;
  /** Hozir yuklanayotgan lug'atlar */
  downloading: ReadonlySet<ID>;
}

let state: OfflineState = { saved: new Map(), downloading: new Set() };
const listeners = new Set<() => void>();
const loaded = new Map<ID, Promise<LocalDictionary | null>>();
const downloads = new Map<ID, Promise<void>>();
/** Yuklash paytida mazmun tahrirlansa, kelgan nusxa allaqachon eskirgan bo'ladi */
let edits = 0;

/** Boshqa oynalar ham bir xil nusxani ko'rishi uchun */
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('lugat-offline') : null;

const setState = (patch: Partial<OfflineState>) => {
  state = { ...state, ...patch };
  listeners.forEach((notify) => notify());
};

export const offlineStore = {
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  getState: () => state,
};

async function readSaved() {
  try {
    const items = await offlineDb.list();
    setState({ saved: new Map(items.map((d) => [d.id, d])) });
  } catch {
    // IndexedDB yo'q yoki yopiq (masalan, maxfiy rejim): hammasi serverdan ishlaydi
  }
}

let ready = readSaved();

if (channel) {
  channel.onmessage = () => {
    loaded.clear();
    ready = readSaved();
  };
}

/** Ochiq sahifalardagi natijalar yangi manbadan qayta olinadi */
const refreshViews = () =>
  Promise.all(
    ['words', 'word-relations'].map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
  );

/* ------------------------------------------------------------------ */
/* Qidiruv uchun                                                       */
/* ------------------------------------------------------------------ */

const isUsable = (id: ID) => state.saved.get(id)?.stale === false;

function load(id: ID): Promise<LocalDictionary | null> {
  let result = loaded.get(id);
  if (!result) {
    result = offlineDb
      .data(id)
      .then((data) => (data ? indexDictionary(data) : null))
      .catch(() => null);
    loaded.set(id, result);
  }
  return result;
}

async function activeDictionaryIds(): Promise<ID[] | null> {
  const list = await queryClient.ensureQueryData({
    queryKey: dictionaryHooks.keys.list(ACTIVE_DICTIONARIES_QUERY),
    queryFn: () => dictionaryHooks.api.list(ACTIVE_DICTIONARIES_QUERY),
  });
  return list.meta.total > list.items.length ? null : list.items.map((d) => d.id);
}

/**
 * Qidiruv uchun nusxalar. `null` — serverdan qidirish kerak: lug'at yuklab olinmagan, eskirgan yoki
 * barcha lug'atlarda qidirilyapti-yu, ulardan biri yuklab olinmagan (natija to'liq bo'lmasdi).
 */
export async function getLocalDictionaries(dictionaryId?: ID): Promise<LocalDictionary[] | null> {
  await ready;
  if (state.saved.size === 0) return null;
  const ids = dictionaryId ? [dictionaryId] : await activeDictionaryIds().catch(() => null);
  if (!ids?.length || !ids.every(isUsable)) return null;
  const dictionaries = await Promise.all(ids.map(load));
  // Kutish paytida nusxa o'chirilgan yoki eskirgan bo'lishi mumkin
  if (!ids.every(isUsable)) return null;
  return dictionaries.every((d) => d !== null) ? dictionaries : null;
}

/** So'z yuklab olingan lug'atlardan birida bo'lsa, o'sha lug'at bilan birga qaytaradi */
export async function findLocalWord(wordId: ID) {
  await ready;
  for (const { id } of state.saved.values()) {
    if (!isUsable(id)) continue;
    const dictionary = await load(id);
    const word = dictionary?.byId.get(wordId);
    if (dictionary && word && isUsable(id)) return { word, dictionary };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Yuklab olish va yangilash                                           */
/* ------------------------------------------------------------------ */

async function fetchAndSave(id: ID) {
  const editsBefore = edits;
  const data = await api
    .get<ApiResponse<DictionaryExport>>(`/dictionaries/${id}/export`)
    .then(unwrap);
  const meta: SavedDictionary = {
    ...data.dictionary,
    version: data.version,
    wordCount: data.words.length,
    stale: edits !== editsBefore,
  };
  await offlineDb.save(meta, data);
  loaded.set(id, Promise.resolve(indexDictionary(data)));
  setState({ saved: new Map(state.saved).set(id, meta) });
  channel?.postMessage(null);
  await refreshViews();
}

/** Lug'atni yuklab oladi yoki nusxasini yangilaydi */
export function downloadDictionary(id: ID): Promise<void> {
  let task = downloads.get(id);
  if (!task) {
    task = ready
      .then(() => fetchAndSave(id))
      .finally(() => {
        downloads.delete(id);
        setState({ downloading: new Set(downloads.keys()) });
      });
    downloads.set(id, task);
    setState({ downloading: new Set(downloads.keys()) });
  }
  return task;
}

export async function removeDictionary(id: ID) {
  await offlineDb.remove(id);
  const saved = new Map(state.saved);
  saved.delete(id);
  loaded.delete(id);
  setState({ saved });
  channel?.postMessage(null);
}

async function syncOne(saved: SavedDictionary) {
  try {
    const { version } = await api
      .get<ApiResponse<{ version: string }>>(`/dictionaries/${saved.id}/export/version`)
      .then(unwrap);
    if (version !== saved.version || saved.stale) await downloadDictionary(saved.id);
  } catch (err) {
    // Lug'at o'chirilgan yoki nofaol qilingan. Boshqa xatolarda (tarmoq) nusxa ishlayveradi
    if (getErrorStatus(err) === 404) {
      await removeDictionary(saved.id);
      await refreshViews();
    }
  }
}

let syncing: Promise<unknown> | null = null;

/** Serverda o'zgargan lug'atlarning nusxasini yangilaydi. O'zgarmagan bo'lsa faqat versiya so'raladi. */
export function syncDictionaries() {
  syncing ??= ready
    .then(() => Promise.all([...state.saved.values()].map(syncOne)))
    .catch(() => undefined)
    .finally(() => (syncing = null));
  return syncing;
}

/* ------------------------------------------------------------------ */
/* Tahrirlash                                                          */
/* ------------------------------------------------------------------ */

/** Yuklab olingan nusxaga kiradigan ma'lumot (backend: shu yo'llarga yozish eksportni o'zgartiradi) */
const CONTENT_PATH =
  /^\/(dictionaries|words|meanings|examples|pronunciations|meaning-properties|word-relations|parts-of-speech|pronunciation-categories|properties|property-categories)(\/|$)/;

/**
 * Admin so'zni tahrirlaganda eski nusxani ko'rmasligi uchun: muvaffaqiyatli yozishdan keyin nusxalar
 * eskirgan deb belgilanadi va keyingi yangilanishgacha qidiruv serverdan ishlaydi.
 * main.tsx'da bir marta chaqiriladi.
 */
export function installOfflineInvalidation() {
  api.interceptors.response.use((res) => {
    const { method, url } = res.config;
    if (method !== 'get' && CONTENT_PATH.test(url ?? '')) {
      edits++;
      if (state.saved.size > 0) {
        const saved = [...state.saved.values()].map((d) => ({ ...d, stale: true }));
        setState({ saved: new Map(saved.map((d) => [d.id, d])) });
        void offlineDb
          .saveMeta(saved)
          .then(() => channel?.postMessage(null))
          .catch(() => undefined);
      }
    }
    return res;
  });
}
