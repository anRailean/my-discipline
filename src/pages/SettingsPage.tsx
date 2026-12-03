import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { dayKey } from '../lib/time';
import { LANGS } from '../lib/lang';
import { changeLanguage, useLang, useT } from '../i18n';

type ImportStatus = { ok: true } | { ok: false; error: string };

export function SettingsPage() {
  const t = useT();
  const lang = useLang();
  const store = useStore();
  const fileInput = useRef<HTMLInputElement>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [status, setStatus] = useState<ImportStatus | null>(null);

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
      if (!confirm(t.confirmImport)) return;
      store.importData(parsed);
      setStatus({ ok: true });
    } catch (e) {
      setStatus({ ok: false, error: (e as Error).message });
    }
  };

  const { activities, sessions, goals, scopes } = store.data;

  return (
    <div className="page">
      <header className="home-header">
        <h1>{t.settings}</h1>
      </header>

      <section>
        <h2 className="section-title">{t.language}</h2>
        <div className="card">
          <div className="chips">
            {LANGS.map((l) => (
              <button
                key={l.code}
                className={'chip' + (lang === l.code ? ' active' : '')}
                onClick={() => changeLanguage(l.code)}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="section-title">{t.backup}</h2>
        <div className="card">
          <p className="muted small">{t.backupHint}</p>
          <div className="row-gap wrap">
            <button className="btn primary" onClick={doExport}>
              {t.exportJson}
            </button>
            <button className="btn ghost" onClick={() => fileInput.current?.click()}>
              {t.importFile}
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
          {status && <p className="small">{status.ok ? t.importDone : t.importError(status.error)}</p>}
        </div>
      </section>

      <section>
        <h2 className="section-title">{t.dataSection}</h2>
        <div className="card">
          <div className="row-between">
            <span>{t.activitiesCount}</span>
            <b>{activities.length}</b>
          </div>
          <div className="row-between">
            <span>{t.sessions}</span>
            <b>{sessions.length}</b>
          </div>
          <div className="row-between">
            <span>{t.goalsCount}</span>
            <b>{goals.length}</b>
          </div>
          <div className="row-between">
            <span>{t.scopesCount}</span>
            <b>{scopes.length}</b>
          </div>
          <div className="row-between">
            <span>{t.persistentStorage}</span>
            <b>{persisted === null ? '—' : persisted ? t.yes : t.no}</b>
          </div>
        </div>
      </section>

      <p className="muted small center">{t.versionLine}</p>
    </div>
  );
}
