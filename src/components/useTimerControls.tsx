import { useState } from 'react';
import { useStore } from '../store';
import { formatDuration } from '../lib/time';
import { Modal } from './ui';

/** Если таймер шёл дольше — спрашиваем, не забыл ли выключить */
const LONG_SESSION_SEC = 2 * 3600;

export function useTimerControls() {
  const { data, startTimer, stopTimer, cancelTimer } = useStore();
  const [pendingSec, setPendingSec] = useState<number | null>(null);
  const [minutes, setMinutes] = useState('');
  const active = data.activeTimer;

  const start = (activityId: string) => {
    if (active && active.activityId !== activityId) {
      const other = data.activities.find((a) => a.id === active.activityId);
      const next = data.activities.find((a) => a.id === activityId);
      const ok = confirm(`Сейчас идёт таймер «${other?.name ?? '?'}». Остановить его и запустить «${next?.name ?? '?'}»?`);
      if (!ok) return;
    }
    startTimer(activityId);
  };

  const stop = () => {
    if (!active) return;
    const sec = (Date.now() - active.startedAt) / 1000;
    if (sec > LONG_SESSION_SEC) {
      setPendingSec(sec);
      setMinutes(String(Math.round(sec / 60)));
    } else {
      stopTimer();
    }
  };

  const close = () => setPendingSec(null);
  const mins = Number(minutes.replace(',', '.'));

  const modal = (
    <Modal open={pendingSec !== null} title="Долгая сессия" onClose={close}>
      <p className="muted">
        Таймер шёл {formatDuration(pendingSec ?? 0)}. Если забыл его выключить — поправь, сколько реально
        занимался.
      </p>
      <label className="field">
        <span>Минут</span>
        <input inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
      </label>
      <div className="sheet-actions">
        <button
          className="btn primary"
          disabled={!(mins > 0)}
          onClick={() => {
            stopTimer(mins * 60);
            close();
          }}
        >
          Сохранить
        </button>
        <button
          className="btn danger-ghost"
          onClick={() => {
            if (confirm('Удалить эту сессию без сохранения?')) {
              cancelTimer();
              close();
            }
          }}
        >
          Не сохранять
        </button>
        <button className="btn ghost" onClick={close}>
          Таймер пусть идёт
        </button>
      </div>
    </Modal>
  );

  return { active, start, stop, modal };
}
