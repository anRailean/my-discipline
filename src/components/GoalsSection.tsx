import { useState } from 'react';
import { useStore } from '../store';
import { uid } from '../lib/db';
import { formatDateShort } from '../lib/time';
import type { Goal } from '../types';
import { ProgressBar } from './ui';

/** Опциональные цели-квесты внутри занятия */
export function GoalsSection({ activityId, color }: { activityId: string; color: string }) {
  const { data, saveGoal } = useStore();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [showDone, setShowDone] = useState(false);

  const goals = data.goals.filter((g) => g.activityId === activityId);
  const active = goals.filter((g) => !g.completedAt);
  const done = goals.filter((g) => g.completedAt);

  const create = () => {
    const t = title.trim();
    if (!t) return;
    saveGoal({ id: uid(), activityId, title: t, steps: [], createdAt: Date.now() });
    setTitle('');
    setAdding(false);
  };

  return (
    <section>
      <div className="row-between">
        <h2 className="section-title">Цели</h2>
        {!adding && (
          <button className="text-btn" onClick={() => setAdding(true)}>
            + Новая цель
          </button>
        )}
      </div>

      {adding && (
        <div className="card inline-form">
          <input
            autoFocus
            placeholder="Например: выучить «River Flows in You»"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && create()}
          />
          <div className="row-gap">
            <button className="btn primary small" onClick={create} disabled={!title.trim()}>
              Создать
            </button>
            <button className="btn ghost small" onClick={() => setAdding(false)}>
              Отмена
            </button>
          </div>
        </div>
      )}

      {active.length === 0 && !adding && (
        <p className="muted small">
          Необязательно. Большую цель можно разбить на шаги-квесты и отмечать их по мере прохождения.
        </p>
      )}

      {active.map((g) => (
        <GoalCard key={g.id} goal={g} color={color} />
      ))}

      {done.length > 0 && (
        <>
          <button className="text-btn" onClick={() => setShowDone(!showDone)}>
            🏆 Выполненные цели ({done.length}) {showDone ? '▴' : '▾'}
          </button>
          {showDone && done.map((g) => <GoalCard key={g.id} goal={g} color={color} />)}
        </>
      )}
    </section>
  );
}

function GoalCard({ goal, color }: { goal: Goal; color: string }) {
  const { saveGoal, deleteGoal } = useStore();
  const [step, setStep] = useState('');
  const [open, setOpen] = useState(!goal.completedAt);

  const doneSteps = goal.steps.filter((s) => s.done).length;
  const allDone = goal.steps.length > 0 && doneSteps === goal.steps.length;

  const addStep = () => {
    const t = step.trim();
    if (!t) return;
    saveGoal({ ...goal, steps: [...goal.steps, { id: uid(), title: t, done: false }] });
    setStep('');
  };

  const toggle = (id: string) =>
    saveGoal({
      ...goal,
      steps: goal.steps.map((s) =>
        s.id === id ? { ...s, done: !s.done, doneAt: !s.done ? Date.now() : undefined } : s,
      ),
    });

  const removeStep = (id: string) => saveGoal({ ...goal, steps: goal.steps.filter((s) => s.id !== id) });

  return (
    <div className={'card goal' + (goal.completedAt ? ' completed' : '')}>
      <button className="goal-head" onClick={() => setOpen(!open)}>
        <span className="goal-title">
          {goal.completedAt ? '🏆 ' : '📜 '}
          {goal.title}
        </span>
        <span className="muted small">
          {goal.steps.length > 0 && `${doneSteps}/${goal.steps.length}`} {open ? '▴' : '▾'}
        </span>
      </button>
      {goal.steps.length > 0 && (
        <ProgressBar value={goal.completedAt ? 1 : doneSteps / goal.steps.length} color={color} />
      )}

      {open && (
        <div className="goal-body">
          {goal.steps.map((s) => (
            <div key={s.id} className={'step' + (s.done ? ' done' : '')}>
              <label>
                <input type="checkbox" checked={s.done} onChange={() => toggle(s.id)} />
                <span>{s.title}</span>
              </label>
              <button className="icon-btn small" aria-label="Удалить шаг" onClick={() => removeStep(s.id)}>
                ✕
              </button>
            </div>
          ))}

          {!goal.completedAt && (
            <div className="add-step">
              <input
                placeholder="Новый шаг…"
                value={step}
                onChange={(e) => setStep(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addStep()}
              />
              <button className="btn small" onClick={addStep} disabled={!step.trim()}>
                +
              </button>
            </div>
          )}

          <div className="row-gap goal-actions">
            {goal.completedAt ? (
              <>
                <span className="muted small">Выполнена {formatDateShort(goal.completedAt)}</span>
                <button className="text-btn" onClick={() => saveGoal({ ...goal, completedAt: undefined })}>
                  Вернуть в работу
                </button>
              </>
            ) : (
              <button
                className={'btn small ' + (allDone ? 'primary' : 'ghost')}
                onClick={() => saveGoal({ ...goal, completedAt: Date.now() })}
              >
                🏆 Цель выполнена
              </button>
            )}
            <button
              className="text-btn danger"
              onClick={() => confirm(`Удалить цель «${goal.title}»?`) && deleteGoal(goal.id)}
            >
              Удалить
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
