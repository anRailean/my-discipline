import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { dayKey } from '../lib/time';

export function SettingsPage() {
  const store = useStore();
  const fileInput = useRef<HTMLInputElement>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted).catch(() => setPersisted(null));
  }, []);

  const doExport = async () => {
    const json = JSON.stringify(store.exportData(), null, 2);
    const name = `level-up-backup-${dayKey(Date.now())}.json`;
    const file = new File([json], name, { type: 'application/json' });
    // На iPhone удобнее через «Поделиться» → «Сохранить в Файлы»
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: name });
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const doImport = async (f: File) => {
    try {
      const parsed = JSON.parse(await f.text());
      if (!confirm('Заменить ВСЕ текущие данные данными из файла?')) return;
      store.importData(parsed);
      setMsg('Данные восстановлены ✓');
    } catch (e) {
      setMsg('Ошибка импорта: ' + (e as Error).message);
    }
  };

  const { activities, sessions, goals } = store.data;

  return (
    <div className="page">
      <header className="home-header">
        <h1>Настройки</h1>
      </header>

      <section>
        <h2 className="section-title">Бэкап</h2>
        <div className="card">
          <p className="muted small">
            Все данные хранятся только на этом телефоне. Время от времени сохраняй бэкап в «Файлы» или iCloud — если
            удалить иконку приложения, данные пропадут.
          </p>
          <div className="row-gap wrap">
            <button className="btn primary" onClick={doExport}>
              Экспорт в JSON
            </button>
            <button className="btn ghost" onClick={() => fileInput.current?.click()}>
              Импорт из файла
            </button>
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) doImport(f);
              e.target.value = '';
            }}
          />
          {msg && <p className="small">{msg}</p>}
        </div>
      </section>

      <section>
        <h2 className="section-title">Данные</h2>
        <div className="card">
          <div className="row-between">
            <span>Занятий</span>
            <b>{activities.length}</b>
          </div>
          <div className="row-between">
            <span>Сессий</span>
            <b>{sessions.length}</b>
          </div>
          <div className="row-between">
            <span>Целей</span>
            <b>{goals.length}</b>
          </div>
          <div className="row-between">
            <span>Защищённое хранилище</span>
            <b>{persisted === null ? '—' : persisted ? 'да' : 'нет'}</b>
          </div>
        </div>
      </section>

      <p className="muted small center">Level Up v0.1 · личная версия</p>
    </div>
  );
}
