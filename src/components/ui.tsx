import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { HeatLevel } from '../lib/stats';
import { addDays, dayKey, formatDateShort, formatDuration, startOfDay } from '../lib/time';
import { useT } from '../i18n';

export const colorVar = (color: string) => ({ '--c': color }) as CSSProperties;

export function Modal(props: { open: boolean; title: string; onClose(): void; children: ReactNode }) {
  if (!props.open) return null;
  return (
    <div className="modal-backdrop" onClick={props.onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <h3 className="sheet-title">{props.title}</h3>
        {props.children}
      </div>
    </div>
  );
}

export function ProgressBar({ value, color }: { value: number; color: string }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div className={'progress' + (value >= 1 ? ' done' : '')} style={colorVar(color)}>
      <div className="progress-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function TopBar(props: { title?: string; onBack?(): void; right?: ReactNode }) {
  const t = useT();
  return (
    <div className="topbar">
      {props.onBack ? (
        <button className="icon-btn" onClick={props.onBack} aria-label={t.back}>
          ‹
        </button>
      ) : (
        <span />
      )}
      <div className="topbar-title">{props.title}</div>
      <div className="topbar-right">{props.right}</div>
    </div>
  );
}

/** Карта активности как на GitHub: колонки — недели (пн..вс) */
export function Heatmap(props: {
  from: Date;
  to: Date;
  byDay: Map<string, number>;
  level(sec: number): HeatLevel;
  color: string;
}) {
  const t = useT();
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [props.from.getTime(), props.to.getTime()]);

  const from = startOfDay(props.from);
  const to = startOfDay(props.to);
  const todayKey = dayKey(Date.now());
  const mondayOffset = (from.getDay() + 6) % 7;
  let d = addDays(from, -mondayOffset);
  const cells: ReactNode[] = [];
  while (d <= to || (d.getDay() + 6) % 7 !== 0) {
    const k = dayKey(d);
    const outside = d < from || d > to;
    const sec = props.byDay.get(k) ?? 0;
    const lvl = outside ? 0 : props.level(sec);
    cells.push(
      <div
        key={k}
        className={`cell l${lvl}${outside ? ' outside' : ''}${k === todayKey ? ' today' : ''}`}
        title={outside ? undefined : `${formatDateShort(d)}: ${sec ? formatDuration(sec) : '—'}`}
      />,
    );
    d = addDays(d, 1);
  }
  return (
    <div>
      <div className="heatmap-wrap" ref={scroller}>
        <div className="heatmap" style={colorVar(props.color)}>
          {cells}
        </div>
      </div>
      <div className="heatmap-legend">
        {t.less} <span className="cell l0" />
        <span className="cell l1" style={colorVar(props.color)} />
        <span className="cell l2" style={colorVar(props.color)} />
        <span className="cell l3" style={colorVar(props.color)} />
        <span className="cell l4" style={colorVar(props.color)} /> {t.more}
      </div>
    </div>
  );
}
