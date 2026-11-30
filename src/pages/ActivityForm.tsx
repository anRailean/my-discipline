import { useState } from 'react';
import { useStore } from '../store';
import { uid } from '../lib/db';
import { TopBar } from '../components/ui';
import type { Nav } from '../App';

const EMOJIS = ['🎹', '🎸', '🎤', '📚', '🇬🇧', '💻', '🏋️', '🏃', '🧘', '✍️', '🎨', '🧠', '♟️', '🚛', '🎮', '🌱'];
const COLORS = ['#f2c14e', '#ff7a59', '#ff5d8f', '#b583ff', '#5b8cff', '#36c5f0', '#2ed3a5', '#8bd450'];
const MINUTES = [10, 15, 20, 30, 45, 60];

export function ActivityForm({ id, nav }: { id?: string; nav: Nav }) {
  const { data, saveActivity, deleteActivity } = useStore();
  const existing = id ? data.activities.find((a) => a.id === id) : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [emoji, setEmoji] = useState(existing?.emoji ?? EMOJIS[0]);
  const [color, setColor] = useState(existing?.color ?? COLORS[data.activities.length % COLORS.length]);
  const [minutes, setMinutes] = useState(String(existing?.dailyMinMinutes ?? 20));

  const mins = Number(minutes);
  const valid = name.trim().length > 0 && Number.isFinite(mins) && mins >= 0 && mins <= 24 * 60;

  const save = () => {
    if (!valid) return;
    saveActivity({
      id: existing?.id ?? uid(),
      name: name.trim(),
      emoji: emoji.trim() || '⭐',
      color,
      dailyMinMinutes: Math.round(mins),
      createdAt: existing?.createdAt ?? Date.now(),
      archived: existing?.archived ?? false,
    });
    nav.back();
  };

  return (
    <div className="page">
      <TopBar title={existing ? 'Изменить занятие' : 'Новое занятие'} onBack={nav.back} />

      <div className="form">
        <div className="preview" style={{ borderColor: color }}>
          <span className="preview-emoji">{emoji || '⭐'}</span>
          <span>{name || 'Название'}</span>
        </div>

        <label className="field">
          <span>Название</span>
          <input autoFocus={!existing} placeholder="Пианино" value={name} onChange={(e) => setName(e.target.value)} />
        </label>

        <div className="field">
          <span>Иконка</span>
          <div className="emoji-grid">
            {EMOJIS.map((e) => (
              <button key={e} className={'emoji-opt' + (emoji === e ? ' active' : '')} onClick={() => setEmoji(e)}>
                {e}
              </button>
            ))}
            <input
              className="emoji-custom"
              placeholder="свой"
              value={EMOJIS.includes(emoji) ? '' : emoji}
              onChange={(e) => setEmoji(e.target.value.slice(0, 8))}
            />
          </div>
        </div>

        <div className="field">
          <span>Цвет</span>
          <div className="color-row">
            {COLORS.map((c) => (
              <button
                key={c}
                className={'color-opt' + (color === c ? ' active' : '')}
                style={{ background: c }}
                onClick={() => setColor(c)}
                aria-label={c}
              />
            ))}
          </div>
        </div>

        <label className="field">
          <span>Минимум в день, минут</span>
          <input inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value.replace(/\D/g, ''))} />
        </label>
        <div className="chips">
          {MINUTES.map((m) => (
            <button key={m} className={'chip' + (mins === m ? ' active' : '')} onClick={() => setMinutes(String(m))}>
              {m}
            </button>
          ))}
        </div>
        <p className="muted small">0 — без минимума: просто копишь часы.</p>

        <button className="btn primary big" disabled={!valid} onClick={save}>
          {existing ? 'Сохранить' : 'Добавить'}
        </button>

        {existing && (
          <div className="danger-zone">
            <button
              className="btn ghost"
              onClick={() => {
                saveActivity({ ...existing, archived: !existing.archived });
                nav.home();
              }}
            >
              {existing.archived ? 'Вернуть из архива' : 'Убрать в архив'}
            </button>
            <p className="muted small">В архиве занятие не показывается на главной, но вся история и часы сохраняются.</p>
            <button
              className="btn danger-ghost"
              onClick={() => {
                if (confirm(`Удалить «${existing.name}» навсегда вместе со всей историей?`)) {
                  deleteActivity(existing.id);
                  nav.home();
                }
              }}
            >
              Удалить навсегда
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
