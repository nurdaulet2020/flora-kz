/**
 * Локальные заметки пользователя: текст + свои фотографии.
 * Хранится только на устройстве (IndexedDB), ничего не уходит на сервер.
 */

const DB_NAME = "flora-kz-notes";
const DB_VERSION = 1;
const STORE = "notes";

export type Note = {
  id: string;
  title: string;
  text: string;
  photos: Blob[];
  created_at: string;
  updated_at: string;
};

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: "id" });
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

export async function listNotes(): Promise<Note[]> {
  const all = await tx<Note[]>("readonly", (s) => s.getAll());
  return all.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export const saveNote = (note: Note) => tx("readwrite", (s) => s.put(note));
export const deleteNote = (id: string) => tx("readwrite", (s) => s.delete(id));
