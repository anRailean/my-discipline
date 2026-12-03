export interface Activity {
  id: string;
  name: string;
  emoji: string;
  color: string;
  /** Минимум в день, минут */
  dailyMinMinutes: number;
  createdAt: number;
  archived: boolean;
}

/** Одна сессия занятия. Все счётчики считаются из этого лога. */
export interface Session {
  id: string;
  activityId: string;
  start: number; // ms
  end: number; // ms
  durationSec: number;
  manual: boolean;
}

export interface GoalStep {
  id: string;
  title: string;
  done: boolean;
  doneAt?: number;
}

/** Опциональная цель (квест), например «Выучить произведение X» */
export interface Goal {
  id: string;
  activityId: string;
  title: string;
  steps: GoalStep[];
  createdAt: number;
  completedAt?: number;
}

/** One update of a scope's current state, e.g. "B (1st octave)" */
export interface ScopeUpdate {
  id: string;
  at: number;
  state: string;
}

/** Year scope: what I want to reach by the end of the year and where I am now */
export interface Scope {
  id: string;
  /** e.g. "Vocal range" */
  name: string;
  emoji: string;
  /** The final scope, e.g. "C (2nd octave)" */
  target: string;
  /** The year it should be reached by (31 December) */
  year: number;
  /** History of the current state, oldest first; the last one is the current state */
  updates: ScopeUpdate[];
  createdAt: number;
  achievedAt?: number;
}

export interface ActiveTimer {
  activityId: string;
  startedAt: number;
}

export interface AppData {
  activities: Activity[];
  sessions: Session[];
  goals: Goal[];
  scopes: Scope[];
  activeTimer: ActiveTimer | null;
}

export interface ExportFile {
  app: 'level-up';
  /** 1: before scopes existed (no data.scopes); 2: with scopes */
  version: 1 | 2;
  exportedAt: number;
  data: Omit<AppData, 'activeTimer'>;
}
