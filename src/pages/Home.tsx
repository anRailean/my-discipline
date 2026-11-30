import { useStore, useNow } from '../store';
import { secondsByDay, streakInfo, sumSec } from '../lib/stats';
import { dayKey, formatClock, formatDateLong, formatDuration, formatHours } from '../lib/time';
import { colorVar, ProgressBar } from '../components/ui';
import { useTimerControls } from '../components/useTimerControls';
import type { Nav } from '../App';

export function Home({ nav }: { nav: Nav }) {
  const { data } = useStore();
  const timer = useTimerControls();
  const now = useNow(!!data.activeTimer);
  const todayKey = dayKey(now);
  const activities = data.activities.filter((a) => !a.archived);

  const running = data.activeTimer;
  const runningSec = running ? (now - running.startedAt) / 1000 : 0;
  const runningActivity = running && data.activities.find((a) => a.id === running.activityId);

  const rows = activities.map((a) => {
    const byDay = secondsByDay(data.sessions, a.id);
    const live = running?.activityId === a.id ? runningSec : 0;
    const liveToday = running?.activityId === a.id && dayKey(running.startedAt) === todayKey ? runningSec : 0;
    const today = (byDay.get(todayKey) ?? 0) + liveToday;
    const total = sumSec(data.sessions, (s) => s.activityId === a.id) + live;
    const minSec = a.dailyMinMinutes * 60;
    const streak = streakInfo(byDay, minSec, liveToday, now);
    return { a, today, total, minSec, streak };
  });

  const doneCount = rows.filter((r) => r.today >= Math.max(r.minSec, 1)).length;
  const todayTotal = rows.reduce((s, r) => s + r.today, 0);

  return (
    <div className="page">
      <header className="home-header">
        <div>
          <div className="muted small">{formatDateLong(new Date(now))}</div>
          <h1>Сегодня</h1>
        </div>
        <button className="icon-btn add" onClick={() => nav.push({ name: 'edit' })} aria-label="Добавить занятие">
          +
        </button>
      </header>

      {activities.length > 0 && (
        <div className="day-summary">
          <div className="day-summary-main">
            <span className="big">{doneCount}</span>
            <span className="muted"> / {activities.length} дейликов выполнено</span>
          </div>
          <div className="muted small">Всего сегодня: {formatDuration(todayTotal)}</div>
          <ProgressBar value={activities.length ? doneCount / activities.length : 0} color="#f2c14e" />
        </div>
      )}

      {running && runningActivity && (
        <div className="running-banner" style={colorVar(runningActivity.color)}>
          <button className="running-info" onClick={() => nav.push({ name: 'activity', id: runningActivity.id })}>
            <span className="pulse" />
            <span>
              {runningActivity.emoji} {runningActivity.name}
            </span>
            <span className="clock">{formatClock(runningSec)}</span>
          </button>
          <button className="btn stop" onClick={timer.stop}>
            Стоп
          </button>
        </div>
      )}

      {activities.length === 0 ? (
        <div className="empty">
          <div className="empty-emoji">🗡️</div>
          <h2>Начни своё приключение</h2>
          <p className="muted">
            Добавь первое ежедневное занятие и минимум в день. Например, «Пианино — 20 минут».
          </p>
          <button className="btn primary" onClick={() => nav.push({ name: 'edit' })}>
            Добавить занятие
          </button>
        </div>
      ) : (
        <div className="list">
          {rows.map(({ a, today, total, minSec, streak }) => {
            const isRunning = running?.activityId === a.id;
            const done = today >= Math.max(minSec, 1);
            return (
              <div
                key={a.id}
                className={'card activity-card' + (done ? ' is-done' : '')}
                style={colorVar(a.color)}
                onClick={() => nav.push({ name: 'activity', id: a.id })}
              >
                <div className="emoji-badge">{a.emoji}</div>
                <div className="activity-body">
                  <div className="activity-title">
                    <span className="name">{a.name}</span>
                    {done && <span className="check">✓</span>}
                  </div>
                  <ProgressBar value={minSec ? today / minSec : today > 0 ? 1 : 0} color={a.color} />
                  <div className="activity-meta">
                    <span>
                      {formatDuration(today)}
                      {minSec > 0 && <span className="muted"> / {a.dailyMinMinutes} мин</span>}
                    </span>
                    <span className="muted">
                      {streak.current > 0 && <>🔥 {streak.current} · </>}
                      {formatHours(total)}
                    </span>
                  </div>
                </div>
                <button
                  className={'play-btn' + (isRunning ? ' running' : '')}
                  aria-label={isRunning ? 'Остановить' : 'Запустить таймер'}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isRunning) timer.stop();
                    else timer.start(a.id);
                  }}
                >
                  {isRunning ? '■' : '▶'}
                </button>
              </div>
            );
          })}
        </div>
      )}
      {timer.modal}
    </div>
  );
}
