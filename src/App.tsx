import { useState } from 'react';
import { Home } from './pages/Home';
import { ActivityPage } from './pages/ActivityPage';
import { ActivityForm } from './pages/ActivityForm';
import { StatsPage } from './pages/StatsPage';
import { SettingsPage } from './pages/SettingsPage';
import { ScopesPage } from './pages/ScopesPage';
import { useT } from './i18n';

export type Screen =
  | { name: 'home' }
  | { name: 'scopes' }
  | { name: 'stats' }
  | { name: 'settings' }
  | { name: 'activity'; id: string }
  | { name: 'edit'; id?: string };

type Tab = 'home' | 'scopes' | 'stats' | 'settings';

export interface Nav {
  push(s: Screen): void;
  back(): void;
  home(): void;
}

export function App() {
  const t = useT();
  const [stack, setStack] = useState<Screen[]>([{ name: 'home' }]);
  const screen = stack[stack.length - 1];

  const nav: Nav = {
    push: (s) => {
      setStack((st) => [...st, s]);
      window.scrollTo(0, 0);
    },
    back: () => setStack((st) => (st.length > 1 ? st.slice(0, -1) : st)),
    home: () => setStack([{ name: 'home' }]),
  };

  const openTab = (t: Tab) => {
    setStack([{ name: t }]);
    window.scrollTo(0, 0);
  };

  const isTab = stack.length === 1;
  const key = JSON.stringify(screen) + stack.length;

  return (
    <div className="app">
      <main key={key}>
        {screen.name === 'home' && <Home nav={nav} />}
        {screen.name === 'scopes' && <ScopesPage />}
        {screen.name === 'stats' && <StatsPage nav={nav} />}
        {screen.name === 'settings' && <SettingsPage />}
        {screen.name === 'activity' && <ActivityPage id={screen.id} nav={nav} />}
        {screen.name === 'edit' && <ActivityForm id={screen.id} nav={nav} />}
      </main>

      {isTab && (
        <nav className="tabbar">
          {(
            [
              ['home', '⚔️', t.today],
              ['scopes', '🎯', t.scopes],
              ['stats', '📊', t.stats],
              ['settings', '⚙️', t.settings],
            ] as const
          ).map(([t, icon, label]) => (
            <button key={t} className={'tab' + (screen.name === t ? ' active' : '')} onClick={() => openTab(t)}>
              <span className="tab-icon">{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
