import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Activity, AppData, ExportFile, Goal, Scope, Session } from './types';
import { db, uid } from './lib/db';
import { dayKey, parseDayKey } from './lib/time';
import { tr, useT } from './i18n';

/** Сессии короче этого не сохраняются (случайный старт/стоп) */
const MIN_SESSION_SEC = 30;

interface Store {
  data: AppData;
  saveActivity(a: Activity): void;
  deleteActivity(id: string): void;
  startTimer(activityId: string): void;
  /** Остановить таймер и записать сессию. overrideSec — если пользователь поправил длительность */
  stopTimer(overrideSec?: number): void;
  cancelTimer(): void;
  addManualSession(activityId: string, date: string, minutes: number): void;
  deleteSession(id: string): void;
  /** Replace a session after its date, start time or duration was edited */
  updateSession(s: Session): void;
  saveGoal(g: Goal): void;
  deleteGoal(id: string): void;
  saveScope(s: Scope): void;
  deleteScope(id: string): void;
  exportData(): ExportFile;
  importData(file: unknown): void;
}

const StoreCtx = createContext<Store | null>(null);

function report(err: unknown) {
  console.error(err);
  alert(tr().saveFailed(String(err)));
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const t = useT();
  const [data, setData] = useState<AppData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const ref = useRef<AppData | null>(null);

  useEffect(() => {
    db.loadAll()
      .then((d) => {
        ref.current = d;
        setData(d);
      })
      .catch((e) => setLoadError(String(e)));
    // Просим браузер не удалять данные при нехватке места
    navigator.storage?.persist?.().catch(() => {});
  }, []);

  if (loadError) return <div className="fatal">{t.loadFailed(loadError)}</div>;
  if (!data) return <div className="fatal">{t.loading}</div>;

  const cur = () => ref.current!;
  const commit = (next: AppData) => {
    ref.current = next;
    setData(next);
  };

  const finish = (overrideSec?: number) => {
    const d = cur();
    const t = d.activeTimer;
    if (!t) return;
    const raw = (Date.now() - t.startedAt) / 1000;
    const dur = Math.round(overrideSec ?? raw);
    const session: Session | null =
      dur >= MIN_SESSION_SEC
        ? {
            id: uid(),
            activityId: t.activityId,
            start: t.startedAt,
            end: t.startedAt + dur * 1000,
            durationSec: dur,
            manual: false,
          }
        : null;
    commit({
      ...d,
      sessions: session ? [...d.sessions, session] : d.sessions,
      activeTimer: null,
    });
    db.finishTimer(session).catch(report);
  };

  const store: Store = {
    data,

    saveActivity(a) {
      const d = cur();
      const exists = d.activities.some((x) => x.id === a.id);
      commit({
        ...d,
        activities: exists ? d.activities.map((x) => (x.id === a.id ? a : x)) : [...d.activities, a],
      });
      db.put('activities', a).catch(report);
    },

    deleteActivity(id) {
      const d = cur();
      const sessionIds = d.sessions.filter((s) => s.activityId === id).map((s) => s.id);
      const goalIds = d.goals.filter((g) => g.activityId === id).map((g) => g.id);
      const timerHere = d.activeTimer?.activityId === id;
      commit({
        ...d,
        activities: d.activities.filter((a) => a.id !== id),
        sessions: d.sessions.filter((s) => s.activityId !== id),
        goals: d.goals.filter((g) => g.activityId !== id),
        activeTimer: timerHere ? null : d.activeTimer,
      });
      Promise.all([
        db.remove('activities', [id]),
        db.remove('sessions', sessionIds),
        db.remove('goals', goalIds),
        timerHere ? db.setActiveTimer(null) : Promise.resolve(),
      ]).catch(report);
    },

    startTimer(activityId) {
      const d = cur();
      if (d.activeTimer?.activityId === activityId) return;
      if (d.activeTimer) finish();
      const timer = { activityId, startedAt: Date.now() };
      commit({ ...cur(), activeTimer: timer });
      db.setActiveTimer(timer).catch(report);
    },

    stopTimer(overrideSec) {
      finish(overrideSec);
    },

    cancelTimer() {
      commit({ ...cur(), activeTimer: null });
      db.setActiveTimer(null).catch(report);
    },

    addManualSession(activityId, date, minutes) {
      const durationSec = Math.round(minutes * 60);
      if (durationSec <= 0) return;
      const now = new Date();
      let start: number;
      if (date === dayKey(now)) {
        start = now.getTime() - durationSec * 1000;
        // если «вчерашние» минуты не влезают в сегодня — ставим на начало дня
        if (dayKey(start) !== date) start = parseDayKey(date).getTime();
      } else {
        const d = parseDayKey(date);
        d.setHours(12, 0, 0, 0);
        start = d.getTime();
      }
      const s: Session = {
        id: uid(),
        activityId,
        start,
        end: start + durationSec * 1000,
        durationSec,
        manual: true,
      };
      const d = cur();
      commit({ ...d, sessions: [...d.sessions, s].sort((a, b) => a.start - b.start) });
      db.put('sessions', s).catch(report);
    },

    deleteSession(id) {
      const d = cur();
      commit({ ...d, sessions: d.sessions.filter((s) => s.id !== id) });
      db.remove('sessions', [id]).catch(report);
    },

    updateSession(s) {
      const d = cur();
      commit({ ...d, sessions: d.sessions.map((x) => (x.id === s.id ? s : x)).sort((a, b) => a.start - b.start) });
      db.put('sessions', s).catch(report);
    },

    saveGoal(g) {
      const d = cur();
      const exists = d.goals.some((x) => x.id === g.id);
      commit({ ...d, goals: exists ? d.goals.map((x) => (x.id === g.id ? g : x)) : [...d.goals, g] });
      db.put('goals', g).catch(report);
    },

    deleteGoal(id) {
      const d = cur();
      commit({ ...d, goals: d.goals.filter((g) => g.id !== id) });
      db.remove('goals', [id]).catch(report);
    },

    saveScope(s) {
      const d = cur();
      const exists = d.scopes.some((x) => x.id === s.id);
      commit({ ...d, scopes: exists ? d.scopes.map((x) => (x.id === s.id ? s : x)) : [...d.scopes, s] });
      db.put('scopes', s).catch(report);
    },

    deleteScope(id) {
      const d = cur();
      commit({ ...d, scopes: d.scopes.filter((s) => s.id !== id) });
      db.remove('scopes', [id]).catch(report);
    },

    exportData() {
      const { activities, sessions, goals, scopes } = cur();
      return { app: 'level-up', version: 2, exportedAt: Date.now(), data: { activities, sessions, goals, scopes } };
    },

    importData(file) {
      const f = file as Partial<ExportFile> | null;
      const ok =
        f &&
        f.app === 'level-up' &&
        f.data &&
        Array.isArray(f.data.activities) &&
        Array.isArray(f.data.sessions) &&
        Array.isArray(f.data.goals) &&
        // version 1 backups have no scopes
        (f.data.scopes === undefined || Array.isArray(f.data.scopes));
      if (!ok) throw new Error(tr().notBackupFile);
      const next: AppData = {
        activities: [...f.data!.activities].sort((a, b) => a.createdAt - b.createdAt),
        sessions: [...f.data!.sessions].sort((a, b) => a.start - b.start),
        goals: [...f.data!.goals],
        scopes: [...(f.data!.scopes ?? [])].sort((a, b) => a.createdAt - b.createdAt),
        activeTimer: null,
      };
      commit(next);
      db.replaceAll(next).catch(report);
    },
  };

  return <StoreCtx.Provider value={store}>{children}</StoreCtx.Provider>;
}

export function useStore(): Store {
  const s = useContext(StoreCtx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}

/** Текущее время, тикает раз в секунду, если идёт таймер (иначе раз в 30 с) */
export function useNow(fast: boolean): number {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, fast ? 1000 : 30000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [fast]);
  return now;
}
