import type { ActiveTimer, Activity, AppData, Goal, Scope, Session } from '../types';

// Обёртка над IndexedDB без зависимостей.
const DB_NAME = 'level-up';
// v2: added the scopes store
const DB_VERSION = 2;

type EntityStore = 'activities' | 'sessions' | 'goals' | 'scopes';
type StoreName = EntityStore | 'meta';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const name of ['activities', 'sessions', 'goals', 'scopes'] as const) {
          if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

async function write(stores: StoreName[], fn: (tx: IDBTransaction) => void): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, 'readwrite');
    fn(tx);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

async function getAll<T>(store: EntityStore): Promise<T[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(store).objectStore(store).getAll();
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(req.error);
  });
}

async function getMeta<T>(key: string): Promise<T | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction('meta').objectStore('meta').get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

export const db = {
  async loadAll(): Promise<AppData> {
    const [activities, sessions, goals, scopes, activeTimer] = await Promise.all([
      getAll<Activity>('activities'),
      getAll<Session>('sessions'),
      getAll<Goal>('goals'),
      getAll<Scope>('scopes'),
      getMeta<ActiveTimer>('activeTimer'),
    ]);
    activities.sort((a, b) => a.createdAt - b.createdAt);
    sessions.sort((a, b) => a.start - b.start);
    goals.sort((a, b) => a.createdAt - b.createdAt);
    scopes.sort((a, b) => a.createdAt - b.createdAt);
    return { activities, sessions, goals, scopes, activeTimer: activeTimer ?? null };
  },

  put(store: EntityStore, value: Activity | Session | Goal | Scope) {
    return write([store], (tx) => tx.objectStore(store).put(value));
  },

  remove(store: EntityStore, ids: string[]) {
    return write([store], (tx) => {
      const os = tx.objectStore(store);
      for (const id of ids) os.delete(id);
    });
  },

  setActiveTimer(timer: ActiveTimer | null) {
    return write(['meta'], (tx) => {
      const os = tx.objectStore('meta');
      if (timer) os.put(timer, 'activeTimer');
      else os.delete('activeTimer');
    });
  },

  /** Атомарно: сохранить сессию и сбросить таймер */
  finishTimer(session: Session | null) {
    return write(['sessions', 'meta'], (tx) => {
      if (session) tx.objectStore('sessions').put(session);
      tx.objectStore('meta').delete('activeTimer');
    });
  },

  replaceAll(data: AppData) {
    return write(['activities', 'sessions', 'goals', 'scopes', 'meta'], (tx) => {
      const stores = {
        activities: tx.objectStore('activities'),
        sessions: tx.objectStore('sessions'),
        goals: tx.objectStore('goals'),
        scopes: tx.objectStore('scopes'),
      };
      for (const os of Object.values(stores)) os.clear();
      tx.objectStore('meta').delete('activeTimer');
      data.activities.forEach((a) => stores.activities.put(a));
      data.sessions.forEach((s) => stores.sessions.put(s));
      data.goals.forEach((g) => stores.goals.put(g));
      data.scopes.forEach((s) => stores.scopes.put(s));
      if (data.activeTimer) tx.objectStore('meta').put(data.activeTimer, 'activeTimer');
    });
  },
};

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    try {
      return crypto.randomUUID();
    } catch {
      /* не secure context (http по локальной сети) */
    }
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}
