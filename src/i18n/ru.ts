// Russian strings. This object defines the shape (Dict) every other language must match.
export const ru = {
  // Common
  today: 'Сегодня',
  stats: 'Статистика',
  settings: 'Настройки',
  back: 'Назад',
  cancel: 'Отмена',
  save: 'Сохранить',
  add: 'Добавить',
  create: 'Создать',
  delete: 'Удалить',
  edit: 'Изменить',
  minutes: 'Минут',
  date: 'Дата',
  sessions: 'Сессий',
  minShort: (n: number) => `${n} мин`,

  // Loading and saving
  loading: 'Загрузка…',
  loadFailed: (err: string) => `Ошибка загрузки данных: ${err}`,
  saveFailed: (err: string) => `Не удалось сохранить данные: ${err}`,
  notBackupFile: 'Это не файл бэкапа Level Up',

  // Home
  addActivity: 'Добавить занятие',
  dailiesDone: (total: number) => ` / ${total} дейликов выполнено`,
  totalToday: (dur: string) => `Всего сегодня: ${dur}`,
  stop: 'Стоп',
  emptyTitle: 'Начни своё приключение',
  emptyText: 'Добавь первое ежедневное занятие и минимум в день. Например, «Пианино — 20 минут».',
  startTimer: 'Запустить таймер',
  stopTimer: 'Остановить',

  // Timer
  confirmSwitchTimer: (current: string, next: string) =>
    `Сейчас идёт таймер «${current}». Остановить его и запустить «${next}»?`,
  longSession: 'Долгая сессия',
  longSessionText: (dur: string) =>
    `Таймер шёл ${dur}. Если забыл его выключить — поправь, сколько реально занимался.`,
  confirmDiscardSession: 'Удалить эту сессию без сохранения?',
  discardSession: 'Не сохранять',
  keepRunning: 'Таймер пусть идёт',

  // Activity screen
  activityNotFound: 'Занятие не найдено.',
  archivedTag: 'в архиве',
  totalLine: (dur: string) => `всего · ${dur}`,
  startBtn: '▶ Начать',
  stopBtn: '■ Стоп',
  addTimeManually: '+ Добавить время вручную',
  leftToDaily: (dur: string) => `Осталось ${dur} до дейлика`,
  dailyDone: 'Дейлик выполнен ✓',
  statStreak: 'Серия',
  statBestStreak: 'Лучшая серия',
  stat7Days: '7 дней',
  statThisYear: 'В этом году',
  statActiveDays: 'Дней с занятиями',
  activitySection: 'Активность',
  historySection: 'История',
  noSessions: 'Пока нет сессий. Нажми «Начать» — и первый шаг сделан.',
  manualEntry: 'вручную',
  confirmDeleteSession: (dur: string, date: string) => `Удалить сессию ${dur} от ${date}?`,
  showAll: (n: number) => `Показать все (${n})`,
  addTime: 'Добавить время',

  // Goals
  goals: 'Цели',
  newGoal: '+ Новая цель',
  goalPlaceholder: 'Например: выучить «River Flows in You»',
  goalsHint: 'Необязательно. Большую цель можно разбить на шаги-квесты и отмечать их по мере прохождения.',
  completedGoals: (n: number) => `🏆 Выполненные цели (${n})`,
  newStep: 'Новый шаг…',
  deleteStep: 'Удалить шаг',
  completedOn: (date: string) => `Выполнена ${date}`,
  reopenGoal: 'Вернуть в работу',
  markGoalDone: '🏆 Цель выполнена',
  confirmDeleteGoal: (title: string) => `Удалить цель «${title}»?`,

  // Activity form
  newActivity: 'Новое занятие',
  editActivity: 'Изменить занятие',
  name: 'Название',
  namePlaceholder: 'Пианино',
  icon: 'Иконка',
  customEmoji: 'свой',
  color: 'Цвет',
  dailyMinLabel: 'Минимум в день, минут',
  zeroMinHint: '0 — без минимума: просто копишь часы.',
  archive: 'Убрать в архив',
  unarchive: 'Вернуть из архива',
  archiveHint: 'В архиве занятие не показывается на главной, но вся история и часы сохраняются.',
  confirmDeleteActivity: (name: string) => `Удалить «${name}» навсегда вместе со всей историей?`,
  deleteForever: 'Удалить навсегда',

  // Statistics
  season: (year: number) => `Сезон ${year}`,
  inYear: (year: number) => `за ${year} год`,
  withPractice: 'с занятиями',
  yearInSquares: 'Год в квадратиках',
  activitiesIn: (year: number) => `Занятия за ${year}`,
  nothingYet: 'Пока пусто.',
  archivedShort: 'архив',
  allTime: (dur: string) => `За всё время: ${dur}`,

  // Settings
  language: 'Язык',
  backup: 'Бэкап',
  backupHint:
    'Все данные хранятся только на этом телефоне. Время от времени сохраняй бэкап в «Файлы» или iCloud — если удалить иконку приложения, данные пропадут.',
  exportJson: 'Экспорт в JSON',
  importFile: 'Импорт из файла',
  confirmImport: 'Заменить ВСЕ текущие данные данными из файла?',
  importDone: 'Данные восстановлены ✓',
  importError: (msg: string) => `Ошибка импорта: ${msg}`,
  dataSection: 'Данные',
  activitiesCount: 'Занятий',
  goalsCount: 'Целей',
  persistentStorage: 'Защищённое хранилище',
  yes: 'да',
  no: 'нет',
  versionLine: 'Level Up v0.1 · личная версия',

  // Heatmap legend
  less: 'меньше',
  more: 'больше',
};

export type Dict = typeof ru;
