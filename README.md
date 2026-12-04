# Level Up — personal edition (PWA)

An RPG-style tracker for daily practice: a daily minimum, a timer, accumulated hours (like the playtime counter in Steam), streaks, an activity heatmap, optional quest-like goals, yearly scopes, and yearly statistics ("seasons").

Stack: React 19 + TypeScript + Vite. No backend: all data is stored in IndexedDB on the phone.

The interface is available in **English** and **Russian**. On first launch the app follows the device language (Russian → Russian, anything else → English); you can switch any time in **Settings → Language**.

## Run locally

```bash
npm install
npm run dev
```

Vite prints two addresses: `localhost` and `Network` (for example `http://192.168.1.10:5173`).
Open the `Network` address in Safari on your iPhone (the phone and the computer must be on the same Wi-Fi network). This is a convenient way to check the layout on a real phone while developing.

Type check: `npm run typecheck`.

## Deploy to GitHub Pages (to use it from your phone at any time)

1. Create a **public** repository on GitHub (free Pages hosting works for public repos; your data is stored only on the phone and never ends up in the code anyway).
2. Push the project to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Level Up v0.1"
   git branch -M main
   git remote add origin https://github.com/<your-username>/level-up.git
   git push -u origin main
   ```
3. In the repository, go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Open the **Actions** tab. The "Deploy to GitHub Pages" workflow will build and publish the site (1–2 minutes). If the first run failed because Pages wasn't enabled yet, click **Re-run jobs**.
5. The app will be available at `https://<your-username>.github.io/level-up/`.

Every subsequent `git push` to `main` updates the app automatically.

## Install on iPhone

1. Open the address in **Safari**.
2. Tap **Share** → **Add to Home Screen** → **Add**.
3. Launch it from the icon. It opens full screen and works offline.

After a code update, close the app (swipe it away in the app switcher) and open it again to load the new version.

## Important: your data

- Data is stored inside the app on the phone. **If you delete the icon, the data is deleted too.**
- Make backups: **Settings → Export to JSON** → "Save to Files" / iCloud.
- To restore: **Settings → Import from file** (this replaces all current data).
- The Home Screen app and the same site opened in regular Safari use separate storage.

## Year scopes

The 🎯 **Scopes** tab holds what you want to reach by the end of a year. Each scope has:

- a **name**, e.g. "Vocal range" or "Digital piano";
- the **scope** itself, the final target, e.g. "C (2nd octave)" or "Buy it";
- the **current state**, free text you update during the year, e.g. "A (1st octave)" → "B (1st octave)", or "10$ / 1000$" → "250$ / 1000$";
- the **year** it should be reached by (the end of that year). It defaults to the year you are viewing and can be changed later, e.g. to move an unfinished scope to next year.

Every update is kept with its date, so expanding a scope shows how you got there. When you reach it, mark it **Achieved**. The tab shows the current season, the next year, and any other year that has scopes.

## How it works

```
src/
  types.ts               models: Activity, Session, Goal, Scope, ActiveTimer
  store.tsx              app state + persistence to IndexedDB
  lib/db.ts              dependency-free IndexedDB wrapper
  lib/stats.ts           calculations: hours per day, streaks, heatmap levels
  lib/time.ts            dates and formatting (language-aware)
  lib/lang.ts            current UI language (plain TypeScript, no React)
  i18n/                  UI strings: ru.ts, en.ts + useT() hook and language switching
  components/            UI components, timer, goals
  pages/                 screens: Today, Activity, Form, Scopes, Statistics, Settings
public/
  manifest.webmanifest   PWA manifest
  sw.js                  service worker (offline support)
  icons/                 icons
```

Key design decisions:

- **A log of sessions is stored, not counters.** Hours, streaks and yearly statistics are all computed from sessions, so future achievements, XP and seasons can be calculated retroactively over the entire history.
- **The timer stores its start time** (`activeTimer.startedAt`) instead of ticking. You can minimize or close the app and the time will still be counted correctly.
- If the timer ran for more than 2 hours, the app asks when you stop it whether you forgot to turn it off, and lets you correct the duration.
- Sessions shorter than 30 seconds are not saved (accidental taps).
- Any session in the history can be edited (✎): its date, start time and duration. Manual entries have no real start time, so only their date and duration change.
- An activity's icon is a single emoji: typing a new one in the custom field replaces the old one.
- A streak doesn't break while today's minimum isn't met yet: it is counted from yesterday until the day is over.
- **Translations are plain objects.** `i18n/ru.ts` defines the shape and `i18n/en.ts` must match it, so TypeScript reports any missing or extra string. Strings that need values are functions, e.g. `confirmDeleteGoal: (title) => ...`. To add a language, add a dictionary, register it in `i18n/index.ts` and `lib/lang.ts`, and add its date/plural rules in `lib/time.ts`.
- **A scope stores its history of states**, not just the latest one (`Scope.updates`; the last entry is the current state).
- The IndexedDB schema is at version 2 (version 2 added the `scopes` store); existing data is kept on upgrade. Backups are written as version 2, and version 1 backups (without scopes) still import.
- The chosen language is stored in `localStorage` on the device; it is not part of the JSON backup.
- `lib/` and `types.ts` are plain TypeScript with no React, so they can be reused in a future React Native + Expo version.
