import { useState } from 'react';
import { useStore } from '../store';
import { uid } from '../lib/db';
import { formatDateShort } from '../lib/time';
import type { Goal } from '../types';
import { ProgressBar } from './ui';
import { useT } from '../i18n';

/** Опциональные цели-квесты внутри занятия */
export function GoalsSection({ activityId, color }: { activityId: string; color: string }) {
  const t = useT();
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
        <h2 className="section-title">{t.goals}</h2>
        {!adding && (
          <button className="text-btn" onClick={() => setAdding(true)}>
            {t.newGoal}
          </button>
        )}
      </div>

      {adding && (
        <div className="card inline-form">
          <input
            autoFocus
            placeholder={t.goalPlaceholder}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && create()}
          />
          <div className="row-gap">
            <button className="btn primary small" onClick={create} disabled={!title.trim()}>
              {t.create}
            </button>
            <button className="btn ghost small" onClick={() => setAdding(false)}>
              {t.cancel}
            </button>
          </div>
        </div>
      )}

      {active.length === 0 && !adding && (
        <p className="muted small">
          {t.goalsHint}
        </p>
      )}

      {active.map((g) => (
        <GoalCard key={g.id} goal={g} color={color} />
      ))}

      {done.length > 0 && (
        <>
          <button className="text-btn" onClick={() => setShowDone(!showDone)}>
            {t.completedGoals(done.length)} {showDone ? '▴' : '▾'}
          </button>
          {showDone && done.map((g) => <GoalCard key={g.id} goal={g} color={color} />)}
        </>
      )}
    </section>
  );
}

function GoalCard({ goal, color }: { goal: Goal; color: string }) {
  const t = useT();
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
              <button className="icon-btn small" aria-label={t.deleteStep} onClick={() => removeStep(s.id)}>
                ✕
              </button>
            </div>
          ))}

          {!goal.completedAt && (
            <div className="add-step">
              <input
                placeholder={t.newStep}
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
                <span className="muted small">{t.completedOn(formatDateShort(goal.completedAt))}</span>
                <button className="text-btn" onClick={() => saveGoal({ ...goal, completedAt: undefined })}>
                  {t.reopenGoal}
                </button>
              </>
            ) : (
              <button
                className={'btn small ' + (allDone ? 'primary' : 'ghost')}
                onClick={() => saveGoal({ ...goal, completedAt: Date.now() })}
              >
                {t.markGoalDone}
              </button>
            )}
            <button
              className="text-btn danger"
              onClick={() => confirm(t.confirmDeleteGoal(goal.title)) && deleteGoal(goal.id)}
            >
              {t.delete}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
