import { useState } from 'react';
import { useNow, useStore } from '../store';
import { levelByGoal, secondsByDay, since, streakInfo, sumSec, inYear } from '../lib/stats';
import {
  addDays,
  dayKey,
  days,
  formatClock,
  formatDateShort,
  formatDuration,
  formatHours,
  formatTime,
  startOfDay,
} from '../lib/time';
import { colorVar, Heatmap, Modal, ProgressBar, TopBar } from '../components/ui';
import { useTimerControls } from '../components/useTimerControls';
import { GoalsSection } from '../components/GoalsSection';
import type { Nav } from '../App';
import { useT } from '../i18n';

export function ActivityPage({ id, nav }: { id: string; nav: Nav }) {
  const t = useT();
  const store = useStore();
  const { data } = store;
  const timer = useTimerControls();
  const now = useNow(data.activeTimer?.activityId === id);
  const [manualOpen, setManualOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const a = data.activities.find((x) => x.id === id);
  if (!a) {
    return (
      <div className="page">
        <TopBar onBack={nav.back} />
        <p className="muted">{t.activityNotFound}</p>
      </div>
    );
  }

  const sessions = data.sessions.filter((s) => s.activityId === id);
  const byDay = secondsByDay(sessions);
  const todayKey = dayKey(now);
  const isRunning = data.activeTimer?.activityId === id;
  const live = isRunning ? (now - data.activeTimer!.startedAt) / 1000 : 0;
  const liveToday = isRunning && dayKey(data.activeTimer!.startedAt) === todayKey ? live : 0;

  const minSec = a.dailyMinMinutes * 60;
  const today = (byDay.get(todayKey) ?? 0) + liveToday;
  const total = sumSec(sessions) + live;
  const week = sumSec(sessions, since(addDays(startOfDay(now), -6).getTime())) + liveToday;
  const year = sumSec(sessions, inYear(new Date(now).getFullYear())) + live;
  const streak = streakInfo(byDay, minSec, liveToday, now);
  const activeDays = [...byDay.values()].filter((v) => v > 0).length;

  const history = [...sessions].reverse();
  const visibleHistory = showAll ? history : history.slice(0, 15);

  return (
    <div className="page" style={colorVar(a.color)}>
      <TopBar
        onBack={nav.back}
        right={
          <button className="text-btn" onClick={() => nav.push({ name: 'edit', id })}>
            {t.edit}
          </button>
        }
      />

      <div className="hero">
        <div className="hero-emoji">{a.emoji}</div>
        <h1>{a.name}</h1>
        {a.archived && <div className="tag">{t.archivedTag}</div>}
        <div className="hero-total">{formatHours(total)}</div>
        <div className="muted small">{t.totalLine(formatDuration(total))}</div>
      </div>

      <div className={'timer-card' + (isRunning ? ' running' : '')}>
        <div className="timer-clock">{formatClock(isRunning ? live : 0)}</div>
        {isRunning ? (
          <button className="btn big stop" onClick={timer.stop}>
            {t.stopBtn}
          </button>
        ) : (
          <button className="btn big primary" onClick={() => timer.start(id)}>
            {t.startBtn}
          </button>
        )}
        <button className="text-btn" onClick={() => setManualOpen(true)}>
          {t.addTimeManually}
        </button>
      </div>

      <div className="card">
        <div className="row-between">
          <span>{t.today}</span>
          <span>
            <b>{formatDuration(today)}</b>
            {minSec > 0 && <span className="muted"> / {t.minShort(a.dailyMinMinutes)}</span>}
          </span>
        </div>
        <ProgressBar value={minSec ? today / minSec : today > 0 ? 1 : 0} color={a.color} />
        {minSec > 0 && today < minSec && (
          <div className="muted small">{t.leftToDaily(formatDuration(minSec - today + 59))}</div>
        )}
        {minSec > 0 && today >= minSec && <div className="ok small">{t.dailyDone}</div>}
      </div>

      <div className="stat-grid">
        <Stat label={t.statStreak} value={`🔥 ${days(streak.current)}`} />
        <Stat label={t.statBestStreak} value={days(streak.best)} />
        <Stat label={t.stat7Days} value={formatDuration(week)} />
        <Stat label={t.statThisYear} value={formatHours(year)} />
        <Stat label={t.statActiveDays} value={String(activeDays)} />
        <Stat label={t.sessions} value={String(sessions.length)} />
      </div>

      <section>
        <h2 className="section-title">{t.activitySection}</h2>
        <div className="card">
          <Heatmap
            from={addDays(startOfDay(now), -7 * 17)}
            to={startOfDay(now)}
            byDay={liveToday ? new Map(byDay).set(todayKey, today) : byDay}
            level={(sec) => levelByGoal(sec, minSec)}
            color={a.color}
          />
        </div>
      </section>

      <GoalsSection activityId={id} color={a.color} />

      <section>
        <h2 className="section-title">{t.historySection}</h2>
        {history.length === 0 ? (
          <p className="muted">{t.noSessions}</p>
        ) : (
          <div className="card list-card">
            {visibleHistory.map((s) => (
              <div key={s.id} className="history-row">
                <div>
                  <div>{formatDateShort(s.start)}</div>
                  <div className="muted small">
                    {s.manual ? t.manualEntry : `${formatTime(s.start)}–${formatTime(s.end)}`}
                  </div>
                </div>
                <div className="history-right">
                  <b>{formatDuration(s.durationSec)}</b>
                  <button
                    className="icon-btn small"
                    aria-label={t.delete}
                    onClick={() => {
                      if (confirm(t.confirmDeleteSession(formatDuration(s.durationSec), formatDateShort(s.start))))
                        store.deleteSession(s.id);
                    }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
            {history.length > visibleHistory.length && (
              <button className="text-btn full" onClick={() => setShowAll(true)}>
                {t.showAll(history.length)}
              </button>
            )}
          </div>
        )}
      </section>

      <ManualSessionModal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        onSave={(date, minutes) => store.addManualSession(id, date, minutes)}
      />
      {timer.modal}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function ManualSessionModal(props: { open: boolean; onClose(): void; onSave(date: string, minutes: number): void }) {
  const t = useT();
  const [minutes, setMinutes] = useState('20');
  const [date, setDate] = useState(dayKey(Date.now()));
  const mins = Number(minutes.replace(',', '.'));
  const valid = mins > 0 && mins <= 24 * 60 && !!date && date <= dayKey(Date.now());

  return (
    <Modal open={props.open} title={t.addTime} onClose={props.onClose}>
      <label className="field">
        <span>{t.minutes}</span>
        <input inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
      </label>
      <div className="chips">
        {[10, 15, 20, 30, 45, 60].map((m) => (
          <button key={m} className={'chip' + (mins === m ? ' active' : '')} onClick={() => setMinutes(String(m))}>
            {m}
          </button>
        ))}
      </div>
      <label className="field">
        <span>{t.date}</span>
        <input type="date" value={date} max={dayKey(Date.now())} onChange={(e) => setDate(e.target.value)} />
      </label>
      <div className="sheet-actions">
        <button
          className="btn primary"
          disabled={!valid}
          onClick={() => {
            props.onSave(date, mins);
            props.onClose();
            setDate(dayKey(Date.now()));
          }}
        >
          {t.add}
        </button>
        <button className="btn ghost" onClick={props.onClose}>
          {t.cancel}
        </button>
      </div>
    </Modal>
  );
}
