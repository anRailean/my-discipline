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

export interface ActiveTimer {
  activityId: string;
  startedAt: number;
}

export interface AppData {
  activities: Activity[];
  sessions: Session[];
  goals: Goal[];
  activeTimer: ActiveTimer | null;
}

export interface ExportFile {
  app: 'level-up';
  version: 1;
  exportedAt: number;
  data: Omit<AppData, 'activeTimer'>;
}
