import { useState } from 'react';
import { useStore } from '../store';
import { uid } from '../lib/db';
import { TopBar } from '../components/ui';
import type { Nav } from '../App';
import { useT } from '../i18n';
import { firstGrapheme, lastGrapheme } from '../lib/text';

const EMOJIS = ['🎹', '🎸', '🎤', '📚', '🇬🇧', '💻', '🏋️', '🏃', '🧘', '✍️', '🎨', '🧠', '♟️', '🚛', '🎮', '🌱'];
const COLORS = ['#f2c14e', '#ff7a59', '#ff5d8f', '#b583ff', '#5b8cff', '#36c5f0', '#2ed3a5', '#8bd450'];
const MINUTES = [10, 15, 20, 30, 45, 60];

export function ActivityForm({ id, nav }: { id?: string; nav: Nav }) {
  const t = useT();
  const { data, saveActivity, deleteActivity } = useStore();
  const existing = id ? data.activities.find((a) => a.id === id) : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [emoji, setEmoji] = useState(existing ? firstGrapheme(existing.emoji) : EMOJIS[0]);
  const [color, setColor] = useState(existing?.color ?? COLORS[data.activities.length % COLORS.length]);
  const [minutes, setMinutes] = useState(String(existing?.dailyMinMinutes ?? 20));

  const mins = Number(minutes);
  const valid = name.trim().length > 0 && Number.isFinite(mins) && mins >= 0 && mins <= 24 * 60;

  const save = () => {
    if (!valid) return;
    saveActivity({
      id: existing?.id ?? uid(),
      name: name.trim(),
      emoji: firstGrapheme(emoji) || '⭐',
      color,
      dailyMinMinutes: Math.round(mins),
      createdAt: existing?.createdAt ?? Date.now(),
      archived: existing?.archived ?? false,
    });
    nav.back();
  };

  return (
    <div className="page">
      <TopBar title={existing ? t.editActivity : t.newActivity} onBack={nav.back} />

      <div className="form">
        <div className="preview" style={{ borderColor: color }}>
          <span className="preview-emoji">{emoji || '⭐'}</span>
          <span>{name || t.name}</span>
        </div>

        <label className="field">
          <span>{t.name}</span>
          <input autoFocus={!existing} placeholder={t.namePlaceholder} value={name} onChange={(e) => setName(e.target.value)} />
        </label>

        <div className="field">
          <span>{t.icon}</span>
          <div className="emoji-grid">
            {EMOJIS.map((e) => (
              <button key={e} className={'emoji-opt' + (emoji === e ? ' active' : '')} onClick={() => setEmoji(e)}>
                {e}
              </button>
            ))}
            <input
              className="emoji-custom"
              placeholder={t.customEmoji}
              value={EMOJIS.includes(emoji) ? '' : emoji}
              onChange={(e) => setEmoji(lastGrapheme(e.target.value))}
            />
          </div>
        </div>

        <div className="field">
          <span>{t.color}</span>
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
          <span>{t.dailyMinLabel}</span>
          <input inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value.replace(/\D/g, ''))} />
        </label>
        <div className="chips">
          {MINUTES.map((m) => (
            <button key={m} className={'chip' + (mins === m ? ' active' : '')} onClick={() => setMinutes(String(m))}>
              {m}
            </button>
          ))}
        </div>
        <p className="muted small">{t.zeroMinHint}</p>

        <button className="btn primary big" disabled={!valid} onClick={save}>
          {existing ? t.save : t.add}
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
              {existing.archived ? t.unarchive : t.archive}
            </button>
            <p className="muted small">{t.archiveHint}</p>
            <button
              className="btn danger-ghost"
              onClick={() => {
                if (confirm(t.confirmDeleteActivity(existing.name))) {
                  deleteActivity(existing.id);
                  nav.home();
                }
              }}
            >
              {t.deleteForever}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
