import { getLang } from './lang';

const pad = (n: number) => String(n).padStart(2, '0');

/** Локальная дата в формате YYYY-MM-DD */
export function dayKey(ts: number | Date): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDayKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function startOfDay(d: Date | number): Date {
  const x = new Date(d);
  return new Date(x.getFullYear(), x.getMonth(), x.getDate());
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

/** "12 min", "1 h 5 min", "3 h" (ru: «12 мин», «1 ч 5 мин», «3 ч») */
export function formatDuration(sec: number): string {
  const [H, M] = getLang() === 'ru' ? ['ч', 'мин'] : ['h', 'min'];
  const totalMin = Math.floor(sec / 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m} ${M}`;
  if (m === 0) return `${h} ${H}`;
  return `${h} ${H} ${m} ${M}`;
}

/** Like Steam: "47.5 h" (ru: «47,5 ч») */
export function formatHours(sec: number): string {
  const v = (sec / 3600).toFixed(1);
  return getLang() === 'ru' ? `${v.replace('.', ',')} ч` : `${v} h`;
}

/** Таймер: «04:12» или «1:04:12» */
export function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(ss)}` : `${pad(m)}:${pad(ss)}`;
}

export function formatTime(ts: number): string {
  const d = new Date(ts);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const RU_MONTHS = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];
const RU_WEEKDAYS = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];

const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const EN_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** "Friday, December 4" (ru: «Пятница, 4 декабря») */
export function formatDateLong(d: Date): string {
  if (getLang() === 'ru') {
    const wd = RU_WEEKDAYS[d.getDay()];
    return `${wd[0].toUpperCase()}${wd.slice(1)}, ${d.getDate()} ${RU_MONTHS[d.getMonth()]}`;
  }
  return `${EN_WEEKDAYS[d.getDay()]}, ${EN_MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/** "Dec 4", "Dec 4, 2025" (ru: «4 декабря», «4 декабря 2025») */
export function formatDateShort(ts: number | Date): string {
  const d = new Date(ts);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  if (getLang() === 'ru') {
    return `${d.getDate()} ${RU_MONTHS[d.getMonth()]}${sameYear ? '' : ` ${d.getFullYear()}`}`;
  }
  return `${EN_MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}${sameYear ? '' : `, ${d.getFullYear()}`}`;
}

/** Russian plural forms: 1 день, 2 дня, 5 дней */
export function pluralRu(n: number, one: string, few: string, many: string): string {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return one;
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
  return many;
}

/** "1 day", "5 days" (ru: «1 день», «5 дней») */
export const days = (n: number) =>
  getLang() === 'ru' ? `${n} ${pluralRu(n, 'день', 'дня', 'дней')}` : `${n} ${n === 1 ? 'day' : 'days'}`;
