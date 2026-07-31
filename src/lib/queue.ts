/**
 * Офлайн-очередь загрузок в IndexedDB.
 * Турист в поле без интернета кладёт фото сюда, при появлении сети
 * они уходят на сервер. client_uuid — ключ идемпотентности: повторная
 * отправка того же снимка не создаст дубль в базе.
 */

import { getApiBase } from "./api";

const DB_NAME = "flora-kz";
const DB_VERSION = 1;
const STORE = "queue";
const SENT_KEY = "flora-kz-sent-total";

export type QueueItem = {
  client_uuid: string;
  blob: Blob;
  latitude: number | null;
  longitude: number | null;
  location_name: string;
  user_email: string;
  captured_at: string;
  synced: boolean;
  attempts?: number;
  error?: string | null;
};

export type QueueStats = {
  pending: number;
  failed: number;
  sentTotal: number;
  lastError: string | null;
};

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: "client_uuid" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

function tx<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDB().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const req = fn(t.objectStore(STORE));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }),
  );
}

export const addToQueue = (item: QueueItem) => tx("readwrite", (s) => s.put(item));
export const removeFromQueue = (uuid: string) => tx("readwrite", (s) => s.delete(uuid));
export const getQueue = () => tx<QueueItem[]>("readonly", (s) => s.getAll());
export const clearQueue = () => tx("readwrite", (s) => s.clear());

export async function pendingCount() {
  const all = await getQueue();
  return all.filter((i) => !i.synced).length;
}

/** Сколько снимков уже доехало до сервера за всё время (счётчик на устройстве). */
function readSentTotal(): number {
  if (typeof window === "undefined") return 0;
  return Number(window.localStorage.getItem(SENT_KEY) || 0);
}

function bumpSentTotal(n: number) {
  if (typeof window === "undefined" || n <= 0) return;
  window.localStorage.setItem(SENT_KEY, String(readSentTotal() + n));
}

export async function queueStats(): Promise<QueueStats> {
  const all = await getQueue();
  const waiting = all.filter((i) => !i.synced);
  const failed = waiting.filter((i) => i.error);
  return {
    pending: waiting.length,
    failed: failed.length,
    sentTotal: readSentTotal(),
    lastError: failed.length ? failed[failed.length - 1].error || null : null,
  };
}

/** Сбросить пометки об ошибках, чтобы попробовать снова «с чистого листа». */
export async function resetErrors() {
  const all = await getQueue();
  for (const item of all) {
    if (item.error) await tx("readwrite", (s) => s.put({ ...item, error: null }));
  }
}

/** Отправляет всё, что скопилось. Возвращает число успешно ушедших снимков. */
export async function syncQueue(): Promise<number> {
  if (typeof navigator !== "undefined" && !navigator.onLine) return 0;
  const items = (await getQueue()).filter((i) => !i.synced);
  let sent = 0;

  for (const item of items) {
    try {
      const fd = new FormData();
      fd.append("photo", item.blob, `${item.client_uuid}.jpg`);
      fd.append("client_uuid", item.client_uuid);
      fd.append("captured_at", item.captured_at);
      if (item.latitude != null) fd.append("latitude", String(item.latitude));
      if (item.longitude != null) fd.append("longitude", String(item.longitude));
      if (item.location_name) fd.append("location_name", item.location_name);
      if (item.user_email) fd.append("user_email", item.user_email);

      const res = await fetch(`${getApiBase()}/api/observations`, { method: "POST", body: fd });
      // 409 = сервер уже видел этот client_uuid: считаем доставленным, не плодим дубли
      if (res.ok || res.status === 409) {
        await removeFromQueue(item.client_uuid);
        sent += 1;
      } else {
        await tx("readwrite", (s) =>
          s.put({
            ...item,
            attempts: (item.attempts ?? 0) + 1,
            error: `HTTP ${res.status}`,
          }),
        );
      }
    } catch (e) {
      await tx("readwrite", (s) =>
        s.put({
          ...item,
          attempts: (item.attempts ?? 0) + 1,
          error: e instanceof Error ? e.message : "network",
        }),
      );
      break; // сеть отвалилась — остальное подождёт следующей попытки
    }
  }

  bumpSentTotal(sent);
  return sent;
}
