import { useState } from 'react';
import { useStore } from '../store';
import { uid } from '../lib/db';
import { days, formatDateShort, startOfDay } from '../lib/time';
import { Modal } from '../components/ui';
import { useT } from '../i18n';
import type { Scope } from '../types';

const EMOJIS = ['🎯', '🎤', '🎹', '🎸', '💰', '📚', '🇬🇧', '🏋️', '🏃', '🌍', '🏠', '🚗'];

const currentOf = (s: Scope) => s.updates[s.updates.length - 1];

/** Year scopes: what I want to reach by the end of the year and where I am now */
export function ScopesPage() {
  const t = useT();
  const { data } = useStore();
  const currentYear = new Date().getFullYear();
  const years = [...new Set([currentYear, currentYear + 1, ...data.scopes.map((s) => s.year)])].sort((a, b) => a - b);
  const [year, setYear] = useState(currentYear);
  const [creating, setCreating] = useState(false);
  const [showAchieved, setShowAchieved] = useState(false);

  const scopes = data.scopes.filter((s) => s.year === year);
  const active = scopes.filter((s) => !s.achievedAt);
  const achieved = scopes.filter((s) => s.achievedAt);
  const daysLeft = Math.round((new Date(year, 11, 31).getTime() - startOfDay(Date.now()).getTime()) / 864e5);

  return (
    <div className="page">
      <header className="home-header">
        <h1>{t.scopes}</h1>
        <button className="icon-btn add" onClick={() => setCreating(true)} aria-label={t.addScope}>
          +
        </button>
      </header>

      <div className="year-tabs">
        {years.map((y) => (
          <button key={y} className={'chip' + (y === year ? ' active' : '')} onClick={() => setYear(y)}>
            {y === currentYear ? t.season(y) : y}
          </button>
        ))}
      </div>
      {year === currentYear && <p className="muted small">{t.daysLeft(days(daysLeft))}</p>}

      {scopes.length === 0 ? (
        <div className="empty">
          <div className="empty-emoji">🎯</div>
          <h2>{t.scopesEmptyTitle(year)}</h2>
          <p className="muted">{t.scopesEmptyText}</p>
          <button className="btn primary" onClick={() => setCreating(true)}>
            {t.addScope}
          </button>
        </div>
      ) : (
        <div className="list">
          {active.map((s) => (
            <ScopeCard key={s.id} scope={s} onSaved={setYear} />
          ))}
          {achieved.length > 0 && (
            <>
              <button className="text-btn" onClick={() => setShowAchieved(!showAchieved)}>
                {t.achievedScopes(achieved.length)} {showAchieved ? '▴' : '▾'}
              </button>
              {showAchieved && achieved.map((s) => <ScopeCard key={s.id} scope={s} onSaved={setYear} />)}
            </>
          )}
        </div>
      )}

      {creating && <ScopeFormModal year={year} onSaved={setYear} onClose={() => setCreating(false)} />}
    </div>
  );
}

