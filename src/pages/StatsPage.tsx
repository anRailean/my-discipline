import { useState } from 'react';
import { useStore } from '../store';
import { inYear, levelByMinutes, secondsByDay, sumSec } from '../lib/stats';
import { formatDuration, formatHours, days } from '../lib/time';
import { colorVar, Heatmap } from '../components/ui';
import type { Nav } from '../App';
import { useT } from '../i18n';

export function StatsPage({ nav }: { nav: Nav }) {
  const t = useT();
  const { data } = useStore();
  const currentYear = new Date().getFullYear();
  const years = [...new Set([currentYear, ...data.sessions.map((s) => new Date(s.start).getFullYear())])].sort(
    (a, b) => b - a,
  );
  const [year, setYear] = useState(currentYear);

  const yearSessions = data.sessions.filter(inYear(year));
  const byDay = secondsByDay(yearSessions);
  const yearTotal = sumSec(yearSessions);
  const activeDays = [...byDay.values()].filter((v) => v > 0).length;

  const rows = data.activities
    .map((a) => ({
      a,
      year: sumSec(yearSessions, (s) => s.activityId === a.id),
      all: sumSec(data.sessions, (s) => s.activityId === a.id),
    }))
    .sort((x, y) => y.year - x.year || y.all - x.all);
  const maxYear = Math.max(1, ...rows.map((r) => r.year));
  const allTime = sumSec(data.sessions);

  return (
    <div className="page">
      <header className="home-header">
        <h1>{t.stats}</h1>
      </header>

      <div className="year-tabs">
        {years.map((y) => (
          <button key={y} className={'chip' + (y === year ? ' active' : '')} onClick={() => setYear(y)}>
            {y === currentYear ? t.season(y) : y}
          </button>
        ))}
      </div>

      <div className="stat-grid two">
        <div className="stat">
          <div className="stat-value">{formatHours(yearTotal)}</div>
          <div className="stat-label">{t.inYear(year)}</div>
        </div>
        <div className="stat">
          <div className="stat-value">{days(activeDays)}</div>
          <div className="stat-label">{t.withPractice}</div>
        </div>
      </div>

      <section>
        <h2 className="section-title">{t.yearInSquares}</h2>
        <div className="card">
          <Heatmap
            from={new Date(year, 0, 1)}
            to={year === currentYear ? new Date() : new Date(year, 11, 31)}
            byDay={byDay}
            level={levelByMinutes}
            color="#f2c14e"
          />
        </div>
      </section>

      <section>
        <h2 className="section-title">{t.activitiesIn(year)}</h2>
        {rows.length === 0 ? (
          <p className="muted">{t.nothingYet}</p>
        ) : (
          <div className="card list-card">
            {rows.map(({ a, year: y, all }) => (
              <button
                key={a.id}
                className="stat-row"
                style={colorVar(a.color)}
                onClick={() => nav.push({ name: 'activity', id: a.id })}
              >
                <div className="row-between">
                  <span>
                    {a.emoji} {a.name} {a.archived && <span className="tag">{t.archivedShort}</span>}
                  </span>
                  <b>{formatHours(y)}</b>
                </div>
                <div className="bar">
                  <div className="bar-fill" style={{ width: `${(y / maxYear) * 100}%` }} />
                </div>
                <div className="muted small">{t.allTime(formatDuration(all))}</div>
              </button>
            ))}
          </div>
        )}
      </section>

      <p className="muted small center">{t.allTime(formatHours(allTime))}</p>
    </div>
  );
}
