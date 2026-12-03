import type { AppLanguage } from '../i18n/translations';

const DB_NAME = 'noor-e-hidayat-db';
const DB_VERSION = 1;

export interface CachedSurahPayload {
  surahNumber: number;
  cachedAt: number;
  data: unknown;
}

export interface BookmarkRecord {
  id: string;
  type: 'quran' | 'dua' | 'lesson';
  title: string;
  subtitle: string;
  arabic?: string;
  route: string;
  savedAt: number;
}

export interface AppPreferences {
  language: AppLanguage;
  tasbeehCount: number;
  tasbeehTarget: number;
  tasbeehRounds: number;
  tasbeehTodayTotal: number;
  tasbeehZikrIndex: number;
  selectedCityId: string;
  azanMuezzin: 'makkah' | 'madina' | 'fajr';
}

export const DEFAULT_PREFERENCES: AppPreferences = {
  language: 'en',
  tasbeehCount: 0,
  tasbeehTarget: 33,
  tasbeehRounds: 1,
  tasbeehTodayTotal: 0,
  tasbeehZikrIndex: 0,
  selectedCityId: 'london',
  azanMuezzin: 'makkah',
};

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('surahs')) {
          db.createObjectStore('surahs', { keyPath: 'surahNumber' });
        }
        if (!db.objectStoreNames.contains('bookmarks')) {
          db.createObjectStore('bookmarks', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('preferences')) {
          db.createObjectStore('preferences', { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

export async function getCachedSurah(surahNumber: number): Promise<CachedSurahPayload | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    const tx = db.transaction('surahs', 'readonly');
    const req = tx.objectStore('surahs').get(surahNumber);
    req.onsuccess = () => resolve((req.result as CachedSurahPayload) ?? null);
    req.onerror = () => resolve(null);
  });
}

export async function saveCachedSurah(surahNumber: number, data: unknown): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    const tx = db.transaction('surahs', 'readwrite');
    tx.objectStore('surahs').put({
      surahNumber,
      cachedAt: Date.now(),
      data,
    } satisfies CachedSurahPayload);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
}

export async function listCachedSurahNumbers(): Promise<number[]> {
  const db = await openDb();
  if (!db) return [];
  return new Promise((resolve) => {
    const tx = db.transaction('surahs', 'readonly');
    const req = tx.objectStore('surahs').getAllKeys();
    req.onsuccess = () =>
      resolve((req.result as number[]).sort((a, b) => a - b));
    req.onerror = () => resolve([]);
  });
}

export async function removeCachedSurah(surahNumber: number): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    const tx = db.transaction('surahs', 'readwrite');
    tx.objectStore('surahs').delete(surahNumber);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function listBookmarks(): Promise<BookmarkRecord[]> {
  const db = await openDb();
  if (!db) return [];
  return new Promise((resolve) => {
    const tx = db.transaction('bookmarks', 'readonly');
    const req = tx.objectStore('bookmarks').getAll();
    req.onsuccess = () => {
      const items = (req.result as BookmarkRecord[]) ?? [];
      resolve(items.sort((a, b) => b.savedAt - a.savedAt));
    };
    req.onerror = () => resolve([]);
  });
}

export async function toggleBookmark(record: BookmarkRecord): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  const existing = await new Promise<BookmarkRecord | undefined>((resolve) => {
    const tx = db.transaction('bookmarks', 'readonly');
    const req = tx.objectStore('bookmarks').get(record.id);
    req.onsuccess = () => resolve(req.result as BookmarkRecord | undefined);
    req.onerror = () => resolve(undefined);
  });

  return new Promise((resolve) => {
    const tx = db.transaction('bookmarks', 'readwrite');
    if (existing) {
      tx.objectStore('bookmarks').delete(record.id);
      tx.oncomplete = () => resolve(false);
    } else {
      tx.objectStore('bookmarks').put(record);
      tx.oncomplete = () => resolve(true);
    }
    tx.onerror = () => resolve(!!existing);
  });
}

export async function loadPreferences(): Promise<AppPreferences> {
  const db = await openDb();
  if (!db) return DEFAULT_PREFERENCES;
  return new Promise((resolve) => {
    const tx = db.transaction('preferences', 'readonly');
    const req = tx.objectStore('preferences').get('app_prefs');
    req.onsuccess = () => {
      const row = req.result as { key: string; value: Partial<AppPreferences> } | undefined;
      resolve({ ...DEFAULT_PREFERENCES, ...(row?.value ?? {}) });
    };
    req.onerror = () => resolve(DEFAULT_PREFERENCES);
  });
}

export async function savePreferences(prefs: AppPreferences): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    const tx = db.transaction('preferences', 'readwrite');
    tx.objectStore('preferences').put({ key: 'app_prefs', value: prefs });
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}