function ScopeCard({ scope, onSaved }: { scope: Scope; onSaved(year: number): void }) {
  const t = useT();
  const { saveScope, deleteScope } = useStore();
  const [open, setOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [editing, setEditing] = useState(false);

  const current = currentOf(scope);
  const history = [...scope.updates].reverse();

  return (
    <div className={'card goal' + (scope.achievedAt ? ' completed' : '')}>
      <button className="goal-head" onClick={() => setOpen(!open)}>
        <span className="goal-title">
          {scope.emoji} {scope.name}
        </span>
        <span className="muted small">{open ? '▴' : '▾'}</span>
      </button>

      <div className="scope-states">
        <div className="scope-state">
          <span className="muted small">{t.now}</span>
          <b>{current?.state ?? '—'}</b>
        </div>
        <span className="scope-arrow">→</span>
        <div className="scope-state">
          <span className="muted small">{t.scopeLabel}</span>
          <b className="scope-target">{scope.target}</b>
        </div>
      </div>

      {scope.achievedAt ? (
        <div className="ok small">{t.achievedOn(formatDateShort(scope.achievedAt))}</div>
      ) : (
        <div className="row-gap">
          <button className="btn primary small" onClick={() => setUpdating(true)}>
            {t.update}
          </button>
          <button className="btn ghost small" onClick={() => saveScope({ ...scope, achievedAt: Date.now() })}>
            {t.markAchieved}
          </button>
        </div>
      )}

      {open && (
        <div className="goal-body">
          {history.map((u, i) => (
            <div key={u.id} className="history-row">
              <div>
                <div>{u.state}</div>
                <div className="muted small">
                  {formatDateShort(u.at)}
                  {i === history.length - 1 && ` · ${t.startLabel}`}
                </div>
              </div>
              <button
                className="icon-btn small"
                aria-label={t.delete}
                onClick={() =>
                  confirm(t.confirmDeleteUpdate(u.state)) &&
                  saveScope({ ...scope, updates: scope.updates.filter((x) => x.id !== u.id) })
                }
              >
                ✕
              </button>
            </div>
          ))}

          <div className="row-gap goal-actions">
            {scope.achievedAt && (
              <button className="text-btn" onClick={() => saveScope({ ...scope, achievedAt: undefined })}>
                {t.reopenGoal}
              </button>
            )}
            <button className="text-btn" onClick={() => setEditing(true)}>
              {t.edit}
            </button>
            <button
              className="text-btn danger"
              onClick={() => confirm(t.confirmDeleteScope(scope.name)) && deleteScope(scope.id)}
            >
              {t.delete}
            </button>
          </div>
        </div>
      )}

      {updating && <UpdateModal scope={scope} onClose={() => setUpdating(false)} />}
      {editing && (
        <ScopeFormModal year={scope.year} scope={scope} onSaved={onSaved} onClose={() => setEditing(false)} />
      )}
    </div>
  );
}

/** Record a new current state; the previous ones stay in the history */
function UpdateModal({ scope, onClose }: { scope: Scope; onClose(): void }) {
  const t = useT();
  const { saveScope } = useStore();
  const prev = currentOf(scope)?.state ?? '';
  const [state, setState] = useState(prev);
  const value = state.trim();
  const valid = value.length > 0 && value !== prev;

  const save = () => {
    if (!valid) return;
    saveScope({ ...scope, updates: [...scope.updates, { id: uid(), at: Date.now(), state: value }] });
    onClose();
  };

  return (
    <Modal open title={t.updateState} onClose={onClose}>
      <p className="muted small">
        {scope.emoji} {scope.name} → {scope.target}
      </p>
      <label className="field">
        <span>{t.now}</span>
        <input autoFocus value={state} onChange={(e) => setState(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} />
      </label>
      <div className="sheet-actions">
        <button className="btn primary" disabled={!valid} onClick={save}>
          {t.save}
        </button>
        <button className="btn ghost" onClick={onClose}>
          {t.cancel}
        </button>
      </div>
    </Modal>
  );
}

const MIN_YEAR = 2000;
const MAX_YEAR = 2100;

/** Create a scope (with its starting state) or edit its name, emoji, target and year */
function ScopeFormModal(props: { year: number; scope?: Scope; onSaved(year: number): void; onClose(): void }) {
  const { scope, onSaved, onClose } = props;
  const t = useT();
  const { saveScope } = useStore();
  const [name, setName] = useState(scope?.name ?? '');
  const [emoji, setEmoji] = useState(scope?.emoji ?? EMOJIS[0]);
  const [target, setTarget] = useState(scope?.target ?? '');
  const [current, setCurrent] = useState('');
  const [yearText, setYearText] = useState(String(props.year));

  const thisYear = new Date().getFullYear();
  const quickYears = [thisYear, thisYear + 1, thisYear + 2];
  const year = Number(yearText);
  const yearValid = Number.isInteger(year) && year >= MIN_YEAR && year <= MAX_YEAR;
  const valid = name.trim().length > 0 && target.trim().length > 0 && yearValid;

  const save = () => {
    if (!valid) return;
    if (scope) {
      saveScope({ ...scope, name: name.trim(), emoji, target: target.trim(), year });
    } else {
      const now = Date.now();
      const state = current.trim();
      saveScope({
        id: uid(),
        name: name.trim(),
        emoji,
        target: target.trim(),
        year,
        updates: state ? [{ id: uid(), at: now, state }] : [],
        createdAt: now,
      });
    }
    onSaved(year);
    onClose();
  };

  return (
    <Modal open title={scope ? t.editScope : t.newScope} onClose={onClose}>
      <div className="emoji-grid">
        {EMOJIS.map((e) => (
          <button key={e} className={'emoji-opt' + (emoji === e ? ' active' : '')} onClick={() => setEmoji(e)}>
            {e}
          </button>
        ))}
      </div>
      <label className="field">
        <span>{t.name}</span>
        <input placeholder={t.scopeNamePlaceholder} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="field">
        <span>{t.scopeTargetLabel}</span>
        <input placeholder={t.scopeTargetPlaceholder} value={target} onChange={(e) => setTarget(e.target.value)} />
      </label>
      {!scope && (
        <label className="field">
          <span>{t.currentStateLabel}</span>
          <input placeholder={t.currentStatePlaceholder} value={current} onChange={(e) => setCurrent(e.target.value)} />
        </label>
      )}
      <label className="field">
        <span>{t.yearLabel}</span>
        <input
          inputMode="numeric"
          maxLength={4}
          value={yearText}
          onChange={(e) => setYearText(e.target.value.replace(/\D/g, ''))}
        />
      </label>
      <div className="chips">
        {quickYears.map((y) => (
          <button key={y} className={'chip' + (year === y ? ' active' : '')} onClick={() => setYearText(String(y))}>
            {y}
          </button>
        ))}
      </div>
      <div className="sheet-actions">
        <button className="btn primary" disabled={!valid} onClick={save}>
          {scope ? t.save : t.add}
        </button>
        <button className="btn ghost" onClick={onClose}>
          {t.cancel}
        </button>
      </div>
    </Modal>
  );
}
