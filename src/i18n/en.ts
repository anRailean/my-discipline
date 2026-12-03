import type { Dict } from './ru';

export const en: Dict = {
  // Common
  today: 'Today',
  stats: 'Statistics',
  settings: 'Settings',
  back: 'Back',
  cancel: 'Cancel',
  save: 'Save',
  add: 'Add',
  create: 'Create',
  delete: 'Delete',
  edit: 'Edit',
  minutes: 'Minutes',
  date: 'Date',
  sessions: 'Sessions',
  minShort: (n) => `${n} min`,

  // Loading and saving
  loading: 'Loading…',
  loadFailed: (err) => `Failed to load data: ${err}`,
  saveFailed: (err) => `Failed to save data: ${err}`,
  notBackupFile: 'This is not a Level Up backup file',

  // Home
  addActivity: 'Add activity',
  dailiesDone: (total) => ` / ${total} dailies done`,
  totalToday: (dur) => `Total today: ${dur}`,
  stop: 'Stop',
  emptyTitle: 'Begin your adventure',
  emptyText: 'Add your first daily activity and a daily minimum. For example, "Piano — 20 minutes".',
  startTimer: 'Start timer',
  stopTimer: 'Stop',

  // Timer
  confirmSwitchTimer: (current, next) => `The "${current}" timer is running. Stop it and start "${next}"?`,
  longSession: 'Long session',
  longSessionText: (dur) =>
    `The timer ran for ${dur}. If you forgot to stop it, correct how long you actually practiced.`,
  confirmDiscardSession: 'Discard this session without saving?',
  discardSession: "Don't save",
  keepRunning: 'Keep the timer running',

  // Activity screen
  activityNotFound: 'Activity not found.',
  archivedTag: 'archived',
  totalLine: (dur) => `total · ${dur}`,
  startBtn: '▶ Start',
  stopBtn: '■ Stop',
  addTimeManually: '+ Add time manually',
  leftToDaily: (dur) => `${dur} left to complete your daily`,
  dailyDone: 'Daily complete ✓',
  statStreak: 'Streak',
  statBestStreak: 'Best streak',
  stat7Days: 'Last 7 days',
  statThisYear: 'This year',
  statActiveDays: 'Active days',
  activitySection: 'Activity',
  historySection: 'History',
  noSessions: 'No sessions yet. Tap "Start" and take the first step.',
  manualEntry: 'manual',
  confirmDeleteSession: (dur, date) => `Delete the ${dur} session from ${date}?`,
  showAll: (n) => `Show all (${n})`,
  addTime: 'Add time',

  // Goals
  goals: 'Goals',
  newGoal: '+ New goal',
  goalPlaceholder: 'e.g. learn "River Flows in You"',
  goalsHint: 'Optional. Break a big goal into quest steps and check them off as you go.',
  completedGoals: (n) => `🏆 Completed goals (${n})`,
  newStep: 'New step…',
  deleteStep: 'Delete step',
  completedOn: (date) => `Completed ${date}`,
  reopenGoal: 'Reopen',
  markGoalDone: '🏆 Goal complete',
  confirmDeleteGoal: (title) => `Delete the goal "${title}"?`,

  // Activity form
  newActivity: 'New activity',
  editActivity: 'Edit activity',
  name: 'Name',
  namePlaceholder: 'Piano',
  icon: 'Icon',
  customEmoji: 'custom',
  color: 'Color',
  dailyMinLabel: 'Daily minimum, minutes',
  zeroMinHint: '0 means no minimum: you just accumulate hours.',
  archive: 'Archive',
  unarchive: 'Restore from archive',
  archiveHint: 'Archived activities are hidden from the home screen, but all history and hours are kept.',
  confirmDeleteActivity: (name) => `Delete "${name}" permanently along with all its history?`,
  deleteForever: 'Delete permanently',

  // Statistics
  season: (year) => `Season ${year}`,
  inYear: (year) => `in ${year}`,
  withPractice: 'with practice',
  yearInSquares: 'Year in squares',
  activitiesIn: (year) => `Activities in ${year}`,
  nothingYet: 'Nothing here yet.',
  archivedShort: 'archived',
  allTime: (dur) => `All time: ${dur}`,

  // Settings
  language: 'Language',
  backup: 'Backup',
  backupHint:
    'All data is stored only on this phone. Save a backup to Files or iCloud from time to time: if you delete the app icon, the data is lost.',
  exportJson: 'Export to JSON',
  importFile: 'Import from file',
  confirmImport: 'Replace ALL current data with the data from the file?',
  importDone: 'Data restored ✓',
  importError: (msg) => `Import failed: ${msg}`,
  dataSection: 'Data',
  activitiesCount: 'Activities',
  goalsCount: 'Goals',
  persistentStorage: 'Persistent storage',
  yes: 'yes',
  no: 'no',
  versionLine: 'Level Up v0.1 · personal edition',

  // Heatmap legend
  less: 'less',
  more: 'more',
};
