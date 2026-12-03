import { useSyncExternalStore } from 'react';
import { getLang, isLang, setLang, subscribeLang, type Lang } from '../lib/lang';
import { ru, type Dict } from './ru';
import { en } from './en';

const DICTS: Record<Lang, Dict> = { en, ru };
const STORAGE_KEY = 'level-up-lang';

/** Saved choice, otherwise the device language (Russian → ru, anything else → en) */
function detectLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLang(saved)) return saved;
  } catch {
    /* storage unavailable */
  }
  const device = (navigator.languages?.[0] ?? navigator.language ?? '').toLowerCase();
  return device.startsWith('ru') ? 'ru' : 'en';
}

function apply(lang: Lang) {
  setLang(lang);
  document.documentElement.lang = lang;
}

/** Call once before the first render */
export function initLanguage() {
  apply(detectLang());
}

export function changeLanguage(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* storage unavailable: the choice lasts until the app is closed */
  }
  apply(lang);
}

/** Strings outside React components (alerts, errors) */
export function tr(): Dict {
  return DICTS[getLang()];
}

/** Current language; the component re-renders when it changes */
export function useLang(): Lang {
  return useSyncExternalStore(subscribeLang, getLang);
}

/** Strings for the current language; the component re-renders when it changes */
export function useT(): Dict {
  return DICTS[useLang()];
}
