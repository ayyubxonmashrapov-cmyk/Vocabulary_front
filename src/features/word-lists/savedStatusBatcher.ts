/**
 * GET /saved/status uchun batcher: bir xil "tick"da so'ralgan barcha ma'no id lari
 * bitta so'rovga yig'iladi (qidiruv natijalari, so'z sahifasidagi ma'nolar).
 * Har bir tugma o'z query kaliti (['saved','status',id]) bilan keshlanadi.
 */
import { api, unwrap } from '@/api/client';
import type { ApiResponse, ID } from '@/api/types';
import type { SavedStatus } from './types';

const MAX_IDS = 100;
const DELAY_MS = 10;

interface Waiter {
  resolve: (s: SavedStatus) => void;
  reject: (e: unknown) => void;
}

export function fetchSavedStatus(meaningIds: ID[]): Promise<SavedStatus[]> {
  return api
    .get<ApiResponse<{ items: SavedStatus[] }>>('/saved/status', {
      params: { meaningIds: meaningIds.join(',') },
    })
    .then((r) => unwrap(r).items);
}

let pending = new Map<ID, Waiter[]>();
let timer: ReturnType<typeof setTimeout> | undefined;

async function flush() {
  const batch = pending;
  pending = new Map();
  timer = undefined;
  const ids = [...batch.keys()];
  for (let i = 0; i < ids.length; i += MAX_IDS) {
    const chunk = ids.slice(i, i + MAX_IDS);
    try {
      const items = await fetchSavedStatus(chunk);
      const byId = new Map(items.map((s) => [s.meaningId, s]));
      for (const id of chunk) {
        const s = byId.get(id) ?? { meaningId: id, inDefault: false, listIds: [] };
        batch.get(id)?.forEach((w) => w.resolve(s));
      }
    } catch (e) {
      for (const id of chunk) batch.get(id)?.forEach((w) => w.reject(e));
    }
  }
}

export function loadSavedStatus(meaningId: ID): Promise<SavedStatus> {
  return new Promise((resolve, reject) => {
    const waiters = pending.get(meaningId) ?? [];
    waiters.push({ resolve, reject });
    pending.set(meaningId, waiters);
    timer ??= setTimeout(() => void flush(), DELAY_MS);
  });
}
