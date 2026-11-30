import type { Session } from '../types';
import { addDays, dayKey, startOfDay } from './time';

/** Сумма секунд по дням (день = дата начала сессии) */
export function secondsByDay(sessions: Session[], activityId?: string): Map<string, number> {
  const map = new Map<string, number>();
  for (const s of sessions) {
    if (activityId && s.activityId !== activityId) continue;
    const k = dayKey(s.start);
    map.set(k, (map.get(k) ?? 0) + s.durationSec);
  }
  return map;
}

export function sumSec(sessions: Session[], filter: (s: Session) => boolean = () => true): number {
  let total = 0;
  for (const s of sessions) if (filter(s)) total += s.durationSec;
  return total;
}

export function sessionsOf(sessions: Session[], activityId: string): Session[] {
  return sessions.filter((s) => s.activityId === activityId);
}

export function inYear(year: number) {
  return (s: Session) => new Date(s.start).getFullYear() === year;
}

export function since(fromTs: number) {
  return (s: Session) => s.start >= fromTs;
}

/**
 * Серия дней подряд, когда выполнен минимум.
 * Если сегодня минимум ещё не выполнен — серия не сгорает, считаем от вчера.
 */
export function streakInfo(
  byDay: Map<string, number>,
  minSec: number,
  extraTodaySec = 0,
  now = Date.now(),
): { current: number; best: number; todayDone: boolean } {
  const need = Math.max(minSec, 1);
  const todayKey = dayKey(now);
  const secOf = (k: string) => (byDay.get(k) ?? 0) + (k === todayKey ? extraTodaySec : 0);
  const meets = (k: string) => secOf(k) >= need;

  const todayDone = meets(todayKey);
  let d = startOfDay(now);
  if (!todayDone) d = addDays(d, -1);
  let current = 0;
  while (meets(dayKey(d))) {
    current++;
    d = addDays(d, -1);
  }

  const metDays = [...new Set([...byDay.keys(), todayKey])].filter(meets).sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of metDays) {
    const [y, m, dd] = k.split('-').map(Number);
    const expectedPrev = dayKey(addDays(new Date(y, m - 1, dd), -1));
    run = prev === expectedPrev ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return { current, best: Math.max(best, current), todayDone };
}

/** Уровень клетки на карте активности: 0..4 */
export type HeatLevel = 0 | 1 | 2 | 3 | 4;

export function levelByGoal(sec: number, goalSec: number): HeatLevel {
  if (sec <= 0) return 0;
  const goal = Math.max(goalSec, 60);
  const r = sec / goal;
  if (r >= 2) return 4;
  if (r >= 1) return 3;
  if (r >= 0.5) return 2;
  return 1;
}

export function levelByMinutes(sec: number): HeatLevel {
  const m = sec / 60;
  if (m <= 0) return 0;
  if (m >= 120) return 4;
  if (m >= 60) return 3;
  if (m >= 30) return 2;
  return 1;
}
