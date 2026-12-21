'use strict';

/* ---------- Constants & Helpers ---------- */
const STORAGE_KEY = 'skladno-app-v2';
const CHANNEL_NAME = 'skladno-proctoring-sync';
const PAGES = ['Сегодня', 'Дневник', 'Уроки', 'Мастерская'];
const PAGE_ICONS = ['sun', 'book', 'lesson', 'craft'];
const DAY_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const DAY_NOM = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const GROUPS = ['Сначала', 'Потом', 'В другой день'];
const ALLOWED_THEMES = ['peach', 'mint', 'sky', 'lilac'];
const TASK_ICONS = [
  { id: 'bag', label: 'Рюкзак' },
  { id: 'book', label: 'Книга' },
  { id: 'pencil', label: 'Творчество' },
  { id: 'leaf', label: 'Отдых' },
  { id: 'star', label: 'Важное' },
  { id: 'page', label: 'Уроки' }
];
const ALLOWED_ICON_IDS = TASK_ICONS.map(x => x.id);

const MASCOTS = {
  fox: { id: 'fox', label: 'Лисёнок', defaultName: 'Рокси', artClass: 'atlas fox', theme: 'peach', pitch: 1.24, rate: 1.03, sound: 'assets/sounds/fox.mp3', soundClipSec: 1.85, soundVol: 0.72, soundBtn: 'Тяф!', preferredVoices: ['katya', 'google русский', 'alyona', 'milena'] },
  cat: { id: 'cat', label: 'Котёнок', defaultName: 'Мяус', artClass: 'cat', theme: 'sky', pitch: 0.98, rate: 0.92, sound: 'assets/sounds/cat.mp3', soundClipSec: 1.6, soundVol: 0.85, soundBtn: 'Мяу!', preferredVoices: ['elena', 'irina', 'milena', 'google русский'] },
  owl: { id: 'owl', label: 'Совёнок', defaultName: 'Ух', artClass: 'owl', theme: 'mint', pitch: 0.78, rate: 0.87, sound: 'assets/sounds/owl.mp3', soundClipSec: 2.3, soundVol: 0.8, soundBtn: 'Ух-ух!', preferredVoices: ['yuri', 'pavel', 'dmitry', 'artem', 'google русский', 'milena'] },
  pig: { id: 'pig', label: 'Свинка', defaultName: 'Хряк', artClass: 'pig', theme: 'lilac', pitch: 1.18, rate: 1.0, sound: 'assets/sounds/pig.mp3', soundClipSec: 0.85, soundVol: 0.9, soundBtn: 'Хрю!', preferredVoices: ['katya', 'google русский', 'milena'] }
};
const CRAFTS = [
  { id: 'boat', name: 'Парусник', desc: 'Для бумажной речки', price: 12, artClass: 'atlas boat', ownedText: 'Плывёт по речке' },
  { id: 'lantern', name: 'Фонарик', desc: 'Уютный свет у домика', price: 10, artClass: 'lantern', ownedText: 'Светит у крыльца' },
  { id: 'balloon', name: 'Воздушный шар', desc: 'Парит над лесом', price: 18, artClass: 'balloon', ownedText: 'Летит над полянкой' }
];
const LESSONS = [
  {
    id: 0,
    title: 'Что важно сегодня?',
    openDefault: true,
    scheduleOffset: 0,
    art: 'mascot',
    frames: [
      'У Сони завтра экскурсия, а в воскресенье день рождения друга. Оба дела важные, но у них разные сроки.',
      'Она открывает дневник и смотрит на даты: рюкзак понадобится уже утром, а открытку можно сделать в субботу.',
      'Какое дело стоит поставить в «Сначала», если сегодня осталось только полчаса?'
    ],
    choices: [
      { label: 'Собрать рюкзак', right: true },
      { label: 'Нарисовать открытку', right: false }
    ],
    rightMsg: 'Верно! Сначала делаем то, что понадобится раньше, а остальное спокойно переносим.',
    wrongMsg: 'Посмотри на сроки в истории: какое дело понадобится уже завтра утром?'
  },
  {
    id: 1,
    title: 'Большое дело по частям',
    openDefault: true,
    scheduleOffset: 0,
    art: 'atlas boat',
    frames: [
      'Нужно смастерить бумажный парусник. Задача кажется большой, и не хочется даже начинать.',
      'Сначала складываем только корпус из синего квадрата — это всего 5 минут! Парус прикрепим позже.',
      'Когда первый маленький шаг готов, продолжать гораздо легче. Какой шаг лучше сделать первым?'
    ],
    choices: [
      { label: 'Сложить корпус (5 мин)', right: true },
      { label: 'Сразу искать наклейки для флага', right: false }
    ],
    rightMsg: 'Точно! Большое дело перестаёт пугать, когда видно один посильный первый шаг.',
    wrongMsg: 'Без чего парусник ещё не сможет стоять на воде? Выбери самый первый шаг.'
  },
  {
    id: 2,
    title: 'Как вовремя отдохнуть',
    openDefault: false,
    scheduleOffset: 3,
    art: 'lantern',
    frames: [
      'После школы голова устала, а впереди ещё чтение и поделка. Хочется бросить всё и уйти играть.',
      'Если сделать короткую паузу на 5 минут — потянуться, попить воды и посмотреть в окно — силы вернутся.',
      'Отдых занимает законное место в плане! Как лучше поступить, когда чувствуешь усталость?'
    ],
    choices: [
      { label: 'Взять паузу и выбрать время возврата', right: true },
      { label: 'Заставлять себя сидеть без отдыха', right: false }
    ],
    rightMsg: 'Отлично! Осознанный перерыв помогает не выгореть и спокойно вернуться к задаче.',
    wrongMsg: 'Когда мозг устал, он хуже запоминает. Что поможет восстановить силы и не бросить план?'
  },
  {
    id: 3,
    title: 'Как изменить план',
    openDefault: false,
    scheduleOffset: 4,
    art: 'balloon',
    frames: [
      'Сегодня получилось склеить только основу поделки, а потом пришли гости. План пришлось менять.',
      'Это нормально! Вместо обиды на себя можно просто перенести раскраску на завтра, когда клей высохнет.',
      'Успех — не сделать всё идеально, а вовремя обновить свой план. Что ты скажешь себе?'
    ],
    choices: [
      { label: 'Основа готова! Докрашу завтра', right: true },
      { label: 'Всё пропало, я ничего не успел', right: false }
    ],
    rightMsg: 'Супер! Перенести задачу осознанно и отметить сделанную часть — это настоящий навык.',
    wrongMsg: 'Часть дела уже сделана! Какая мысль поможет продолжить завтра без тревоги?'
  }
];

/* Onboarding profile options */
const ONB_GRADES = [
  { id: 1, title: '1 класс' },
  { id: 2, title: '2 класс' },
  { id: 3, title: '3 класс' },
  { id: 4, title: '4 класс' }
];
const ONB_BLOCKERS = [
  { id: 'start', emoji: '🚀', title: 'Трудно начать', desc: 'Дам 5-минутный первый шаг' },
  { id: 'big', emoji: '🧩', title: 'Большая задача пугает', desc: 'Помогу разбить на части' },
  { id: 'play', emoji: '🎮', title: 'Хочется поиграть', desc: 'Сначала шаг — потом игра' },
  { id: 'tired', emoji: '😴', title: 'Быстро устаю', desc: 'Напомню про паузу и отдых' }
];
const ONB_TIMES = [
  { id: 'after_school', emoji: '🎒', title: 'Сразу после школы' },
  { id: 'afternoon', emoji: '🍽️', title: 'После обеда' },
  { id: 'evening', emoji: '🌇', title: 'До ужина' }
];
const ONB_INTERESTS = [
  { id: 'draw', emoji: '🎨', title: 'Рисовать', habit: 'Порисовать 15 минут', icon: 'pencil' },
  { id: 'sport', emoji: '⚽', title: 'Спорт', habit: 'Подвигаться после уроков', icon: 'move' },
  { id: 'read', emoji: '📚', title: 'Читать', habit: 'Почитать любимую книгу', icon: 'book' },
  { id: 'build', emoji: '🧩', title: 'Мастерить', habit: 'Собрать или смастерить', icon: 'star' },
  { id: 'music', emoji: '🎵', title: 'Музыка', habit: 'Послушать музыку', icon: 'sun' },
  { id: 'walk', emoji: '🌳', title: 'Гулять', habit: 'Погулять с друзьями', icon: 'leaf' }
];
const TIME_LABELS = { after_school: 'сразу после школы', afternoon: 'после обеда', evening: 'до ужина' };

/* Anti-abuse limits */
const MONTHLY_TARGET = 12;
const MONTHLY_BONUS = 20;
const MAX_ACTIVE_TASKS = 20;
const MAX_STEPS_PER_TASK = 10;
const MAX_HABITS = 8;
const MAX_DAILY_TASK_REWARDS = 5;
const MIN_BREAK_REWARD_SEC = 30;
const MIN_FOCUS_NO_CONFIRM_SEC = 10;
const MIN_PROCTOR_LEN = 10;

const ICON_PATHS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
  book: '<path d="M3 5.5c3-.9 6-.4 9 1.4 3-1.8 6-2.3 9-1.4V19c-3-.9-6-.4-9 1.4-3-1.8-6-2.3-9-1.4zM12 7v13"/>',
  lesson: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  craft: '<path d="m3 10 9-7 9 7M5 9v11h14V9M9 20v-6h6v6"/>',
  page: '<path d="M5 3h10l4 4v14H5zM14 3v5h5"/><path d="M8 13h7m-7 4h5"/>',
  time: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  arrow: '<path d="M4 12h15m-5-5 5 5-5 5"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  check: '<path d="m4.5 12 5 5L20 6.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  bag: '<path d="M6 9a6 6 0 0 1 12 0l1 9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM9 14h6v3H9zM10 4V3h4v1"/>',
  pencil: '<path d="m4 20 1-6L16 3l5 5-11 11zM14 5l5 5M5 14l5 5"/>',
  move: '<circle cx="13" cy="4" r="1.7"/><path d="m5 7 6 2 4-1 4-4M11 9l-1 5-5 6m5-6 4 1 3 6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  play: '<path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  teach: '<rect x="8" y="3" width="13" height="12" rx="1"/><circle cx="5" cy="11" r="2"/><path d="M2 21v-3a3 3 0 0 1 6 0v3m1-8 4-3"/>',
  bell: '<path d="M4 17h16l-2-4v-2a6 6 0 0 0-12 0v2zM10 20h4"/>',
  leaf: '<path d="M3 19C2 8 8 4 21 3c0 12-6 17-15 15m-3 3L15 9"/>',
  star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9z"/>',
  flame: '<path d="M12 3c.5 3.5-2 5-2 8a4 4 0 0 0 8 0c0-3.5-2-5.5-2-8-1.5 1.5-2.5 2-4 0z"/><path d="M12 14a2 2 0 0 1 2 2c0 1.4-1 2.5-2 2.5s-2-1.1-2-2.5a2 2 0 0 1 2-2z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8"/>',
  speaker: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  split: '<path d="M4 12h6m0 0 4-5h6m-10 5 4 5h6"/>',
  coffee: '<path d="M4 8h12v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM16 9h2a2.5 2.5 0 0 1 0 5h-2M6 4v2m4-2v2m4-2v2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.2.6.7 1 1.5 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'
};

function uid(prefix = 'id') {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
function clampInt(val, min, max, fallback) {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}
function hasMeaningfulText(str, minLen = 3, minLetters = 2) {
  const clean = String(str || '').trim().replace(/\s+/g, ' ');
  if (clean.length < minLen) return false;
  const letters = clean.match(/[а-яёa-z]/gi) || [];
  return letters.length >= minLetters;
}
function icon(k, cl = '') {
  return `<svg class="icon ${cl}" viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[k] || ICON_PATHS.page}</svg>`;
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[x]));
}
function attr(k, v) { return ` data-${k}="${esc(v)}"`; }
function btn(act, body, cl = '', attrs = '') {
  return `<button type="button" class="${cl}" data-act="${act}"${attrs}>${body}</button>`;
}

/* ---------- Date utilities (real current week) ---------- */
function getWeekStart(d = new Date()) {
  const c = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const jsDay = c.getDay();
  c.setDate(c.getDate() + (jsDay === 0 ? -6 : 1 - jsDay));
  return c;
}
const WEEK_START = getWeekStart();
const TODAY_IDX = (() => {
  const d = new Date().getDay();
  return d === 0 ? 6 : d - 1;
})();
function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function dateForIdx(idx) {
  const d = new Date(WEEK_START);
  d.setDate(WEEK_START.getDate() + idx);
  return d;
}
function dayLabel(idx) {
  const i = clampInt(idx, 0, 6, TODAY_IDX);
  const d = dateForIdx(i);
  return `${DAY_SHORT[i]}, ${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;
}
function dayFullLabel(idx) {
  const i = clampInt(idx, 0, 6, TODAY_IDX);
  const d = dateForIdx(i);
  return `${DAY_NOM[i]}, ${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;
}
function weekRangeLabel() {
  const s = dateForIdx(0), e = dateForIdx(6);
  if (s.getMonth() === e.getMonth()) return `${s.getDate()}–${e.getDate()} ${MONTHS_GEN[s.getMonth()]}`;
  return `${s.getDate()} ${MONTHS_GEN[s.getMonth()]} – ${e.getDate()} ${MONTHS_GEN[e.getMonth()]}`;
}

/* ---------- Seed state ---------- */
function makeSeed() {
  const prevMarks = [];
  for (let i = 0; i < TODAY_IDX; i++) prevMarks.push(i);
  const tomorrow = Math.min(6, TODAY_IDX + 1);
  const saturday = Math.max(TODAY_IDX, 5);
  return {
    mascot: { type: 'fox', name: 'Рокси', theme: 'peach', autoSpeak: false, voiceName: '' },
    profile: {
      onboardingDone: false,
      childName: '',
      grade: 2,
      blockers: ['start'],
      bestTime: 'afternoon',
      interests: ['draw']
    },
    tasks: [
      {
        id: 'craft-base',
        name: 'Склеить основу поделки',
        hint: 'Завтра принести в школу',
        reason: 'Клей должен успеть высохнуть за ночь',
        minutes: 15,
        group: 0,
        day: TODAY_IDX,
        icon: 'pencil',
        done: false,
        steps: [
          { id: 's1', text: 'Вырезать детали из картона', done: false },
          { id: 's2', text: 'Склеить основу поделки', done: false },
          { id: 's3', text: 'Поставить на просушку', done: false }
        ]
      },
      {
        id: 'bag',
        name: 'Собрать рюкзак',
        hint: 'К утру, чтобы не спешить',
        reason: 'Утром можно спокойно позавтракать',
        minutes: 10,
        group: 0,
        day: TODAY_IDX,
        icon: 'bag',
        done: false,
        steps: [
          { id: 's4', text: 'Сложить тетради и учебники', done: false },
          { id: 's5', text: 'Проверить пенал', done: false }
        ]
      },
      {
        id: 'reading',
        name: 'Почитать главу про китов',
        hint: 'После прогулки',
        reason: 'Интересно для рассказа классу',
        minutes: 15,
        group: 1,
        day: TODAY_IDX,
        icon: 'book',
        done: false,
        steps: []
      },
      {
        id: 'paint',
        name: 'Раскрасить поделку',
        hint: 'Когда высохнет клей',
        reason: '',
        minutes: 20,
        group: 2,
        day: tomorrow,
        icon: 'star',
        done: false,
        steps: []
      },
      {
        id: 'card',
        name: 'Сделать открытку другу',
        hint: 'К дню рождения',
        reason: '',
        minutes: 20,
        group: 2,
        day: saturday,
        icon: 'leaf',
        done: false,
        steps: []
      }
    ],
    habits: [
      { id: 'move', name: 'Сделать разминку', icon: 'move', color: 'green', marks: [...new Set([...prevMarks, TODAY_IDX])] },
      { id: 'rest', name: 'Отдохнуть после школы', icon: 'sun', color: 'blue', marks: [...prevMarks] },
      { id: 'evening', name: 'Сложить портфель с вечера', icon: 'bag', color: 'purple', marks: prevMarks.slice() }
    ],
    gems: 8,
    claimed: false,
    ownedCrafts: [],
    completedLessons: [0],
    completedTaskIds: [],
    demoUnlockedLessons: [],
    reminders: [],
    pausedSession: null,
    skillBase: 9,
    /* Anti-abuse ledger: prevents farming gems by toggling, deleting, re-splitting, etc. */
    rewardedKeys: [
      'lesson:0',
      'split:craft-base',
      'split:bag',
      `habit:move:${todayKey()}`
    ],
    dailyTaskRewards: {},
    classAssignments: [],
    skillLog: [
      { id: 'l1', text: 'Прошёл урок «Что важно сегодня?»', delta: '+4', time: 'Вчера' },
      { id: 'l2', text: 'Разбил поделку на 3 шага', delta: '+2', time: 'Сегодня' },
      { id: 'l3', text: 'Сделал разминку', delta: '+1', time: 'Сегодня' }
    ],
    proctor: {
      status: 'idle', // idle | help | answered | approved
      question: 'Посмотри на историю про поделку. Клей сохнет всю ночь, а завтра нужно принести поделку в школу. Что стоит сделать до ужина и почему?',
      studentAnswer: '',
      answerTime: '',
      helpRequested: false,
      teacherReply: '',
      approved: false
    }
  };
}

function sanitizeState(raw) {
  const seed = makeSeed();
  if (!raw || typeof raw !== 'object') return seed;
  const s = { ...seed, ...raw };

  const mType = raw.mascot && MASCOTS[raw.mascot.type] ? raw.mascot.type : 'fox';
  const mTheme = raw.mascot && ALLOWED_THEMES.includes(raw.mascot.theme) ? raw.mascot.theme : MASCOTS[mType].theme;
  const mName = raw.mascot && hasMeaningfulText(raw.mascot.name, 2, 1) ? String(raw.mascot.name).trim().slice(0, 18) : MASCOTS[mType].defaultName;
  s.mascot = {
    type: mType,
    name: mName,
    theme: mTheme,
    autoSpeak: Boolean(raw.mascot && raw.mascot.autoSpeak),
    voiceName: (raw.mascot && typeof raw.mascot.voiceName === 'string') ? raw.mascot.voiceName.slice(0, 80) : ''
  };

  const rp = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
  s.profile = {
    onboardingDone: Boolean(rp.onboardingDone),
    childName: typeof rp.childName === 'string' ? rp.childName.trim().slice(0, 24) : '',
    grade: clampInt(rp.grade, 1, 4, 2),
    blockers: Array.isArray(rp.blockers) ? [...new Set(rp.blockers.filter(x => ONB_BLOCKERS.some(b => b.id === x)))] : ['start'],
    bestTime: ONB_TIMES.some(t => t.id === rp.bestTime) ? rp.bestTime : 'afternoon',
    interests: Array.isArray(rp.interests) ? [...new Set(rp.interests.filter(x => ONB_INTERESTS.some(i => i.id === x)))] : ['draw']
  };

  s.tasks = Array.isArray(raw.tasks) ? raw.tasks.filter(t => t && typeof t.id === 'string' && typeof t.name === 'string').map(t => ({
    id: t.id,
    name: String(t.name).slice(0, 60),
    hint: String(t.hint || '').slice(0, 90),
    reason: String(t.reason || '').slice(0, 90),
    minutes: clampInt(t.minutes, 1, 180, 10),
    group: clampInt(t.group, 0, 2, 0),
    day: clampInt(t.day, 0, 6, TODAY_IDX),
    icon: ALLOWED_ICON_IDS.includes(t.icon) ? t.icon : 'page',
    done: Boolean(t.done),
    steps: Array.isArray(t.steps) ? t.steps.filter(st => st && typeof st.text === 'string').slice(0, MAX_STEPS_PER_TASK).map(st => ({
      id: String(st.id || uid('st')),
      text: String(st.text).slice(0, 80),
      done: Boolean(st.done)
    })) : []
  })) : seed.tasks;

  s.habits = Array.isArray(raw.habits) && raw.habits.length ? raw.habits.filter(h => h && typeof h.id === 'string' && typeof h.name === 'string').slice(0, MAX_HABITS).map(h => ({
    id: h.id,
    name: String(h.name).slice(0, 45),
    icon: ICON_PATHS[h.icon] ? h.icon : 'leaf',
    color: ['green', 'blue', 'purple', 'peach'].includes(h.color) ? h.color : 'green',
    marks: Array.isArray(h.marks) ? [...new Set(h.marks.filter(d => Number.isInteger(d) && d >= 0 && d <= TODAY_IDX))] : []
  })) : seed.habits;

  s.gems = clampInt(raw.gems, 0, 999, seed.gems);
  s.claimed = Boolean(raw.claimed);
  s.ownedCrafts = Array.isArray(raw.ownedCrafts) ? [...new Set(raw.ownedCrafts.filter(cid => CRAFTS.some(c => c.id === cid)))] : [];
  s.completedLessons = Array.isArray(raw.completedLessons) ? [...new Set(raw.completedLessons.filter(n => Number.isInteger(n) && n >= 0 && n < LESSONS.length))] : [0];
  s.completedTaskIds = Array.isArray(raw.completedTaskIds) ? [...new Set(raw.completedTaskIds.filter(x => typeof x === 'string'))] : [];
  s.demoUnlockedLessons = Array.isArray(raw.demoUnlockedLessons) ? [...new Set(raw.demoUnlockedLessons.filter(n => Number.isInteger(n) && n >= 0 && n < LESSONS.length))] : [];
  s.reminders = Array.isArray(raw.reminders) ? [...new Set(raw.reminders.filter(n => Number.isInteger(n) && n >= 0 && n < LESSONS.length))] : [];
  s.rewardedKeys = Array.isArray(raw.rewardedKeys) ? [...new Set(raw.rewardedKeys.filter(x => typeof x === 'string'))].slice(-300) : seed.rewardedKeys;
  s.dailyTaskRewards = (raw.dailyTaskRewards && typeof raw.dailyTaskRewards === 'object') ? raw.dailyTaskRewards : {};
  s.classAssignments = Array.isArray(raw.classAssignments) ? raw.classAssignments.filter(a => a && typeof a.title === 'string').slice(0, 20) : [];
  s.skillLog = Array.isArray(raw.skillLog) ? raw.skillLog.filter(l => l && typeof l.text === 'string').slice(0, 30) : seed.skillLog;
  s.skillBase = clampInt(raw.skillBase, 0, MONTHLY_TARGET, seed.skillBase);

  if (raw.pausedSession && typeof raw.pausedSession.taskId === 'string') {
    const safeTotal = clampInt(raw.pausedSession.totalSec, 60, 3600, 600);
    s.pausedSession = {
      taskId: raw.pausedSession.taskId,
      totalSec: safeTotal,
      leftSec: clampInt(raw.pausedSession.leftSec, 0, safeTotal, Math.min(300, safeTotal)),
      pausedAtMs: Number.isFinite(raw.pausedSession.pausedAtMs) ? raw.pausedSession.pausedAtMs : Date.now()
    };
  } else {
    s.pausedSession = null;
  }

  s.proctor = {
    ...seed.proctor,
    ...(raw.proctor && typeof raw.proctor === 'object' ? raw.proctor : {})
  };
  s.proctor.approved = Boolean(s.proctor.approved);
  s.proctor.helpRequested = Boolean(s.proctor.helpRequested);
  return s;
}

let state = loadState();
let activePage = 0;
let mode = state.profile && state.profile.onboardingDone ? 'overview' : 'onboarding'; // onboarding | overview | single | teacher
let onboardingStep = 1;
let onboardingError = '';
let selectedDay = TODAY_IDX;
let toastTimer = null;
let modalView = null;
let broadcast = null;
try {
  broadcast = new BroadcastChannel(CHANNEL_NAME);
  broadcast.onmessage = ev => {
    if (ev.data && ev.data.type === 'sync') {
      state = loadState();
      renderAll();
    }
  };
} catch (_) {}

/* Focus Timer runtime state */
let timerState = {
  taskId: null,
  isBreak: false,
  running: false,
  totalSec: 600,
  leftSec: 600,
  elapsedFocusSec: 0,
  breakStartedAtMs: 0,
  intervalId: null
};

const onbScreen = document.querySelector('#onboarding-screen');
const board = document.querySelector('#board');
const teacherBoard = document.querySelector('#teacher-board');
const dlg = document.querySelector('#sheet');
const contents = document.querySelector('#contents');

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return sanitizeState(JSON.parse(raw));
  } catch (_) {}
  return makeSeed();
}
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (broadcast) broadcast.postMessage({ type: 'sync' });
  } catch (_) {}
}
function applyTheme() {
  document.body.dataset.theme = state.mascot.theme || 'peach';
  const ic = document.querySelector('#desk-mascot-icon');
  const nm = document.querySelector('#desk-mascot-name');
  if (ic) ic.innerHTML = mascotArt('');
  if (nm) nm.textContent = state.mascot.name;
  const onbBtn = document.querySelector('button[data-act="openOnboarding"]');
  if (onbBtn) onbBtn.hidden = Boolean(state.profile && state.profile.onboardingDone);
}
function mascotMeta() { return MASCOTS[state.mascot.type] || MASCOTS.fox; }
function mascotGenitive(rawName = state.mascot.name) {
  const n = String(rawName || 'Рокси').trim();
  const lower = n.toLowerCase();
  if (lower === 'рокси') return 'Рокси';
  if (lower === 'мяус') return 'Мяуса';
  if (lower === 'хряк') return 'Хряка';
  if (lower === 'пушок') return 'Пушка';
  if (lower === 'рыжик') return 'Рыжика';
  if (lower === 'ух') return 'Уха';
  if (lower === 'хрюша') return 'Хрюши';
  if (lower === 'свинка') return 'Свинки';
  if (/ок$/i.test(n) && n.length > 3) return n.slice(0, -2) + 'ка';
  if (/а$/i.test(n)) return n.slice(0, -1) + 'и';
  if (/я$/i.test(n)) return n.slice(0, -1) + 'и';
  if (/[йь]$/i.test(n)) return n.slice(0, -1) + 'я';
  if (/[бвгджзклмнпрстфхцчшщ]$/i.test(n)) return n + 'а';
  return n;
}
function mascotArt(cl = '') {
  return `<span aria-hidden="true" class="art ${mascotMeta().artClass} ${cl}"></span>`;
}
function itemArt(artKey, cl = '') {
  if (artKey === 'mascot') return mascotArt(cl);
  return `<span aria-hidden="true" class="art ${artKey} ${cl}"></span>`;
}

/* ---------- Skill rewards (with deduplication & anti-abuse) ---------- */
function awardOnce(key, amount, reason) {
  if (key && state.rewardedKeys.includes(key)) return false;
  if (key) {
    state.rewardedKeys.push(key);
    if (state.rewardedKeys.length > 300) state.rewardedKeys.shift();
  }
  const safeAmt = clampInt(amount, 1, 50, 1);
  state.gems = clampInt(state.gems + safeAmt, 0, 999, 0);
  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  state.skillLog.unshift({ id: uid('g'), text: reason, delta: `+${safeAmt}`, time: timeStr });
  if (state.skillLog.length > 30) state.skillLog.length = 30;
  return true;
}
function monthlyProgress() {
  const uniqueTasks = new Set([...state.completedTaskIds, ...state.tasks.filter(t => t.done).map(t => t.id)]).size;
  const extraLessons = Math.max(0, state.completedLessons.length - 1);
  return Math.min(MONTHLY_TARGET, state.skillBase + uniqueTasks + extraLessons);
}
function habitStreak(habit) {
  let s = 0;
  for (let i = TODAY_IDX; i >= 0; i--) {
    if (habit.marks.includes(i)) s++;
    else if (i < TODAY_IDX) break;
  }
  return s;
}
function overallStreak() {
  let best = 0;
  state.habits.forEach(h => { best = Math.max(best, habitStreak(h)); });
  return Math.max(best, state.completedTaskIds.length > 0 || state.tasks.some(t => t.done) ? 1 : 0);
}
function nextQueuedTask() {
  return state.tasks
    .filter(t => t.day === TODAY_IDX && !t.done)
    .sort((a, b) => a.group - b.group)[0] || null;
}
function dailyRewardsUsed() {
  return clampInt(state.dailyTaskRewards[todayKey()] || 0, 0, 99, 0);
}

/* ---------- UI Helpers ---------- */
function toast(msg) {
  const el = document.querySelector('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2900);
}
function celebrate() {
  const root = document.querySelector('#confetti');
  if (!root) return;
  const colors = ['#ffad79', '#a8dcc4', '#f8d269', '#a48bd1', '#87c1db', '#ef8c7c'];
  for (let i = 0; i < 24; i++) {
    const p = document.createElement('span');
    p.className = 'conf-piece';
    p.style.left = (Math.random() * 100) + 'vw';
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = (Math.random() * 0.25) + 's';
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    root.appendChild(p);
    setTimeout(() => p.remove(), 1700);
  }
}

/* ---------- Speech Synthesis (TTS), Real Animal Audio & Voice Recognition ---------- */
let audioCtx = null;
let currentAnimalAudio = null;
let animalFadeTimer = null;

function stopAnimalSound() {
  clearTimeout(animalFadeTimer);
  if (currentAnimalAudio) {
    try { currentAnimalAudio.pause(); currentAnimalAudio.currentTime = 0; } catch (_) {}
    currentAnimalAudio = null;
  }
}

function playSynthChime(type = state.mascot.type) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const tone = (freqStart, freqEnd, delay, dur, wave, vol) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freqStart, now + delay);
      if (freqEnd !== freqStart) osc.frequency.exponentialRampToValueAtTime(freqEnd, now + delay + dur);
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(vol, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.03);
    };
    if (type === 'fox') {
      tone(659, 784, 0, 0.11, 'triangle', 0.09);
      tone(880, 1046, 0.09, 0.14, 'sine', 0.08);
    } else if (type === 'cat') {
      tone(587, 659, 0, 0.13, 'sine', 0.08);
      tone(659, 440, 0.11, 0.2, 'sine', 0.07);
    } else if (type === 'pig') {
      tone(210, 270, 0, 0.14, 'sawtooth', 0.05);
      tone(230, 175, 0.16, 0.18, 'triangle', 0.07);
    } else {
      tone(370, 330, 0, 0.15, 'triangle', 0.09);
      tone(330, 277, 0.17, 0.22, 'triangle', 0.08);
    }
  } catch (_) {}
}

function playMascotChime(type = state.mascot.type) {
  stopAnimalSound();
  const meta = MASCOTS[type] || MASCOTS.fox;
  if (!meta.sound) { playSynthChime(type); return 200; }
  try {
    const a = new Audio(meta.sound);
    currentAnimalAudio = a;
    a.volume = meta.soundVol || 0.8;
    const clipMs = Math.round((meta.soundClipSec || 1.8) * 1000);
    const p = a.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => playSynthChime(type));
    }
    animalFadeTimer = setTimeout(() => {
      if (currentAnimalAudio === a) {
        try {
          a.volume = Math.max(0.05, a.volume * 0.4);
          setTimeout(() => { if (currentAnimalAudio === a) stopAnimalSound(); }, 180);
        } catch (_) { stopAnimalSound(); }
      }
    }, Math.max(400, clipMs - 180));
    return Math.min(clipMs, 1750);
  } catch (_) {
    playSynthChime(type);
    return 200;
  }
}

let cachedVoices = [];
function refreshVoices() {
  if ('speechSynthesis' in window) {
    try { cachedVoices = window.speechSynthesis.getVoices() || []; } catch (_) {}
  }
}
if ('speechSynthesis' in window) {
  refreshVoices();
  try { window.speechSynthesis.onvoiceschanged = refreshVoices; } catch (_) {}
}
function getRussianVoices() {
  if (!cachedVoices.length) refreshVoices();
  return cachedVoices.filter(v => /^ru\b/i.test(v.lang || ''));
}
function pickRussianVoice(meta = mascotMeta()) {
  const ru = getRussianVoices();
  if (!ru.length) return null;
  if (state.mascot.voiceName) {
    const manual = ru.find(v => v.name === state.mascot.voiceName);
    if (manual) return manual;
  }
  const prefs = meta.preferredVoices || ['google русский', 'milena', 'katya', 'yuri'];
  for (const name of prefs) {
    const found = ru.find(v => (v.name || '').toLowerCase().includes(name));
    if (found) return found;
  }
  return ru[0];
}
let currentVoiceAudio = null;
function stopVoice() {
  if (currentVoiceAudio) {
    try { currentVoiceAudio.pause(); currentVoiceAudio.currentTime = 0; } catch (_) {}
    currentVoiceAudio = null;
  }
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }
}

function cleanTextForSpeech(raw) {
  return String(raw || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ') // strip emojis
    .replace(/[«»„“”"']/g, ' ')
    .replace(/[\/\\|·•→←↑↓✓]/g, ' ')
    .replace(/\.\.\.|…/g, ' ')
    .replace(/[—–]/g, ' ')
    .replace(/[:;()\[\]{}<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function speakText(text, clipKey = '') {
  stopAnimalSound();
  stopVoice();
  const meta = mascotMeta();
  if (clipKey) {
    try {
      const a = new Audio(`assets/voice/${clipKey}.mp3`);
      currentVoiceAudio = a;
      a.volume = 1.0;
      const p = a.play();
      toast(`${meta.label} ${state.mascot.name} говорит…`);
      if (p && typeof p.catch === 'function') {
        p.catch(() => fallbackSpeech(text, meta));
      }
      a.onerror = () => fallbackSpeech(text, meta);
      return;
    } catch (_) {
      fallbackSpeech(text, meta);
      return;
    }
  }
  fallbackSpeech(text, meta);
}

function fallbackSpeech(text, meta = mascotMeta()) {
  const clean = cleanTextForSpeech(text);
  if (!clean) return;
  if (!('speechSynthesis' in window)) {
    toast('Озвучка сейчас недоступна');
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = 'ru-RU';
    const voice = pickRussianVoice(meta);
    if (voice) u.voice = voice;
    u.rate = meta.rate || 0.96;
    u.pitch = meta.pitch || 1.0;
    u.onerror = () => toast('Не удалось озвучить — проверь звук устройства');
    window.speechSynthesis.speak(u);
    toast(`${meta.label} ${state.mascot.name} читает…`);
  } catch (_) {
    toast('Не удалось включить озвучку');
  }
}

let activeRec = null;
function startVoiceInput(targetInputId, triggerBtn) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    toast('Голосовой ввод недоступен на этом устройстве');
    return;
  }
  if (activeRec) {
    try { activeRec.stop(); } catch (_) {}
    activeRec = null;
    if (triggerBtn) triggerBtn.classList.remove('recording');
    return;
  }
  const rec = new SR();
  rec.lang = 'ru-RU';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  activeRec = rec;
  if (triggerBtn) triggerBtn.classList.add('recording');
  toast('Говори… я слушаю');

  rec.onresult = ev => {
    const text = ev.results[0][0].transcript;
    const inp = document.getElementById(targetInputId);
    if (inp) {
      inp.value = inp.value ? `${inp.value} ${text}` : text;
      inp.focus();
    }
  };
  rec.onerror = ev => {
    const msg = ev && ev.error === 'not-allowed'
      ? 'Разреши доступ к микрофону в браузере'
      : 'Не расслышал — попробуй ещё раз или напиши';
    toast(msg);
  };
  rec.onend = () => {
    activeRec = null;
    if (triggerBtn) triggerBtn.classList.remove('recording');
  };
  try { rec.start(); } catch (_) {
    activeRec = null;
    if (triggerBtn) triggerBtn.classList.remove('recording');
  }
}

/* ---------- Screen Components ---------- */
function commonTop(i) {
  const streak = overallStreak();
  return `<div class="top">
    <span class="mini">${icon('page')}Складно</span>
    <div class="top-right">
      ${i === 0 ? '' : btn('buddy', mascotArt(''), 'buddy', ` aria-label="Спросить ${esc(mascotGenitive())}"`)}
      ${streak > 0 ? `<span class="streak-pill" title="Серия дней">${icon('flame')}${streak}</span>` : ''}
      ${btn('goal', itemArt('atlas gem') + state.gems, 'wallet', ` aria-label="Кристаллы: ${state.gems}. Открыть копилку"`)}
    </div>
  </div>`;
}
function navBar(i) {
  return `<nav class="nav" aria-label="Разделы приложения">
    ${PAGES.map((p, j) => btn('nav', `<span class="iconwell">${icon(PAGE_ICONS[j])}</span>${p}`, `nav${j}`, attr('page', j) + (i === j ? ' aria-current="page"' : ''))).join('')}
  </nav>`;
}
function section(title, right = '') {
  return `<div class="sectionhead"><h2>${title}</h2>${right}</div>`;
}
function intro(i, sub) {
  return `<div class="intro"><h1>${PAGES[i]}</h1><p>${esc(sub)}</p></div>`;
}

function todayPage() {
  const t = nextQueuedTask();
  const paused = state.pausedSession && state.tasks.find(x => x.id === state.pausedSession.taskId && !x.done);
  const pausedBanner = paused ? (() => {
    const breakEarnedAlready = state.rewardedKeys.includes(`break:${paused.id}`);
    const pausedHint = breakEarnedAlready
      ? `Осталось ${formatClock(state.pausedSession.leftSec)} · нажми, чтобы вернуться`
      : `Осталось ${formatClock(state.pausedSession.leftSec)} · пауза 30+ сек даст +2 💎`;
    return btn(
      'resume',
      `<span>Пауза: ${esc(paused.name)}<small>${pausedHint}</small></span>${icon('play')}`,
      'resume-banner'
    );
  })() : '';

  let nextHtml;
  if (t) {
    const doneSteps = t.steps.filter(s => s.done).length;
    const stepLine = t.steps.length
      ? `<span class="step-badge">${icon('split')}${doneSteps} из ${t.steps.length} шагов</span>`
      : '';
    const bar = t.steps.length
      ? `<div class="task-mini-progress"><i style="width:${Math.round(doneSteps / t.steps.length * 100)}%"></i></div>`
      : '';
    nextHtml = `<div class="task">
      <h3>${esc(t.name)}</h3>
      <span class="small">${esc(t.hint || t.reason || 'Посильный первый шаг')}</span>
      <div class="meta-row">
        <span class="time">${icon('time')}${t.minutes} мин</span>
        ${stepLine}
      </div>
      ${bar}
      ${btn('start', `Начать дело ${icon('arrow')}`, 'primary', attr('id', t.id))}
      <div class="task-secondary-row">
        ${btn('quickSplit', `${icon('split')}На шаги`, '', attr('id', t.id))}
        ${btn('edit', `${icon('pencil')}План`, '', attr('id', t.id))}
      </div>
    </div>`;
  } else {
    nextHtml = `<div class="task">
      <h3>На сегодня всё! 🎉</h3>
      <p class="small">Отличная работа. Можно спокойно поиграть, отдохнуть или заглянуть в мастерскую.</p>
      ${btn('nav', `В мастерскую ${icon('arrow')}`, 'primary', attr('page', 3))}
    </div>`;
  }

  const habitsHtml = state.habits.slice(0, 4).map(h => {
    const on = h.marks.includes(TODAY_IDX);
    const st = habitStreak(h);
    return btn(
      'habit',
      `<span class="hbadge ${h.color}">${icon(h.icon)}</span>
       <span class="habit-name">${esc(h.name)}</span>
       ${st > 1 ? `<span class="habit-streak">${st} дн</span>` : ''}
       <span class="ck ${on ? 'on' : ''}">${on ? icon('check') : ''}</span>`,
      'habitline',
      attr('id', h.id) + attr('day', TODAY_IDX) + ` aria-pressed="${on}"`
    );
  }).join('');

  const greetText = t
    ? `Привет! Я ${state.mascot.name}. С чего начнём? Может, с «${t.name}»?`
    : `Привет! Я ${state.mascot.name}. На сегодня всё готово — можно отдохнуть!`;

  const childHi = state.profile.childName ? `Привет, ${esc(state.profile.childName)}!` : 'С чего<br>начнём?';
  const profileSub = state.profile.childName
    ? `${state.profile.grade} класс · ${TIME_LABELS[state.profile.bestTime] || 'после обеда'}`
    : dayFullLabel(TODAY_IDX);
  const blockerTipMap = {
    start: 'Начнём всего с 5 минут',
    big: 'Большое дело — по шагам',
    play: 'Сначала 1 шаг — потом игра',
    tired: 'Обязательно оставим паузу'
  };
  const firstBlocker = state.profile.blockers && state.profile.blockers[0];
  const signedLine = firstBlocker && state.profile.childName
    ? `${esc(mascotMeta().label)} ${esc(state.mascot.name)} · ${blockerTipMap[firstBlocker] || ''}`
    : `Твой ${esc(mascotMeta().label.toLowerCase())} ${esc(state.mascot.name)}`;

  return `${intro(0, profileSub)}
    <div class="scene greeting taped">
      <span class="signed">${signedLine}</span>
      <h2>${childHi}</h2>
      <div class="greeting-actions">
        ${btn('buddy', `Спросить ${icon('arrow')}`, 'ask-pill')}
        ${btn('speak', icon('speaker'), 'mascot-mini-btn icon-only', attr('text', greetText) + attr('clip', `greet_${state.mascot.type}`) + ' title="Послушать приветствие" aria-label="Озвучить приветствие"')}
        ${btn('mascotPicker', `${icon('settings')}Маскот`, 'mascot-mini-btn')}
      </div>
      ${mascotArt('')}
    </div>
    ${pausedBanner}
    ${section('Мой следующий шаг')}
    ${nextHtml}
    ${section('Мои привычки', btn('tracker', `За неделю ${icon('next', 'endicon')}`))}
    <div class="habitbox">${habitsHtml}</div>`;
}

function diaryPage() {
  const weekStrip = `<div class="week" aria-label="Дни недели">
    ${DAY_SHORT.map((d, i) => {
      const cnt = state.tasks.filter(t => !t.done && t.day === i).length;
      const dots = Array.from({ length: Math.min(3, cnt) }).map(() => '<i></i>').join('');
      return btn(
        'day',
        `<span>${d}</span><b>${dateForIdx(i).getDate()}</b><span class="day-dots">${dots}</span>`,
        `day ${selectedDay === i ? 'sel' : ''} ${i === TODAY_IDX ? 'is-today' : ''}`,
        attr('day', i) + ` aria-pressed="${selectedDay === i}" aria-label="${dayLabel(i)}"`
      );
    }).join('')}
  </div>`;

  const reminders = state.reminders
    .filter(n => LESSONS[n] && selectedDay === Math.min(6, LESSONS[n].scheduleOffset))
    .map(n => btn('lesson', `${icon('bell')}16:00 · ${esc(LESSONS[n].title)}`, 'reminder', attr('num', n)))
    .join('');

  const groupsHtml = GROUPS.map((label, g) => {
    const items = state.tasks.filter(t => t.group === g && (t.day === selectedDay || (g === 2 && t.day > selectedDay)));
    const listHtml = items.length ? items.map(t => {
      const doneSteps = t.steps.filter(s => s.done).length;
      const subParts = [];
      if (t.done) subParts.push('Готово');
      else {
        if (g === 2 && t.day !== selectedDay) subParts.push(dayLabel(t.day));
        subParts.push(`${t.minutes} мин`);
        if (t.steps.length) subParts.push(`${doneSteps}/${t.steps.length} ш.`);
      }
      const moveBtns = t.done ? '' : `<div class="note-move">
        ${g > 0 ? btn('moveTask', '↑', '', attr('id', t.id) + attr('dir', -1) + ' title="Повысить приоритет"') : ''}
        ${g < 2 ? btn('moveTask', '↓', '', attr('id', t.id) + attr('dir', 1) + ' title="Ниже приоритет"') : ''}
      </div>`;
      return `<div class="daynote-wrap">
        ${btn('edit',
          `<span class="noteicon">${icon(t.done ? 'check' : t.icon)}</span>
           <span class="note-body"><strong>${esc(t.name)}</strong><small>${esc(subParts.join(' · '))}</small></span>
           ${icon('next', 'endicon')}`,
          `daynote n${g} ${t.done ? 'is-done' : ''}`,
          attr('id', t.id)
        )}
        ${moveBtns}
      </div>`;
    }).join('') : '<p class="empty">Пока пусто</p>';
    return `<section class="group"><h2><i class="dot d${g}"></i>${label}</h2>${listHtml}</section>`;
  }).join('');

  return `${intro(1, `Моя неделя · ${weekRangeLabel()}`)}
    ${weekStrip}
    ${reminders}
    ${groupsHtml}
    ${btn('addTask', `${icon('plus')}Добавить дело`, 'add')}
    ${section(`Подсказка ${esc(mascotGenitive())}`)}
    ${btn('ask', `${mascotArt('')}<span class="tip-text"><strong>Что понадобится раньше?</strong><small>Сравню твои дела по срокам</small></span>${icon('next', 'endicon')}`, 'foxtip', attr('q', 'first'))}`;
}

function isLessonOpen(l) {
  return Boolean(l && (l.openDefault || state.demoUnlockedLessons.includes(l.id) || TODAY_IDX >= l.scheduleOffset));
}
function lessonsPage() {
  const nextLesson = LESSONS.find(l => !state.completedLessons.includes(l.id)) || LESSONS[0];
  const hero = `<div class="scene lessonhero">
    <span class="kicker">${icon('lesson')} Урок ${nextLesson.id + 1} из ${LESSONS.length}</span>
    <h2>${esc(nextLesson.title)}</h2>
    ${btn('lesson', `${icon('play')}${state.completedLessons.includes(nextLesson.id) ? 'Повторить' : 'Смотреть'}`, 'play', attr('num', nextLesson.id))}
    ${itemArt(nextLesson.art)}
  </div>`;

  const rows = LESSONS.map(l => {
    const done = state.completedLessons.includes(l.id);
    const open = isLessonOpen(l);
    const schedDay = dayLabel(Math.min(6, l.scheduleOffset));
    const sub = done ? 'Пройден · +4 💎' : open ? 'Можно начать' : `${schedDay}, 16:00`;
    return btn(
      'lesson',
      `<span class="hbadge ${done ? 'green' : open ? 'blue' : 'neutral'}">${icon(done ? 'check' : open ? 'play' : 'lock')}</span>
       <span><strong>${esc(l.title)}</strong><small>${esc(sub)}</small></span>
       ${icon('next', 'endicon')}`,
      `lessonrow ${done ? 'done-row' : l.id === nextLesson.id ? 'current' : ''}`,
      attr('num', l.id)
    );
  }).join('');

  const pStatus = state.proctor.approved ? 'Зачтено ✓' : state.proctor.studentAnswer ? 'Ответ отправлен' : state.proctor.teacherReply ? 'Новый вопрос от педагога!' : 'На связи';

  return `${intro(2, 'Тема недели · Учусь планировать')}
    ${hero}
    ${section('Уроки темы', `<span class="small">${state.completedLessons.length} из ${LESSONS.length}</span>`)}
    <div class="lessonlist">${rows}</div>
    ${btn('test',
      `${icon('teach')}<span>Проверка с педагогом<small><i class="teacher-dot"></i>${esc(pStatus)}</small></span>${icon('next', 'endicon')}`,
      'teacher'
    )}`;
}

function goalCard() {
  const n = monthlyProgress();
  const ready = n >= MONTHLY_TARGET && !state.claimed;
  return btn(
    'goal',
    `<div class="topline"><h3>${MONTHLY_TARGET} дел и уроков</h3><span class="prize">${itemArt('atlas gem')}+${MONTHLY_BONUS}</span></div>
     <p>${state.claimed ? 'Награда уже в копилке!' : ready ? 'Можно забрать награду!' : `Осталось ${MONTHLY_TARGET - n} до награды`}</p>
     <div class="meter"><i style="width:${Math.round(n / MONTHLY_TARGET * 100)}%"></i></div>
     <div class="progresslabel"><b>${n} из ${MONTHLY_TARGET}</b><span>${state.claimed ? 'Получено' : ready ? 'Забрать →' : 'Копилка и навыки →'}</span></div>`,
    `goal ${ready ? 'ready' : ''}`
  );
}

function workshopPage() {
  const owned = state.ownedCrafts;
  const craftItems = CRAFTS.map(c => {
    const has = owned.includes(c.id);
    return btn(
      'craft',
      `${itemArt(c.artClass)}
       <span><strong>${esc(c.name)}</strong><small>${esc(has ? c.ownedText : c.desc)}</small></span>
       ${has ? icon('check', 'endicon') : `<span class="cost">${itemArt('atlas gem')}${c.price}</span>`}`,
      `craft ${has ? 'owned' : ''}`,
      attr('cid', c.id)
    );
  }).join('');

  const summary = owned.length === 0 ? 'Первая постройка' : `Построек: ${owned.length + 1} из ${CRAFTS.length + 1}`;
  return `${intro(3, 'Мой бумажный мир')}
    <div class="scene world">
      <div class="worldtext">
        <span class="hand">Моя полянка</span>
        <h2>Домик ${esc(mascotGenitive())}</h2>
        <span class="small">${esc(summary)}</span>
      </div>
      ${itemArt('atlas home', 'home')}
      ${owned.includes('boat') ? itemArt('atlas boat', 'boat') : ''}
      ${owned.includes('lantern') ? itemArt('lantern', 'lantern') : ''}
      ${owned.includes('balloon') ? itemArt('balloon', 'balloon') : ''}
      ${state.mascot.type === 'fox' ? '' : mascotArt('world-mascot')}
    </div>
    ${section('Цель месяца')}
    ${goalCard()}
    ${section('Что сложим?')}
    <div class="craft-list">${craftItems}</div>
    ${section('Мои кристаллы')}
    ${btn('goal', `${itemArt('atlas gem')}<span><strong>${state.gems}</strong><small>Журнал навыков и наград</small></span>${icon('next', 'endicon')}`, 'savings')}`;
}

const BUILDERS = [todayPage, diaryPage, lessonsPage, workshopPage];

/* ---------- Teacher Dashboard (Proctoring Demo) ---------- */
function canApproveProctor() {
  return !state.proctor.approved && hasMeaningfulText(state.proctor.studentAnswer, MIN_PROCTOR_LEN, 4);
}
function renderTeacherBoard() {
  const doneCount = state.tasks.filter(t => t.done).length;
  const totalSteps = state.tasks.reduce((sum, t) => sum + t.steps.length, 0);
  const statusClass = state.proctor.approved ? 'live' : state.proctor.helpRequested ? 'help' : state.proctor.studentAnswer ? 'live' : 'wait';
  const statusLabel = state.proctor.approved ? 'Зачтено (+5 💎)' : state.proctor.helpRequested ? 'Просит пояснить вопрос' : state.proctor.studentAnswer ? 'Ответ отправлен' : 'Ожидание ответа';

  const studentName = state.profile.childName ? `${state.profile.childName} (${state.profile.grade} кл.)` : 'Даня Б. (текущий профиль из приложения)';
  const blockerLabels = (state.profile.blockers || []).map(id => (ONB_BLOCKERS.find(b => b.id === id) || {}).title).filter(Boolean);
  const skillTags = [
    `Класс: ${state.profile.grade}`,
    ...blockerLabels.map(t => `Фокус: ${t}`),
    doneCount > 0 ? `Завершено дел: ${doneCount}` : 'Готов начать',
    `Подшагов в плане: ${totalSteps}`,
    `Уроков: ${state.completedLessons.length}/${LESSONS.length}`,
    `Наград за дела сегодня: ${dailyRewardsUsed()}/${MAX_DAILY_TASK_REWARDS}`,
    `Серия привычек: ${overallStreak()} дн.`
  ];

  teacherBoard.innerHTML = `<div class="teacher-grid">
    <div class="t-card">
      <div class="t-head">
        <div>
          <span class="kicker">${icon('teach')} Кабинет педагога</span>
          <h1>Проверка и прогресс · 2 «А» класс</h1>
        </div>
        <div class="desk-actions">
          ${btn('overview', 'Вернуться к экранам', 'secondary')}
          ${btn('resetDemo', `${icon('settings')}Сброс`, 'plainbtn')}
        </div>
      </div>
      <div class="t-stats">
        <div class="t-stat"><b>${doneCount}/${state.tasks.length}</b><span>Дел выполнено учеником</span></div>
        <div class="t-stat"><b>${state.completedLessons.length}/${LESSONS.length}</b><span>Уроков пройдено</span></div>
        <div class="t-stat"><b>${state.gems} 💎</b><span>Кристаллы за навыки</span></div>
        <div class="t-stat"><b>${overallStreak()} дн.</b><span>Серия привычек</span></div>
      </div>
    </div>

    <div class="t-card two-thirds">
      <div class="t-head">
        <h2>Монитор прокторинга (живая синхронизация)</h2>
        <span class="status-pill ${statusClass}">${esc(statusLabel)}</span>
      </div>
      <p class="small"><b>Ученик:</b> ${esc(studentName)}. Здесь отображаются ответы на проверку по кадру из урока.</p>
      <div class="t-answer-box">
        <span class="small"><b>Задание по кадру из урока:</b> ${esc(state.proctor.question)}</span>
        <q>${state.proctor.studentAnswer ? esc(state.proctor.studentAnswer) : 'Пока ученик ещё не отправил ответ…'}</q>
        ${state.proctor.answerTime ? `<span class="small">Отправлено в ${esc(state.proctor.answerTime)}</span>` : ''}
      </div>
      ${state.proctor.teacherReply ? `<p class="small"><b>Отправлено уточнение ученику:</b> «${esc(state.proctor.teacherReply)}»</p>` : ''}
      <form id="teacherReplyForm" class="field">
        <label for="t-reply-inp">Задать короткий уточняющий вопрос ученику</label>
        <div class="chat-form">
          <input id="t-reply-inp" name="reply" maxlength="160" placeholder="Например: а какую часть ты сделаешь в первые 5 минут?" value="${esc(state.proctor.teacherReply)}">
          <button type="submit" class="secondary">Отправить</button>
        </div>
      </form>
      <div class="rowbuttons">
        ${btn('approveProctor', `${icon('check')} ${state.proctor.approved ? 'Уже зачтено' : 'Зачесть и выдать +5 💎'}`, 'primary', canApproveProctor() ? '' : ' disabled')}
        ${btn('openProctorChild', 'Открыть экран ученика', 'secondary')}
      </div>
    </div>

    <div class="t-card third">
      <div class="t-head"><h2>Навыки ученика</h2></div>
      <div class="skill-tags">${skillTags.map(t => `<span class="skill-tag">${esc(t)}</span>`).join('')}</div>
      <div class="skill-log" style="margin-top:14px">
        ${state.skillLog.slice(0, 5).map(l => `<div class="skill-log-item"><span>${esc(l.text)}</span><b>${esc(l.delta)} 💎</b></div>`).join('')}
      </div>
    </div>

    <div class="t-card">
      <div class="t-head">
        <h2>Выдать задание ученику</h2>
      </div>
      <form id="teacherAssignForm" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;align-items:end">
        <label class="field" style="margin:0">Ученик
          <select name="student">
            <option value="current">${esc(state.profile.childName || 'Даня Б.')} (текущий)</option>
            <option value="Соня М.">Соня М.</option>
            <option value="Артём К.">Артём К.</option>
            <option value="Миша В.">Миша В.</option>
          </select>
        </label>
        <label class="field" style="margin:0;grid-column:span 2">Задание
          <input name="title" required minlength="3" maxlength="60" placeholder="Например, прочитать 2 страницы">
        </label>
        <label class="field" style="margin:0">День
          <select name="day">${DAY_SHORT.map((d, i) => `<option value="${i}" ${i === TODAY_IDX ? 'selected' : ''}>${dayLabel(i)}</option>`).join('')}</select>
        </label>
        <label class="field" style="margin:0">Приоритет
          <select name="group">${GROUPS.map((g, i) => `<option value="${i}" ${i === 0 ? 'selected' : ''}>${g}</option>`).join('')}</select>
        </label>
        <label class="field" style="margin:0">Минуты
          <input name="minutes" type="number" min="1" max="180" value="15">
        </label>
        <button type="submit" class="primary" style="min-height:44px">Выдать задание</button>
      </form>
      ${state.classAssignments.length ? `<div class="skill-log" style="margin-top:12px">${state.classAssignments.slice(0, 5).map(a => `<div class="skill-log-item"><span><b>${esc(a.student)}:</b> ${esc(a.title)} <small class="small">(${esc(dayLabel(a.day))} · ${a.minutes} мин)</small></span><b>${a.isCurrent ? 'В дневнике ✓' : 'Отправлено'}</b></div>`).join('')}</div>` : ''}
    </div>

    <div class="t-card half">
      <div class="t-head"><h2>Сводка по классу</h2></div>
      <table class="class-table">
        <thead><tr><th>Ученик</th><th>Уроки</th><th>Статус проверки</th></tr></thead>
        <tbody>
          <tr><td><b>${esc(state.profile.childName || 'Даня Б.')} (вы)</b></td><td>${state.completedLessons.length}/4</td><td><span class="status-pill ${statusClass}">${esc(statusLabel)}</span></td></tr>
          <tr><td>Соня М.</td><td>4/4</td><td><span class="status-pill live">Зачтено</span></td></tr>
          <tr><td>Артём К.</td><td>3/4</td><td><span class="status-pill wait">Отвечает</span></td></tr>
          <tr><td>Миша В.</td><td>2/4</td><td><span class="status-pill help">Попросил помощь</span></td></tr>
        </tbody>
      </table>
    </div>

    <div class="t-card half">
      <div class="t-head"><h2>Критерий успеха проекта</h2></div>
      <p>Главная цель — <b>перенос навыка в реальную жизнь</b> за пределами приложения.</p>
      <p class="small">Через несколько недель ребёнку предлагают два реальных дела с разными сроками и спрашивают, с чего он начнёт. Прогресс виден, если он:</p>
      <ul style="margin:8px 0 0;padding-left:18px;font-size:13.5px;display:grid;gap:5px">
        <li>сам выбирает посильный первый шаг;</li>
        <li>объясняет, почему начал именно с него;</li>
        <li>оставляет в плане законное место на отдых.</li>
      </ul>
    </div>
  </div>`;
}

/* ---------- Onboarding / Registration (Don Norman Design) ---------- */
function renderOnboarding() {
  if (!onbScreen) return;
  const p = state.profile;
  const m = state.mascot;
  const segs = [1, 2, 3, 4].map(i => `<span class="onb-seg ${i < onboardingStep ? 'done' : i === onboardingStep ? 'now' : ''}"></span>`).join('');
  let body = '';

  if (onboardingStep === 1) {
    body = `<div class="onb-head">
        ${mascotArt('')}
        <div>
          <h1>Привет! Создадим твой дневник</h1>
          <p>Ответь на 4 коротких вопроса — мы настроим «Складно» под тебя.</p>
        </div>
      </div>
      <label class="onb-label" for="onb-name-inp">1. Как тебя зовут?</label>
      <div class="onb-name-row">
        <input id="onb-name-inp" name="childName" maxlength="24" placeholder="Имя" value="${esc(p.childName)}" autocomplete="given-name">
        <button type="button" class="mic-btn" data-act="mic" data-target="onb-name-inp" aria-label="Сказать имя голосом">${icon('mic')}</button>
      </div>
      ${onboardingError ? `<div class="onb-error">${esc(onboardingError)}</div>` : ''}
      <span class="onb-label">2. В каком ты классе?</span>
      <div class="onb-grid-4">
        ${ONB_GRADES.map(g => `<button type="button" class="onb-tile" data-act="onbGrade" data-grade="${g.id}" aria-pressed="${p.grade === g.id}">
          <strong>${g.title}</strong>
        </button>`).join('')}
      </div>`;
  } else if (onboardingStep === 2) {
    body = `<div class="onb-head">
        ${mascotArt('')}
        <div>
          <h1>Что обычно мешает начать?</h1>
          <p>Так я пойму, какие подсказки помогут именно тебе${p.childName ? `, ${esc(p.childName)}` : ''}.</p>
        </div>
      </div>
      <span class="onb-label">Выбери одно или несколько:</span>
      <div class="onb-grid-2">
        ${ONB_BLOCKERS.map(b => `<button type="button" class="onb-tile row-tile" data-act="onbBlocker" data-bid="${b.id}" aria-pressed="${p.blockers.includes(b.id)}">
          <span class="tile-emoji">${b.emoji}</span>
          <span><strong>${b.title}</strong><br><small>${b.desc}</small></span>
        </button>`).join('')}
      </div>
      <span class="onb-label">Когда тебе удобнее делать дела?</span>
      <div class="onb-grid-3">
        ${ONB_TIMES.map(t => `<button type="button" class="onb-tile" data-act="onbTime" data-tid="${t.id}" aria-pressed="${p.bestTime === t.id}">
          <span class="tile-emoji">${t.emoji}</span>
          <strong>${t.title}</strong>
        </button>`).join('')}
      </div>`;
  } else if (onboardingStep === 3) {
    body = `<div class="onb-head">
        ${mascotArt('')}
        <div>
          <h1>Как ты любишь отдыхать?</h1>
          <p>Отдых — законная часть плана! Выбери сколько угодно занятий, и я добавлю их в привычки.</p>
        </div>
      </div>
      <span class="onb-label">Твои любимые занятия:</span>
      <div class="onb-grid-3">
        ${ONB_INTERESTS.map(it => `<button type="button" class="onb-tile" data-act="onbInterest" data-iid="${it.id}" aria-pressed="${p.interests.includes(it.id)}">
          <span class="tile-emoji">${it.emoji}</span>
          <strong>${it.title}</strong>
        </button>`).join('')}
      </div>
      ${onboardingError ? `<div class="onb-error">${esc(onboardingError)}</div>` : ''}`;
  } else {
    const pickedInterest = ONB_INTERESTS.find(it => p.interests.includes(it.id));
    body = `<div class="onb-head">
        ${mascotArt('')}
        <div>
          <h1>Выбери бумажного напарника</h1>
          <p>Он будет встречать тебя на полях дневника и помогать с первым шагом.</p>
        </div>
      </div>
      <div class="onb-grid-4">
        ${Object.values(MASCOTS).map(x => `<button type="button" class="onb-tile mascot-tile" data-act="onbMascot" data-mtype="${x.id}" aria-pressed="${m.type === x.id}">
          <span aria-hidden="true" class="art ${x.artClass}"></span>
          <strong>${x.label}</strong>
          <small>${x.defaultName}</small>
        </button>`).join('')}
      </div>
      <div style="display:grid;grid-template-columns:1fr auto;gap:10px;align-items:end;margin-top:12px">
        <label class="field" style="margin:0">Имя напарника
          <input id="onb-mascot-name" maxlength="18" value="${esc(m.name)}" placeholder="Например, Рокси">
        </label>
        ${btn('speak', `${icon('speaker')}Послушать`, 'secondary', attr('text', `Привет! Я ${m.name}!`) + attr('clip', `demo_${m.type}`) + ' style="min-height:44px"')}
      </div>
      <div class="field" style="margin-top:10px"><span>Цвет карточки</span>
        <div class="theme-row">
          ${ALLOWED_THEMES.map(th => `<button type="button" class="swatch sw-${th}" data-act="onbTheme" data-theme="${th}" aria-pressed="${m.theme === th}" aria-label="Тема ${th}"></button>`).join('')}
        </div>
      </div>
      <div class="onb-preview">
        <div class="onb-preview-text">
          <strong>Привет, ${esc(p.childName || 'друг')}!</strong>
          <small>${p.grade} класс · ${esc(mascotMeta().label)} ${esc(m.name)}${pickedInterest ? ` · отдых: ${esc(pickedInterest.title.toLowerCase())}` : ''}</small>
        </div>
        ${mascotArt('')}
      </div>`;
  }

  const nextLabel = onboardingStep < 4 ? `Дальше ${icon('arrow')}` : `Открыть мой дневник ${icon('check')}`;
  onbScreen.innerHTML = `<div class="onb-shell">
      <div class="onb-topbar">
        <span class="onb-step-label">Шаг ${onboardingStep} из 4 · Знакомство</span>
        ${btn('onbSkip', 'Пропустить', 'onb-skip')}
      </div>
      <div class="onb-progress" aria-label="Прогресс анкеты">${segs}</div>
      ${body}
      <div class="onb-footer">
        ${onboardingStep > 1 ? btn('onbBack', '← Назад', 'secondary') : '<span></span>'}
        ${btn('onbNext', nextLabel, 'primary')}
      </div>
    </div>`;
}

function finishOnboarding() {
  const p = state.profile;
  p.onboardingDone = true;
  if (p.grade === 1) state.mascot.autoSpeak = true;
  // Add personalized rest habit from questionnaire (deduplicated)
  p.interests.forEach(iid => {
    const it = ONB_INTERESTS.find(x => x.id === iid);
    if (!it) return;
    if (!state.habits.some(h => h.name.toLowerCase() === it.habit.toLowerCase()) && state.habits.length < MAX_HABITS) {
      state.habits.unshift({ id: uid('rest'), name: it.habit, icon: it.icon, color: 'peach', marks: [] });
    }
  });
  // Keep habit list tidy for Today view
  if (state.habits.length > 4) state.habits = state.habits.slice(0, 4);
  mode = 'overview';
  activePage = 0;
  onboardingError = '';
  celebrate();
  persistAndRender();
  toast(`Дневник готов! Привет, ${p.childName || 'друг'}!`);
}

/* ---------- Core Render ---------- */
function renderAll() {
  applyTheme();
  document.querySelectorAll('.view-switch button').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.act === mode));
  });
  if (mode === 'onboarding') {
    if (onbScreen) onbScreen.hidden = false;
    board.hidden = true;
    teacherBoard.hidden = true;
    renderOnboarding();
    return;
  }
  if (onbScreen) onbScreen.hidden = true;
  if (mode === 'teacher') {
    board.hidden = true;
    teacherBoard.hidden = false;
    renderTeacherBoard();
    return;
  }
  board.hidden = false;
  teacherBoard.hidden = true;
  const scrolls = [...board.querySelectorAll('.scroll')].map(e => e.scrollTop);
  board.classList.toggle('single', mode === 'single');
  board.innerHTML = BUILDERS.map((fn, i) => `
    <article class="device ${activePage === i ? 'active' : ''}" aria-label="Экран ${PAGES[i]}">
      ${commonTop(i)}
      <div class="scroll">${fn()}</div>
      ${navBar(i)}
    </article>`).join('');
  board.querySelectorAll('.scroll').forEach((e, i) => { e.scrollTop = scrolls[i] || 0; });
}

/* ---------- Modals ---------- */
function openModal(title, body, viewKey = null) {
  modalView = viewKey;
  contents.innerHTML = `<header class="modalhead"><h2 id="modal-title" tabindex="-1">${esc(title)}</h2>${btn('close', icon('close'), 'close', ' aria-label="Закрыть"')}</header>${body}`;
  if (!dlg.open) dlg.showModal();
  contents.querySelector('#modal-title').focus();
  dlg.scrollTop = 0;
}
function closeModal() {
  stopTimerInterval();
  stopLessonTimer();
  stopAnimalSound();
  stopVoice();
  if (activeRec) { try { activeRec.stop(); } catch (_) {} activeRec = null; }
  if (dlg.open) dlg.close();
  modalView = null;
}
function persistAndRender() {
  saveState();
  renderAll();
}

function mascotTalkBox(text, clipKey = '') {
  return `<div class="talk">
    <div class="talk-head">
      <b>${esc(state.mascot.name)}</b>
      ${btn('speak', `${icon('speaker')}Озвучить`, 'speak-btn', attr('text', text) + (clipKey ? attr('clip', clipKey) : ''))}
    </div>
    <p>${esc(text)}</p>
  </div>`;
}

/* ---------- 1. Mascot Helper ---------- */
function openBuddy(topic = '', customReply = '') {
  const unfinished = state.tasks.filter(t => !t.done).sort((a, b) => a.day - b.day || a.group - b.group);
  let reply = customReply;
  let clipKey = '';
  let extra = '';

  if (!reply) {
    if (topic === 'first') {
      if (unfinished.length >= 2) {
        const a = unfinished[0], b = unfinished[1];
        const aUrg = a.day < TODAY_IDX ? 'пора сделать!' : dayLabel(a.day);
        const bUrg = b.day < TODAY_IDX ? 'пора сделать!' : dayLabel(b.day);
        reply = `Давай сравним два дела: «${a.name}» (${aUrg}) и «${b.name}» (${bUrg}). Что понадобится раньше всего?`;
        extra = `<div class="stack" style="margin-top:10px">
          ${btn('pickFirstTask', `<span>${esc(a.name)}<small>${esc(aUrg)} · ${a.minutes} мин</small></span>${icon('arrow')}`, 'choice', attr('id', a.id))}
          ${btn('pickFirstTask', `<span>${esc(b.name)}<small>${esc(bUrg)} · ${b.minutes} мин</small></span>${icon('arrow')}`, 'choice', attr('id', b.id))}
        </div>`;
      } else if (unfinished.length === 1) {
        reply = `У тебя осталось всего одно дело: «${unfinished[0].name}». Начнём с него или сначала отдохнём?`;
        extra = btn('start', `Начать «${esc(unfinished[0].name)}»`, 'primary full', attr('id', unfinished[0].id));
      } else {
        reply = 'В дневнике всё выполнено! Можно отдохнуть или добавить новое дело.';
      }
    } else if (topic === 'big') {
      const targetTask = unfinished[0];
      if (targetTask) {
        const hasSteps = targetTask.steps.length >= 2;
        if (hasSteps) {
          reply = `Для «${targetTask.name}» у тебя уже готов план из ${targetTask.steps.length} шагов! Сделаем первый шаг прямо сейчас?`;
          extra = `<div class="stack" style="margin-top:10px">
            ${btn('start', `${icon('play')}Начать первый шаг`, 'primary full', attr('id', targetTask.id))}
            ${btn('quickSplit', 'Изменить шаги', 'secondary full', attr('id', targetTask.id))}
          </div>`;
        } else {
          const rewardNote = state.rewardedKeys.includes(`split:${targetTask.id}`) ? '' : ' (+2 💎)';
          reply = `Посмотрим на «${targetTask.name}». Представь, что у нас есть всего 5 минут! Хочешь, я предложу маленькие шаги?`;
          extra = `<div class="stack" style="margin-top:10px">
            ${btn('autoSplit', `${icon('split')}Разбить «${esc(targetTask.name)}» на шаги${rewardNote}`, 'primary full', attr('id', targetTask.id))}
            ${btn('quickSplit', 'Написать свои шаги', 'secondary full', attr('id', targetTask.id))}
          </div>`;
        }
      } else {
        reply = 'Сначала добавь большое дело в дневник, и мы вместе разобьём его на крошечные шаги!';
      }
    } else if (topic === 'tired') {
      reply = 'Понимаю. Уставать нормально! Как тебе хочется передохнуть прямо сейчас?';
      clipKey = `buddy_tired_${state.mascot.type}`;
      extra = `<div class="stack" style="margin-top:10px">
        ${btn('startBreakOnly', `${icon('coffee')}Подышать и отдохнуть 2 мин`, 'primary full')}
        ${btn('nav', 'Выбрать дело на завтра', 'secondary full', attr('page', 1))}
      </div>`;
    } else {
      reply = 'Я рядом, как спокойный напарник. Выбери подсказку или спроси голосом — я помогу решить, с чего начать.';
      clipKey = `buddy_intro_${state.mascot.type}`;
      extra = `<div class="stack" style="margin-top:10px">
        ${btn('ask', `Что выбрать первым? ${icon('next', 'endicon')}`, 'choice', attr('q', 'first'))}
        ${btn('ask', `Задача кажется большой ${icon('next', 'endicon')}`, 'choice', attr('q', 'big'))}
        ${btn('ask', `Я устал, хочу паузу ${icon('next', 'endicon')}`, 'choice', attr('q', 'tired'))}
      </div>`;
    }
  } else {
    extra = `<div class="stack" style="margin-top:10px">${btn('buddy', 'Другой вопрос', 'secondary full')}</div>`;
  }

  const body = `${mascotArt('dialogart')}
    ${mascotTalkBox(reply, clipKey)}
    ${extra}
    <form id="buddyChatForm" class="chat-form">
      <input id="buddy-inp" name="q" maxlength="160" placeholder="Спроси меня о своих делах…" autocomplete="off">
      <button type="button" class="mic-btn" data-act="mic" data-target="buddy-inp" title="Спросить голосом" aria-label="Спросить голосом">${icon('mic')}</button>
      <button type="submit" class="primary" style="min-height:41px;padding:0 13px">${icon('arrow')}</button>
    </form>`;
  openModal(`Спросить ${mascotGenitive()}`, body, 'buddy');
  if (state.mascot.autoSpeak) speakText(reply, clipKey);
}

function smartMascotReply(userText) {
  const q = userText.toLowerCase();
  if (/устал|отдохн|пауз|перерыв|спать|лень/.test(q)) { openBuddy('tired'); return; }
  if (/больш|сложн|страшн|много|не могу|тяжел|кит|поделк/.test(q)) { openBuddy('big'); return; }
  if (/перв|нача|раньш|приорит|выбр|срочн/.test(q)) { openBuddy('first'); return; }
  if (/молод|ура|готово|сделал/.test(q)) {
    openBuddy('', 'Горжусь тобой! Не забудь отметить дело и забрать кристаллы за свой навык.');
    return;
  }
  openBuddy('', `Интересный вопрос! Давай сделаем так: выбери одно маленькое действие на 5 минут. Что ты можешь сделать прямо сейчас для «${(nextQueuedTask() || { name: 'своего плана' }).name}»?`);
}

/* ---------- 2. Mascot Picker Modal ---------- */
function openMascotPicker(draftName = null, draftAutoSpeak = null) {
  const m = state.mascot;
  const shownName = draftName !== null ? draftName : m.name;
  const shownSpeak = draftAutoSpeak !== null ? draftAutoSpeak : m.autoSpeak;

  const cards = Object.values(MASCOTS).map(x => `
    <button type="button" class="mascot-card" data-act="chooseMascotType" data-mtype="${x.id}" aria-pressed="${m.type === x.id}">
      <span aria-hidden="true" class="art ${x.artClass}"></span>
      <strong>${x.label}</strong>
    </button>`).join('');

  const themes = ALLOWED_THEMES.map(th => `
    <button type="button" class="swatch sw-${th}" data-act="chooseTheme" data-theme="${th}" aria-pressed="${m.theme === th}" aria-label="Тема ${th}"></button>`).join('');

  const testPhrase = `Привет! Я твой ${mascotMeta().label.toLowerCase()} ${shownName}. Вместе выберем первый шаг!`;
  const body = `<p class="small">Выбери напарника из бумаги, дай ему имя и подбери цвет карточки.</p>
    <div class="mascot-grid">${cards}</div>
    <form id="mascotForm">
      <label class="field">Как зовут твоего маскота?
        <input id="mascot-name-inp" name="name" required minlength="2" maxlength="18" value="${esc(shownName)}" placeholder="Например, Рокси">
      </label>
      <div class="field"><span>Цвет карточки</span><div class="theme-row">${themes}</div></div>
      <label class="toggle-line">
        <span>Озвучивать подсказки вслух (для 1 класса)</span>
        <input id="mascot-speak-inp" type="checkbox" name="autoSpeak" ${shownSpeak ? 'checked' : ''} style="width:20px;height:20px">
      </label>
      <div class="rowbuttons" style="margin-bottom:8px">
        ${btn('speak', `${icon('speaker')}Послушать голос`, 'primary', attr('text', testPhrase) + attr('clip', `demo_${m.type}`))}
        ${btn('animalSound', `🔊 ${esc(mascotMeta().soundBtn)}`, 'secondary')}
      </div>
      <button type="submit" class="primary full">Сохранить напарника</button>
    </form>`;
  openModal('Мой бумажный напарник', body, 'mascotPicker');
}

/* ---------- 3. Focus Timer Modal ---------- */
function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
function stopTimerInterval() {
  if (timerState.intervalId) {
    clearInterval(timerState.intervalId);
    timerState.intervalId = null;
  }
  timerState.running = false;
}
function startFocusTimer(taskId, resumeFromPause = false, breakOnly = false) {
  stopTimerInterval();
  const t = breakOnly ? null : state.tasks.find(x => x.id === taskId);
  if (!breakOnly && (!t || t.done)) return;

  if (resumeFromPause && state.pausedSession && state.pausedSession.taskId === taskId) {
    const elapsedBreakSec = Math.floor((Date.now() - (state.pausedSession.pausedAtMs || Date.now())) / 1000);
    timerState.taskId = taskId;
    timerState.isBreak = false;
    timerState.totalSec = state.pausedSession.totalSec;
    timerState.leftSec = Math.max(60, state.pausedSession.leftSec);
    timerState.elapsedFocusSec = 0;
    state.pausedSession = null;

    if (elapsedBreakSec >= MIN_BREAK_REWARD_SEC) {
      if (awardOnce(`break:${taskId}`, 2, 'Вернулся к делу после перерыва')) {
        celebrate();
        toast('+2 💎 за возврат после перерыва!');
      } else {
        toast('С возвращением к делу!');
      }
    } else {
      toast(`С возвращением! Для +2 💎 нужна пауза от ${MIN_BREAK_REWARD_SEC} сек`);
    }
    persistAndRender();
  } else if (breakOnly) {
    timerState.taskId = null;
    timerState.isBreak = true;
    timerState.totalSec = 120;
    timerState.leftSec = 120;
    timerState.breakStartedAtMs = Date.now();
  } else {
    const secs = clampInt((t.minutes || 10) * 60, 60, 3600, 600);
    timerState.taskId = t.id;
    timerState.isBreak = false;
    timerState.totalSec = secs;
    timerState.leftSec = secs;
    timerState.elapsedFocusSec = 0;
  }
  renderTimerModal();
}
function tickTimer() {
  if (!timerState.running) return;
  timerState.leftSec -= 1;
  if (!timerState.isBreak) timerState.elapsedFocusSec += 1;
  if (timerState.leftSec <= 0) {
    timerState.leftSec = 0;
    stopTimerInterval();
    toast(timerState.isBreak ? 'Пауза закончилась — можно вернуться к делу!' : 'Время вышло! Отметь результат или возьми паузу.');
    celebrate();
  }
  updateTimerDigits();
}
function updateTimerDigits() {
  const num = contents.querySelector('#timer-num');
  const prog = contents.querySelector('#timer-prog');
  const btnEl = contents.querySelector('#timer-toggle-btn');
  if (!num || !prog) return;
  num.textContent = formatClock(timerState.leftSec);
  const circ = 2 * Math.PI * 70;
  const frac = timerState.totalSec ? timerState.leftSec / timerState.totalSec : 0;
  prog.style.strokeDasharray = String(circ);
  prog.style.strokeDashoffset = String(circ * (1 - frac));
  if (btnEl) btnEl.innerHTML = timerState.running ? `${icon('pause')} Пауза` : `${icon('play')} Старт`;
}
function renderTimerModal() {
  const t = timerState.taskId ? state.tasks.find(x => x.id === timerState.taskId) : null;
  const circ = 2 * Math.PI * 70;
  const frac = timerState.totalSec ? timerState.leftSec / timerState.totalSec : 0;
  const offset = circ * (1 - frac);

  if (timerState.isBreak) {
    const body = `<div class="breath-circle">Вдох · Выдох</div>
      <div class="timer-wrap">
        <div class="timer-ring is-break">
          <svg viewBox="0 0 160 160"><circle class="track" cx="80" cy="80" r="70"/><circle id="timer-prog" class="progress" cx="80" cy="80" r="70" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"/></svg>
          <div class="timer-face"><b id="timer-num">${formatClock(timerState.leftSec)}</b><span>Отдыхаем</span></div>
        </div>
      </div>
      ${mascotTalkBox('Потянись, попей воды или посмотри в окно. Когда отдохнёшь (минимум 30 сек) — вернёмся к плану!', `timer_break_${state.mascot.type}`)}
      <div class="preset-row" style="margin-top:10px">
        ${[2, 5].map(m => btn('setTimerMin', `${m} мин`, timerState.totalSec === m * 60 ? 'on' : '', attr('min', m))).join('')}
      </div>
      <div class="stack">
        ${btn('toggleTimer', timerState.running ? `${icon('pause')} Пауза` : `${icon('play')} Старт`, 'primary full', ' id="timer-toggle-btn"')}
        ${t ? btn('returnFromBreak', `Вернуться к «${esc(t.name)}»`, 'secondary full') : btn('close', 'Готово, я отдохнул', 'secondary full')}
      </div>`;
    openModal('Перерыв', body, 'timer');
    return;
  }

  if (!t || t.done) { closeModal(); return; }
  const stepsHtml = t.steps.length ? `<div class="substeps-box">
    <div class="small" style="margin-bottom:4px"><b>Мои шаги</b> (отмечай по очереди):</div>
    ${t.steps.map(s => `<div class="substep-row ${s.done ? 'done' : ''}">
      <button type="button" class="ck ${s.done ? 'on' : ''}" data-act="toggleStep" data-tid="${esc(t.id)}" data-sid="${esc(s.id)}" aria-label="Отметить шаг">${s.done ? icon('check') : ''}</button>
      <span>${esc(s.text)}</span>
    </div>`).join('')}
  </div>` : '';

  const presets = [5, 10, 15, 20].map(m => btn('setTimerMin', `${m} мин`, timerState.totalSec === m * 60 ? 'on' : '', attr('min', m))).join('');
  const canRewardToday = dailyRewardsUsed() < MAX_DAILY_TASK_REWARDS && !state.rewardedKeys.includes(`task:${t.id}`);
  const finishLabel = canRewardToday ? `${icon('check')} Дело готово (+3 💎)` : `${icon('check')} Дело готово`;

  const body = `<div class="timer-wrap">
      <div class="timer-ring">
        <svg viewBox="0 0 160 160"><circle class="track" cx="80" cy="80" r="70"/><circle id="timer-prog" class="progress" cx="80" cy="80" r="70" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"/></svg>
        <div class="timer-face"><b id="timer-num">${formatClock(timerState.leftSec)}</b><span>Фокус</span></div>
      </div>
    </div>
    <div class="preset-row">${presets}</div>
    ${mascotTalkBox(t.reason ? `Помнишь, почему это важно? ${t.reason}` : 'Сделай только один маленький первый шаг — я засеку время.', t.reason ? '' : `timer_default_${state.mascot.type}`)}
    ${stepsHtml}
    <div class="stack" style="margin-top:10px">
      ${btn('toggleTimer', timerState.running ? `${icon('pause')} Пауза` : `${icon('play')} Старт`, 'primary full', ' id="timer-toggle-btn"')}
      <div class="rowbuttons" style="margin-top:0">
        ${btn('switchBreak', `${icon('coffee')}Передохнуть`, 'secondary')}
        ${btn('savePauseLater', 'Позже', 'secondary')}
      </div>
      ${btn('finishRequest', finishLabel, 'primary full', attr('id', t.id))}
    </div>`;
  openModal(t.name, body, 'timer');
}

function openHonestConfirm(t) {
  const body = `${mascotArt('dialogart')}
    <div class="confirm-box">
      <p>Ты ещё не запускал(а) таймер и не отмечал(а) шаги.<br>Дело «${esc(t.name)}» точно уже сделано?</p>
      <div class="stack">
        ${btn('finishConfirmed', `${icon('check')} Да, я сделал(а) его честно`, 'primary full', attr('id', t.id))}
        ${btn('start', 'Вернуться к таймеру', 'secondary full', attr('id', t.id))}
      </div>
    </div>`;
  openModal('Проверка честности', body, 'confirmFinish');
}

/* ---------- 4. Task Editor & Substeps ---------- */
function openTaskEditor(task = null, focusSubsteps = false) {
  const isEdit = !!task;
  const item = task || {
    name: '',
    hint: '',
    reason: '',
    group: 0,
    day: selectedDay,
    minutes: 10,
    icon: 'page',
    done: false,
    steps: []
  };
  const iconBtns = TASK_ICONS.map(ic => `
    <button type="button" class="icon-opt" data-act="pickIcon" data-icon="${ic.id}" aria-pressed="${item.icon === ic.id}" title="${ic.label}">
      ${icon(ic.id)}
    </button>`).join('');

  const splitAlready = isEdit && state.rewardedKeys.includes(`split:${item.id}`);
  const stepsBlock = isEdit && !item.done ? `<div class="substeps-box">
    <div class="small" style="margin-bottom:4px"><b>Разбивка на шаги</b>${splitAlready ? ' (бонус уже получен)' : ' (2+ шага дадут +2 💎)'}:</div>
    ${item.steps.length ? item.steps.map(s => `<div class="substep-row ${s.done ? 'done' : ''}">
      <button type="button" class="ck ${s.done ? 'on' : ''}" data-act="toggleStepEditor" data-tid="${esc(item.id)}" data-sid="${esc(s.id)}">${s.done ? icon('check') : ''}</button>
      <span>${esc(s.text)}</span>
      <button type="button" class="substep-del" data-act="delStep" data-tid="${esc(item.id)}" data-sid="${esc(s.id)}" aria-label="Удалить шаг">${icon('close')}</button>
    </div>`).join('') : '<p class="small">Пока нет подшагов — добавь первый ниже.</p>'}
    <div class="chat-form" style="margin-top:8px">
      <input id="new-step-inp" maxlength="80" placeholder="Например, открыть тетрадь">
      <button type="button" class="secondary" data-act="addStep" data-tid="${esc(item.id)}">Добавить</button>
    </div>
  </div>` : '';

  const canPostpone = isEdit && !item.done && item.day < 6;
  const postponeLabel = state.rewardedKeys.includes(`postpone:${item.id}`) ? 'Перенести на завтра' : 'На завтра (+1 💎)';

  const body = `<form id="taskForm" ${isEdit ? attr('id', item.id) : ''}>
    <input type="hidden" name="icon" id="task-icon-val" value="${esc(item.icon)}">
    <label class="field">Как называется дело?
      <span class="input-with-mic">
        <input id="task-name-inp" name="name" required minlength="3" maxlength="60" placeholder="Например, полить цветок" value="${esc(item.name)}">
        <button type="button" class="mic-btn" data-act="mic" data-target="task-name-inp" aria-label="Сказать голосом">${icon('mic')}</button>
      </span>
    </label>
    <div class="field"><span>Значок</span><div class="icon-picker">${iconBtns}</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <label class="field">День
        <select name="day" ${item.done ? 'disabled' : ''}>${DAY_SHORT.map((d, i) => `<option value="${i}" ${item.day === i ? 'selected' : ''}>${dayLabel(i)}</option>`).join('')}</select>
      </label>
      <label class="field">Приоритет
        <select name="group" ${item.done ? 'disabled' : ''}>${GROUPS.map((g, i) => `<option value="${i}" ${item.group === i ? 'selected' : ''}>${g}</option>`).join('')}</select>
      </label>
    </div>
    <label class="field">Сколько минут понадобится?
      <input name="minutes" type="number" min="1" max="180" required value="${item.minutes}">
    </label>
    <label class="field">Почему я хочу сделать это? (по желанию)
      <input name="reason" maxlength="90" placeholder="Чтобы завтра не спешить" value="${esc(item.reason || '')}">
    </label>
    ${stepsBlock}
    <div class="stack" style="margin-top:10px">
      <button class="primary full" type="submit">Сохранить</button>
      ${isEdit && !item.done && item.day <= TODAY_IDX ? btn('start', `${icon('play')} Начать с таймером`, 'secondary full', attr('id', item.id)) : ''}
      ${isEdit ? `<div class="rowbuttons" style="margin-top:0">
        ${canPostpone ? btn('postponeTask', postponeLabel, 'secondary', attr('id', item.id)) : ''}
        ${btn('deleteTask', `${icon('trash')} Удалить`, 'dangerbtn', attr('id', item.id))}
      </div>` : ''}
    </div>
  </form>`;
  openModal(isEdit ? 'Моё дело' : 'Новое дело', body, 'editor');
  if (focusSubsteps) {
    const inp = contents.querySelector('#new-step-inp');
    if (inp) setTimeout(() => inp.focus(), 50);
  }
}

/* ---------- 5. Habit Tracker Modal ---------- */
function openTracker() {
  const rows = state.habits.map(h => {
    const st = habitStreak(h);
    return `<div class="habitdetail">
      <div class="habitdetail-head">
        <h3>${esc(h.name)}</h3>
        <div style="display:flex;align-items:center;gap:6px">
          ${st > 0 ? `<span class="habit-streak">${icon('flame')} ${st} дн.</span>` : ''}
          ${state.habits.length > 1 ? btn('delHabit', icon('trash'), 'substep-del', attr('id', h.id) + ' aria-label="Удалить привычку"') : ''}
        </div>
      </div>
      <div class="habitweek">
        ${DAY_SHORT.map((d, i) => {
          const on = h.marks.includes(i);
          return btn(
            'habit',
            `<span>${d}</span><b>${on ? icon('check') : '·'}</b>`,
            `day ${on ? 'on' : ''} ${i === TODAY_IDX ? 'today' : ''}`,
            attr('id', h.id) + attr('day', i) + ` aria-pressed="${on}"${i > TODAY_IDX ? ' disabled' : ''}`
          );
        }).join('')}
      </div>
    </div>`;
  }).join('');
  openModal('Трекер привычек', `<p class="small">${weekRangeLabel()}. Награда +1&nbsp;💎 начисляется один раз за привычку в день.</p>${rows}${state.habits.length < MAX_HABITS ? btn('newHabit', `${icon('plus')} Своя привычка`, 'add') : ''}`, 'tracker');
}

/* ---------- 6. Goal & Skill Wallet Modal ---------- */
function openGoal() {
  const n = monthlyProgress();
  const ready = n >= MONTHLY_TARGET && !state.claimed;
  const logHtml = state.skillLog.slice(0, 10).map(l => `<div class="skill-log-item"><span>${esc(l.text)}<br><small class="small">${esc(l.time)}</small></span><b>${esc(l.delta)} 💎</b></div>`).join('');
  const body = `${itemArt('atlas gem', 'dialogart')}
    <h3 class="center">В копилке: ${state.gems} кристаллов</h3>
    <p class="center small">Цель месяца: ${n} из ${MONTHLY_TARGET} (награда +${MONTHLY_BONUS}&nbsp;💎)<br>Наград за дела сегодня: ${dailyRewardsUsed()} из ${MAX_DAILY_TASK_REWARDS}</p>
    <div class="meter" style="margin:8px 0 12px"><i style="width:${Math.round(n / MONTHLY_TARGET * 100)}%"></i></div>
    ${state.claimed ? '<p class="center small">Награда месяца уже получена!</p>' : ready ? btn('claim', `Забрать ${MONTHLY_BONUS} кристаллов!`, 'primary full') : ''}
    <div style="margin-top:14px">
      <h3>За какие навыки получены кристаллы</h3>
      <div class="skill-log">${logHtml}</div>
    </div>`;
  openModal('Копилка и навыки', body, 'goal');
}

/* ---------- 7. Workshop Craft Modal ---------- */
function openCraft(cid) {
  const c = CRAFTS.find(x => x.id === cid) || CRAFTS[0];
  const owned = state.ownedCrafts.includes(c.id);
  let body = `${itemArt(c.artClass, 'dialogart')}<h3 class="center">${esc(c.name)}</h3>`;
  if (owned) {
    body += `<p class="center small">${esc(c.ownedText)}. Уже украшает полянку ${esc(mascotGenitive())}!</p>${btn('close', 'Готово', 'primary full')}`;
  } else {
    body += `<p class="center">Стоимость: <b>${c.price}&nbsp;💎</b>. В твоей копилке: <b>${state.gems}&nbsp;💎</b>.</p>`;
    if (state.gems >= c.price) {
      body += btn('buyCraft', `Сложить за ${c.price} кристаллов`, 'primary full', attr('cid', c.id));
    } else {
      body += `<p class="center small">Ещё ${c.price - state.gems}&nbsp;💎 — и можно складывать!</p>${btn('goal', 'Как заработать кристаллы', 'secondary full')}`;
    }
  }
  openModal('Мастерская', body, 'craft');
}

/* ---------- 8. Animated Story-Video Lessons ---------- */
let lessonPlayer = { num: 0, frame: 0, playing: false, timerId: null };
function stopLessonTimer() {
  if (lessonPlayer.timerId) {
    clearTimeout(lessonPlayer.timerId);
    lessonPlayer.timerId = null;
  }
  lessonPlayer.playing = false;
}
function scheduleNextLessonFrame() {
  if (lessonPlayer.timerId) clearTimeout(lessonPlayer.timerId);
  if (!lessonPlayer.playing || modalView !== 'lesson') return;
  if (lessonPlayer.frame >= 2) {
    lessonPlayer.playing = false;
    renderLessonModalContent();
    return;
  }
  lessonPlayer.timerId = setTimeout(() => {
    if (!lessonPlayer.playing || modalView !== 'lesson') return;
    lessonPlayer.frame += 1;
    renderLessonModalContent();
    scheduleNextLessonFrame();
  }, 4800);
}
function renderLessonStage(l, frame) {
  let sky = '';
  let body = '';
  if (l.id === 0) {
    if (frame === 0) {
      body = `<div class="stage-cards">
        <div class="stage-card"><b>🎒 Рюкзак</b><span>Завтра утром</span></div>
        <div class="stage-actor">${mascotArt('')}</div>
        <div class="stage-card"><b>🎨 Открытка</b><span>В воскресенье</span></div>
      </div>`;
    } else if (frame === 1) {
      body = `<div class="stage-cards">
        <div class="stage-card focus"><b>🎒 Сначала</b><span>Нужно завтра!</span></div>
        <span class="stage-arrow">→</span>
        <div class="stage-card dim"><b>🎨 В другой день</b><span>В субботу</span></div>
      </div>`;
    } else {
      body = `<div class="stage-actor">${mascotArt('')}</div>`;
    }
  } else if (l.id === 1) {
    sky = 'sky-water';
    if (frame === 0) {
      body = `<div class="stage-wave"></div><div class="stage-actor">${itemArt('atlas boat')}</div>`;
    } else if (frame === 1) {
      body = `<div class="stage-wave"></div>
        <div class="stage-actor">${itemArt('atlas boat')}</div>
        <div class="stage-steps">
          <div class="stage-step">1. Корпус · 5 мин</div>
          <div class="stage-step">2. Парус</div>
          <div class="stage-step">3. Флаг</div>
        </div>`;
    } else {
      body = `<div class="stage-wave"></div><div class="stage-actor">${itemArt('atlas boat')}</div><div class="stage-card focus"><b>Шаг 1?</b><span>Выбери ниже</span></div>`;
    }
  } else if (l.id === 2) {
    sky = 'sky-sunset';
    if (frame === 0) {
      body = `<div class="stage-actor stage-lantern-glow">${itemArt('lantern')}</div><div class="stage-actor">${mascotArt('')}</div>`;
    } else if (frame === 1) {
      body = `<div class="stage-actor stage-lantern-glow">${itemArt('lantern')}</div><div class="stage-breath">Вдох<br>·<br>Выдох</div>`;
    } else {
      body = `<div class="stage-actor">${mascotArt('')}</div><div class="stage-card done-card"><b>Пауза 5 мин</b><span>Силы вернулись!</span></div>`;
    }
  } else {
    sky = 'sky-breeze';
    if (frame === 0) {
      body = `<div class="stage-balloon">${itemArt('balloon')}</div>`;
    } else if (frame === 1) {
      body = `<div class="stage-cards">
        <div class="stage-card done-card"><b>✓ Основа</b><span>Уже готова!</span></div>
        <span class="stage-arrow">→</span>
        <div class="stage-card focus"><b>Завтра</b><span>Докрасить</span></div>
      </div>`;
    } else {
      body = `<div class="stage-balloon">${itemArt('balloon')}</div><div class="stage-card done-card"><b>Гибкий план</b><span>Без тревоги</span></div>`;
    }
  }
  return `<div class="video-stage ${sky}">
    <span class="stage-top-pill"><i class="rec-dot"></i>Мини-урок · сцена ${frame + 1}/3</span>
    <span class="stage-sun"></span>
    <span class="stage-cloud"></span>
    <span class="stage-cloud c2"></span>
    ${body}
  </div>`;
}
function renderLessonModalContent() {
  const { num, frame, playing } = lessonPlayer;
  const l = LESSONS[num];
  if (!l) return;
  const frameText = l.frames[frame];
  const segs = [0, 1, 2].map(i => {
    const cls = i < frame ? 'past' : i === frame ? 'now' : '';
    return `<span class="vt-seg ${cls}"><i></i></span>`;
  }).join('');
  const dots = [0, 1, 2].map(i => btn('lessonFrame', String(i + 1), `vc-dot ${i === frame ? 'on' : ''}`, attr('num', num) + attr('frame', i) + ` aria-label="Сцена ${i + 1}"`)).join('');

  let body = `<div class="video-player ${playing ? '' : 'paused'}">
    ${renderLessonStage(l, frame)}
    <div class="video-sub">${esc(frameText)}</div>
    <div class="video-timeline">${segs}</div>
    <div class="video-controls">
      <div class="vc-left">
        ${btn('lessonPlayToggle', playing ? `${icon('pause')} Пауза` : `${icon('play')} Смотреть`, 'vc-btn')}
        ${btn('speak', `${icon('speaker')}Озвучить`, 'vc-btn', attr('text', frameText) + attr('clip', `l${num}_${frame}`))}
      </div>
      <div class="vc-dots">${dots}</div>
    </div>
  </div>`;

  if (frame < 2) {
    body += btn('lessonFrame', `Следующая сцена ${icon('arrow')}`, 'primary full', attr('num', num) + attr('frame', frame + 1));
  } else {
    body += `<p class="small" style="margin:2px 0 6px"><b>Вопрос по уроку:</b></p>
      <div class="stack">${l.choices.map((ch, idx) => btn('lessonAnswer', esc(ch.label), 'choice', attr('num', num) + attr('right', ch.right ? '1' : '0') + attr('idx', idx))).join('')}</div>`;
  }
  openModal(l.title, body, 'lesson');
}
function openLesson(num, frame = 0, autoPlay = false) {
  stopLessonTimer();
  const safeNum = clampInt(num, 0, LESSONS.length - 1, 0);
  const safeFrame = clampInt(frame, 0, 2, 0);
  const l = LESSONS[safeNum];
  if (!isLessonOpen(l)) {
    const hasRem = state.reminders.includes(safeNum);
    const sched = dayLabel(Math.min(6, l.scheduleOffset));
    const body = `${mascotArt('dialogart')}
      <p class="center">Этот урок откроется <b>${esc(sched)} в 16:00</b>.</p>
      <div class="stack">
        ${btn('remind', hasRem ? 'Напоминание добавлено ✓' : `${icon('bell')} Добавить напоминание в дневник`, 'secondary full', attr('num', safeNum))}
        ${btn('unlockDemoLesson', `${icon('play')} Открыть урок сейчас`, 'primary full', attr('num', safeNum))}
      </div>`;
    openModal(l.title, body, 'lesson');
    return;
  }
  lessonPlayer.num = safeNum;
  lessonPlayer.frame = safeFrame;
  lessonPlayer.playing = Boolean(autoPlay && safeFrame < 2);
  renderLessonModalContent();
  if (lessonPlayer.playing) scheduleNextLessonFrame();
  if (state.mascot.autoSpeak) speakText(l.frames[safeFrame], `l${safeNum}_${safeFrame}`);
}

/* ---------- 9. Proctoring Modal (Child View) ---------- */
function openProctorChild() {
  const p = state.proctor;
  const teacherMsg = p.teacherReply
    ? `<div class="talk" style="background:#e4f0f5;border-color:#adc9d6;margin-bottom:10px">
         <div class="talk-head">
           <b>Анна Петровна (педагог)</b>
           ${btn('speak', `${icon('speaker')}Озвучить`, 'speak-btn', attr('text', p.teacherReply))}
         </div>
         <p>${esc(p.teacherReply)}</p>
       </div>` : '';
  const statusBlock = p.approved
    ? `<p class="center"><b>Проверено! Педагог зачёл твой ответ (+5&nbsp;💎).</b></p>`
    : p.studentAnswer
    ? `<p class="small"><b>Твой отправленный ответ:</b> «${esc(p.studentAnswer)}» (${esc(p.answerTime)}). Педагог видит его в своём кабинете!</p>`
    : '';

  const body = `<div class="demo-frame">${itemArt('atlas boat')}<p class="small">Педагог на связи · <b>Анна Петровна</b></p></div>
    ${teacherMsg}
    <div class="frame-speak-row">
      <span class="small"><b>Задание по кадру:</b></span>
      ${btn('speak', `${icon('speaker')}Озвучить`, 'speak-btn', attr('text', p.question) + attr('clip', 'proctor_q'))}
    </div>
    <p style="font-size:14.5px;margin-top:0">${esc(p.question)}</p>
    ${statusBlock}
    <form id="proctorForm">
      <label class="field">Объясни своими словами (минимум 2 слова)
        <span class="input-with-mic">
          <input id="proctor-inp" name="answer" required minlength="10" maxlength="200" placeholder="Я думаю, сначала нужно…" value="${esc(p.studentAnswer)}">
          <button type="button" class="mic-btn" data-act="mic" data-target="proctor-inp" aria-label="Сказать голосом">${icon('mic')}</button>
        </span>
      </label>
      <div class="stack">
        <button type="submit" class="primary full">Отправить ответ педагогу</button>
        <div class="rowbuttons" style="margin-top:0">
          ${btn('askTeacherHelp', 'Попросить пояснение', 'secondary')}
          ${btn('switchToTeacher', 'Кабинет педагога →', 'secondary')}
        </div>
      </div>
    </form>`;
  openModal('Проверка с педагогом', body, 'proctor');
}

/* ---------- Helper to complete a task cleanly ---------- */
function completeTaskNow(t) {
  if (!t || t.done) return;
  stopTimerInterval();
  t.done = true;
  t.steps.forEach(s => { s.done = true; });
  if (!state.completedTaskIds.includes(t.id)) state.completedTaskIds.push(t.id);
  if (state.pausedSession && state.pausedSession.taskId === t.id) state.pausedSession = null;

  const tk = todayKey();
  const used = dailyRewardsUsed();
  let msg = 'Дело готово!';
  if (state.rewardedKeys.includes(`task:${t.id}`)) {
    msg = 'Дело готово!';
  } else if (used >= MAX_DAILY_TASK_REWARDS) {
    state.rewardedKeys.push(`task:${t.id}`);
    msg = `Дело готово! Лимит наград на сегодня (${MAX_DAILY_TASK_REWARDS}) достигнут`;
  } else {
    state.dailyTaskRewards[tk] = used + 1;
    awardOnce(`task:${t.id}`, 3, `Завершил «${t.name}»`);
    msg = 'Дело готово! +3 💎';
  }
  celebrate();
  persistAndRender();
  if (monthlyProgress() >= MONTHLY_TARGET && !state.claimed) openGoal();
  else { closeModal(); toast(msg); }
}

/* ---------- Keyboard polish ---------- */
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target && e.target.id === 'new-step-inp') {
    e.preventDefault();
    const addBtn = contents.querySelector('button[data-act="addStep"]');
    if (addBtn) addBtn.click();
  }
  if (e.key === 'Enter' && e.target && (e.target.id === 'onb-name-inp' || e.target.id === 'onb-mascot-name')) {
    e.preventDefault();
    const nextBtn = onbScreen && onbScreen.querySelector('button[data-act="onbNext"]');
    if (nextBtn) nextBtn.click();
  }
});

/* ---------- Event Delegation ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button[data-act]');
  if (!b || b.disabled) return;
  const d = b.dataset;
  const act = d.act;

  switch (act) {
    case 'overview':
    case 'single':
    case 'teacher':
      mode = act;
      renderAll();
      break;
    case 'nav':
      closeModal();
      activePage = clampInt(d.page, 0, PAGES.length - 1, 0);
      if (mode === 'teacher') mode = 'single';
      renderAll();
      window.scrollTo(0, 0);
      break;
    case 'close':
      closeModal();
      break;
    case 'day':
      selectedDay = clampInt(d.day, 0, 6, TODAY_IDX);
      renderAll();
      break;
    case 'speak':
      speakText(d.text || '', d.clip || '');
      break;
    case 'animalSound':
      playMascotChime(state.mascot.type);
      toast(`${mascotMeta().label} ${state.mascot.name}: ${mascotMeta().soundBtn}`);
      break;
    case 'mic':
      startVoiceInput(d.target, b);
      break;
    case 'mascotPicker':
      openMascotPicker();
      break;
    case 'chooseMascotType': {
      const m = MASCOTS[d.mtype];
      if (!m) break;
      const nameInp = contents.querySelector('#mascot-name-inp');
      const speakInp = contents.querySelector('#mascot-speak-inp');
      const oldDef = MASCOTS[state.mascot.type]?.defaultName;
      const typed = nameInp ? nameInp.value.trim() : state.mascot.name;
      const keepName = (typed && typed !== oldDef) ? typed : m.defaultName;
      state.mascot.type = m.id;
      state.mascot.theme = m.theme;
      state.mascot.name = keepName;
      persistAndRender();
      openMascotPicker(keepName, speakInp ? speakInp.checked : state.mascot.autoSpeak);
      break;
    }
    case 'chooseTheme': {
      if (!ALLOWED_THEMES.includes(d.theme)) break;
      const nameInp = contents.querySelector('#mascot-name-inp');
      const speakInp = contents.querySelector('#mascot-speak-inp');
      state.mascot.theme = d.theme;
      persistAndRender();
      openMascotPicker(nameInp ? nameInp.value : null, speakInp ? speakInp.checked : null);
      break;
    }
    case 'openOnboarding':
      closeModal();
      onboardingStep = 1;
      onboardingError = '';
      mode = 'onboarding';
      renderAll();
      window.scrollTo(0, 0);
      break;
    case 'onbSkip':
      state.profile.onboardingDone = true;
      mode = 'overview';
      onboardingError = '';
      persistAndRender();
      toast('Анкету можно пройти позже через кнопку «Анкета»');
      break;
    case 'onbBack':
      onboardingError = '';
      if (onboardingStep > 1) onboardingStep -= 1;
      renderAll();
      break;
    case 'onbGrade': {
      const inp = onbScreen && onbScreen.querySelector('#onb-name-inp');
      if (inp) state.profile.childName = inp.value.trim().slice(0, 24);
      state.profile.grade = clampInt(d.grade, 1, 4, 2);
      if (state.profile.grade === 1) state.mascot.autoSpeak = true;
      renderAll();
      break;
    }
    case 'onbBlocker': {
      const bid = d.bid;
      if (!ONB_BLOCKERS.some(x => x.id === bid)) break;
      const list = state.profile.blockers;
      if (list.includes(bid)) {
        if (list.length > 1) state.profile.blockers = list.filter(x => x !== bid);
      } else {
        state.profile.blockers = [...list, bid];
      }
      renderAll();
      break;
    }
    case 'onbTime':
      if (ONB_TIMES.some(x => x.id === d.tid)) {
        state.profile.bestTime = d.tid;
        renderAll();
      }
      break;
    case 'onbInterest': {
      const iid = d.iid;
      if (!ONB_INTERESTS.some(x => x.id === iid)) break;
      const list = state.profile.interests;
      if (list.includes(iid)) {
        state.profile.interests = list.filter(x => x !== iid);
      } else {
        state.profile.interests = [...list, iid];
      }
      onboardingError = '';
      renderAll();
      break;
    }
    case 'onbMascot': {
      const m = MASCOTS[d.mtype];
      if (!m) break;
      const mInp = onbScreen && onbScreen.querySelector('#onb-mascot-name');
      const oldDef = MASCOTS[state.mascot.type]?.defaultName;
      const typed = mInp ? mInp.value.trim() : state.mascot.name;
      state.mascot.type = m.id;
      state.mascot.theme = m.theme;
      state.mascot.name = (typed && typed !== oldDef) ? typed : m.defaultName;
      renderAll();
      break;
    }
    case 'onbTheme': {
      if (!ALLOWED_THEMES.includes(d.theme)) break;
      const mInp = onbScreen && onbScreen.querySelector('#onb-mascot-name');
      if (mInp && mInp.value.trim()) state.mascot.name = mInp.value.trim().slice(0, 18);
      state.mascot.theme = d.theme;
      renderAll();
      break;
    }
    case 'onbNext': {
      if (onboardingStep === 1) {
        const inp = onbScreen && onbScreen.querySelector('#onb-name-inp');
        const val = inp ? inp.value.trim().replace(/\s+/g, ' ') : state.profile.childName;
        if (!hasMeaningfulText(val, 2, 2)) {
          onboardingError = 'Напиши своё имя (минимум 2 буквы) — так маскот сможет обращаться к тебе!';
          renderAll();
          const ni = onbScreen && onbScreen.querySelector('#onb-name-inp');
          if (ni) ni.focus();
          break;
        }
        state.profile.childName = val.slice(0, 24);
        onboardingError = '';
        onboardingStep = 2;
        saveState();
        renderAll();
      } else if (onboardingStep === 2) {
        onboardingError = '';
        onboardingStep = 3;
        saveState();
        renderAll();
      } else if (onboardingStep === 3) {
        if (!state.profile.interests.length) {
          onboardingError = 'Выбери хотя бы одно любимое занятие для отдыха!';
          renderAll();
          break;
        }
        onboardingError = '';
        onboardingStep = 4;
        saveState();
        renderAll();
      } else {
        const mInp = onbScreen && onbScreen.querySelector('#onb-mascot-name');
        const nm = mInp ? mInp.value.trim() : state.mascot.name;
        if (hasMeaningfulText(nm, 2, 1)) state.mascot.name = nm.slice(0, 18);
        finishOnboarding();
      }
      break;
    }
    case 'resetDemo':
      stopTimerInterval();
      state = makeSeed();
      state.profile.onboardingDone = true;
      mode = 'overview';
      selectedDay = TODAY_IDX;
      persistAndRender();
      toast('Данные сброшены');
      break;
    case 'buddy':
      openBuddy();
      break;
    case 'ask':
      openBuddy(d.q || '');
      break;
    case 'pickFirstTask': {
      const t = state.tasks.find(x => x.id === d.id && !x.done);
      if (t) {
        t.group = 0;
        t.day = TODAY_IDX;
        persistAndRender();
        openBuddy('', `Отличный выбор! «${t.name}» теперь в «Сначала» на сегодня. Начнём?`);
      }
      break;
    }
    case 'autoSplit': {
      const t = state.tasks.find(x => x.id === d.id && !x.done);
      if (!t) break;
      if (t.steps.length >= 2) {
        startFocusTimer(t.id);
        break;
      }
      const suggestions = [
        `Подготовить всё для «${t.name}» (2 мин)`,
        'Сделать маленькую первую часть (5 мин)',
        'Отметить результат и отдохнуть'
      ];
      suggestions.forEach(txt => {
        if (t.steps.length < MAX_STEPS_PER_TASK && !t.steps.some(s => s.text.toLowerCase() === txt.toLowerCase())) {
          t.steps.push({ id: uid('auto'), text: txt, done: false });
        }
      });
      if (awardOnce(`split:${t.id}`, 2, `Разбил «${t.name}» на шаги`)) {
        toast('+2 💎 за умение планировать!');
      }
      persistAndRender();
      startFocusTimer(t.id);
      break;
    }
    case 'startBreakOnly':
      startFocusTimer(null, false, true);
      break;
    case 'start':
      startFocusTimer(d.id);
      break;
    case 'resume':
      if (state.pausedSession) startFocusTimer(state.pausedSession.taskId, true, false);
      break;
    case 'toggleTimer':
      if (timerState.running) {
        stopTimerInterval();
      } else {
        if (timerState.leftSec <= 0) timerState.leftSec = timerState.totalSec;
        timerState.running = true;
        timerState.intervalId = setInterval(tickTimer, 1000);
      }
      updateTimerDigits();
      break;
    case 'setTimerMin': {
      const m = timerState.isBreak ? clampInt(d.min, 1, 15, 2) : clampInt(d.min, 1, 60, 10);
      stopTimerInterval();
      timerState.totalSec = m * 60;
      timerState.leftSec = m * 60;
      renderTimerModal();
      break;
    }
    case 'switchBreak':
      stopTimerInterval();
      state.pausedSession = {
        taskId: timerState.taskId,
        totalSec: timerState.totalSec,
        leftSec: timerState.leftSec,
        pausedAtMs: Date.now()
      };
      timerState.isBreak = true;
      timerState.totalSec = 120;
      timerState.leftSec = 120;
      timerState.breakStartedAtMs = Date.now();
      persistAndRender();
      renderTimerModal();
      break;
    case 'returnFromBreak':
      if (state.pausedSession) startFocusTimer(state.pausedSession.taskId, true, false);
      break;
    case 'savePauseLater':
      stopTimerInterval();
      if (timerState.taskId) {
        state.pausedSession = {
          taskId: timerState.taskId,
          totalSec: timerState.totalSec,
          leftSec: timerState.leftSec,
          pausedAtMs: Date.now()
        };
        persistAndRender();
        toast('Сохранил паузу — вернёмся позже');
      }
      closeModal();
      break;
    case 'finishRequest': {
      const t = state.tasks.find(x => x.id === d.id && !x.done);
      if (!t) break;
      const engaged = timerState.elapsedFocusSec >= MIN_FOCUS_NO_CONFIRM_SEC || t.steps.some(s => s.done);
      if (!engaged) {
        stopTimerInterval();
        openHonestConfirm(t);
      } else {
        completeTaskNow(t);
      }
      break;
    }
    case 'finishConfirmed':
    case 'finish': {
      const t = state.tasks.find(x => x.id === d.id && !x.done);
      if (t) completeTaskNow(t);
      break;
    }
    case 'toggleStep': {
      const t = state.tasks.find(x => x.id === d.tid && !x.done);
      const s = t && t.steps.find(x => x.id === d.sid);
      if (s) {
        s.done = !s.done;
        persistAndRender();
        renderTimerModal();
      }
      break;
    }
    case 'toggleStepEditor': {
      const t = state.tasks.find(x => x.id === d.tid && !x.done);
      const s = t && t.steps.find(x => x.id === d.sid);
      if (s) {
        s.done = !s.done;
        persistAndRender();
        openTaskEditor(t);
      }
      break;
    }
    case 'addStep': {
      const t = state.tasks.find(x => x.id === d.tid && !x.done);
      const inp = contents.querySelector('#new-step-inp');
      const txt = inp ? inp.value.trim().replace(/\s+/g, ' ') : '';
      if (!t) break;
      if (!hasMeaningfulText(txt, 3, 2)) {
        toast('Напиши понятный шаг (минимум 3 символа)');
        if (inp) inp.focus();
        break;
      }
      if (t.steps.length >= MAX_STEPS_PER_TASK) {
        toast(`Достаточно шагов (максимум ${MAX_STEPS_PER_TASK})`);
        break;
      }
      if (t.steps.some(s => s.text.toLowerCase() === txt.toLowerCase())) {
        toast('Такой шаг уже есть в списке');
        break;
      }
      t.steps.push({ id: uid('st'), text: txt, done: false });
      if (t.steps.length >= 2 && awardOnce(`split:${t.id}`, 2, `Разбил «${t.name}» на шаги`)) {
        toast('+2 💎 за планирование шагов!');
      }
      persistAndRender();
      openTaskEditor(t, true);
      break;
    }
    case 'delStep': {
      const t = state.tasks.find(x => x.id === d.tid && !x.done);
      if (!t) break;
      t.steps = t.steps.filter(x => x.id !== d.sid);
      persistAndRender();
      openTaskEditor(t);
      break;
    }
    case 'addTask':
      openTaskEditor();
      break;
    case 'edit': {
      const t = state.tasks.find(x => x.id === d.id);
      if (t) openTaskEditor(t);
      break;
    }
    case 'quickSplit': {
      const t = state.tasks.find(x => x.id === d.id && !x.done);
      if (t) openTaskEditor(t, true);
      break;
    }
    case 'pickIcon': {
      if (!ALLOWED_ICON_IDS.includes(d.icon)) break;
      const hidden = contents.querySelector('#task-icon-val');
      if (hidden) hidden.value = d.icon;
      contents.querySelectorAll('.icon-opt').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.icon === d.icon)));
      break;
    }
    case 'moveTask': {
      const t = state.tasks.find(x => x.id === d.id && !x.done);
      if (!t) break;
      const dir = Number(d.dir) < 0 ? -1 : 1;
      const next = clampInt(t.group + dir, 0, 2, t.group);
      if (next === t.group) break;
      t.group = next;
      persistAndRender();
      toast(`Перемещено в «${GROUPS[next]}»`);
      break;
    }
    case 'postponeTask': {
      const t = state.tasks.find(x => x.id === d.id && !x.done);
      if (!t || t.day >= 6) {
        toast('Это уже последний день недели');
        break;
      }
      t.day = t.day + 1;
      t.group = 2;
      if (state.pausedSession && state.pausedSession.taskId === t.id) state.pausedSession = null;
      const got = awardOnce(`postpone:${t.id}`, 1, `Осознанно перенёс «${t.name}»`);
      persistAndRender();
      closeModal();
      toast(got ? `Перенесено на ${dayLabel(t.day)} · +1 💎` : `Перенесено на ${dayLabel(t.day)}`);
      break;
    }
    case 'deleteTask':
      state.tasks = state.tasks.filter(x => x.id !== d.id);
      if (state.pausedSession && state.pausedSession.taskId === d.id) state.pausedSession = null;
      persistAndRender();
      closeModal();
      toast('Дело удалено');
      break;
    case 'tracker':
      openTracker();
      break;
    case 'habit': {
      const h = state.habits.find(x => x.id === d.id);
      const day = Number(d.day);
      if (!h || !Number.isInteger(day) || day < 0 || day > TODAY_IDX) break;
      const had = h.marks.includes(day);
      h.marks = had ? h.marks.filter(x => x !== day) : [...h.marks, day];
      let msg = had ? 'Отметка снята' : 'Привычка отмечена!';
      if (!had && day === TODAY_IDX) {
        if (awardOnce(`habit:${h.id}:${todayKey()}`, 1, `Привычка: ${h.name}`)) {
          msg = 'Привычка отмечена · +1 💎';
        }
      }
      persistAndRender();
      if (modalView === 'tracker') openTracker();
      else toast(msg);
      break;
    }
    case 'newHabit':
      if (state.habits.length >= MAX_HABITS) {
        toast(`Можно вести до ${MAX_HABITS} привычек одновременно`);
        break;
      }
      openModal('Своя привычка', `<form id="habitForm">
        <label class="field">Что хочешь повторять?
          <input required minlength="3" maxlength="45" name="name" placeholder="Например, полить цветы">
        </label>
        <button class="primary full" type="submit">Добавить в трекер</button>
      </form>`, 'newHabit');
      break;
    case 'delHabit':
      if (state.habits.length <= 1) break;
      state.habits = state.habits.filter(x => x.id !== d.id);
      persistAndRender();
      openTracker();
      break;
    case 'goal':
      openGoal();
      break;
    case 'claim':
      if (!state.claimed && monthlyProgress() >= MONTHLY_TARGET) {
        state.claimed = true;
        awardOnce('monthly:claim', MONTHLY_BONUS, 'Цель месяца выполнена!');
        celebrate();
        persistAndRender();
        openGoal();
      }
      break;
    case 'craft':
      openCraft(d.cid);
      break;
    case 'buyCraft': {
      const c = CRAFTS.find(x => x.id === d.cid);
      if (c && !state.ownedCrafts.includes(c.id) && state.gems >= c.price) {
        state.gems = clampInt(state.gems - c.price, 0, 999, 0);
        state.ownedCrafts.push(c.id);
        celebrate();
        persistAndRender();
        openCraft(c.id);
        toast(`${c.name} теперь на полянке!`);
      }
      break;
    }
    case 'lesson':
      openLesson(Number(d.num), 0, true);
      break;
    case 'lessonFrame':
      openLesson(Number(d.num), Number(d.frame), false);
      break;
    case 'lessonPlayToggle':
      if (lessonPlayer.playing) {
        stopLessonTimer();
      } else {
        if (lessonPlayer.frame >= 2) lessonPlayer.frame = 0;
        lessonPlayer.playing = true;
        scheduleNextLessonFrame();
      }
      renderLessonModalContent();
      break;
    case 'unlockDemoLesson': {
      const num = clampInt(d.num, 0, LESSONS.length - 1, 0);
      if (!state.demoUnlockedLessons.includes(num)) state.demoUnlockedLessons.push(num);
      persistAndRender();
      openLesson(num, 0, true);
      break;
    }
    case 'remind': {
      const num = clampInt(d.num, 0, LESSONS.length - 1, 0);
      if (!state.reminders.includes(num)) state.reminders.push(num);
      persistAndRender();
      openLesson(num, 0);
      toast('Напоминание добавлено в дневник');
      break;
    }
    case 'lessonAnswer': {
      const num = Number(d.num);
      const l = LESSONS[num];
      if (!l || !isLessonOpen(l)) break;
      const right = d.right === '1';
      if (right && !state.completedLessons.includes(num)) {
        state.completedLessons.push(num);
        awardOnce(`lesson:${num}`, 4, `Прошёл урок «${l.title}»`);
        celebrate();
        persistAndRender();
      }
      openModal(
        right ? 'Получилось!' : 'Посмотрим ещё раз',
        `${mascotArt('dialogart')}
         ${mascotTalkBox(right ? l.rightMsg : l.wrongMsg)}
         <div class="rowbuttons">
           ${right ? btn('close', 'К урокам', 'primary') : btn('lessonFrame', 'К истории', 'primary', attr('num', num) + attr('frame', 0))}
         </div>`,
        'lessonResult'
      );
      break;
    }
    case 'test':
    case 'openProctorChild':
      if (mode === 'teacher') { mode = 'single'; activePage = 2; renderAll(); }
      openProctorChild();
      break;
    case 'askTeacherHelp':
      state.proctor.helpRequested = true;
      state.proctor.status = 'help';
      persistAndRender();
      toast('Педагог увидел просьбу о помощи');
      openProctorChild();
      break;
    case 'switchToTeacher':
      closeModal();
      mode = 'teacher';
      renderAll();
      break;
    case 'approveProctor':
      if (!canApproveProctor()) {
        toast('Сначала нужен развёрнутый ответ ученика (от 10 символов)');
        break;
      }
      state.proctor.approved = true;
      state.proctor.helpRequested = false;
      state.proctor.status = 'approved';
      awardOnce('proctor:approved', 5, 'Проверка с педагогом зачтена');
      celebrate();
      persistAndRender();
      toast('Ответ зачтён · ученику начислено +5 💎');
      break;
  }
});

document.addEventListener('submit', e => {
  const f = e.target;
  e.preventDefault();
  const fd = new FormData(f);

  if (f.id === 'buddyChatForm') {
    const q = String(fd.get('q') || '').trim();
    if (q) smartMascotReply(q);
    return;
  }
  if (f.id === 'mascotForm') {
    const rawName = String(fd.get('name') || '').trim();
    if (!hasMeaningfulText(rawName, 2, 1)) {
      toast('Имя маскота — минимум 2 символа');
      return;
    }
    state.mascot.name = rawName.slice(0, 18);
    state.mascot.autoSpeak = fd.get('autoSpeak') === 'on';
    state.mascot.voiceName = String(fd.get('voiceName') || '').slice(0, 80);
    persistAndRender();
    closeModal();
    toast(`Теперь с тобой ${state.mascot.name}!`);
    return;
  }
  if (f.id === 'taskForm') {
    const name = String(fd.get('name') || '').trim().replace(/\s+/g, ' ');
    if (!hasMeaningfulText(name, 3, 2)) {
      toast('Напиши понятное название дела (от 3 символов)');
      return;
    }
    const old = state.tasks.find(x => x.id === f.dataset.id);
    const activeCount = state.tasks.filter(x => !x.done).length;
    if (!old && activeCount >= MAX_ACTIVE_TASKS) {
      toast(`В дневнике уже ${MAX_ACTIVE_TASKS} дел — сначала заверши часть`);
      return;
    }
    const day = old && old.done ? old.day : clampInt(fd.get('day'), 0, 6, selectedDay);
    const group = old && old.done ? old.group : clampInt(fd.get('group'), 0, 2, 0);
    const dup = state.tasks.some(x => x.id !== (old && old.id) && !x.done && x.day === day && x.name.toLowerCase() === name.toLowerCase());
    if (dup) {
      toast('Такое дело на этот день уже есть');
      return;
    }
    const ic = String(fd.get('icon') || 'page');
    const fields = {
      name,
      icon: ALLOWED_ICON_IDS.includes(ic) ? ic : 'page',
      day,
      group,
      minutes: clampInt(fd.get('minutes'), 1, 180, 10),
      reason: String(fd.get('reason') || '').trim().slice(0, 90)
    };
    if (old) Object.assign(old, fields);
    else state.tasks.push({ ...fields, id: uid('t'), hint: fields.reason || 'Мой план на день', done: false, steps: [] });
    selectedDay = fields.day;
    persistAndRender();
    closeModal();
    toast('Дело сохранено в дневнике');
    return;
  }
  if (f.id === 'habitForm') {
    const name = String(fd.get('name') || '').trim().replace(/\s+/g, ' ');
    if (!hasMeaningfulText(name, 3, 2)) {
      toast('Напиши понятную привычку (от 3 символов)');
      return;
    }
    if (state.habits.some(h => h.name.toLowerCase() === name.toLowerCase())) {
      toast('Такая привычка уже есть');
      return;
    }
    if (state.habits.length >= MAX_HABITS) {
      toast(`Максимум ${MAX_HABITS} привычек`);
      return;
    }
    state.habits.push({ id: uid('h'), name, icon: 'leaf', color: 'green', marks: [] });
    persistAndRender();
    openTracker();
    return;
  }
  if (f.id === 'proctorForm') {
    const ans = String(fd.get('answer') || '').trim().replace(/\s+/g, ' ');
    const words = ans.split(' ').filter(w => w.length >= 2);
    if (!hasMeaningfulText(ans, MIN_PROCTOR_LEN, 4) || words.length < 2) {
      toast('Напиши хотя бы 2 слова, чтобы объяснить свой выбор');
      return;
    }
    const now = new Date();
    state.proctor.studentAnswer = ans;
    state.proctor.answerTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    state.proctor.helpRequested = false;
    state.proctor.status = state.proctor.approved ? 'approved' : 'answered';
    persistAndRender();
    toast('Ответ отправлен в кабинет педагога!');
    openProctorChild();
    return;
  }
  if (f.id === 'teacherReplyForm') {
    const r = String(fd.get('reply') || '').trim();
    state.proctor.teacherReply = r;
    state.proctor.helpRequested = false;
    persistAndRender();
    toast(r ? 'Уточнение отправлено ученику!' : 'Уточнение очищено');
    return;
  }
  if (f.id === 'teacherAssignForm') {
    const student = String(fd.get('student') || 'current');
    const title = String(fd.get('title') || '').trim().replace(/\s+/g, ' ');
    if (!hasMeaningfulText(title, 3, 2)) {
      toast('Напиши понятное задание (от 3 символов)');
      return;
    }
    const day = clampInt(fd.get('day'), 0, 6, TODAY_IDX);
    const group = clampInt(fd.get('group'), 0, 2, 0);
    const minutes = clampInt(fd.get('minutes'), 1, 180, 15);
    const isCurrent = student === 'current';
    if (isCurrent) {
      state.tasks.unshift({
        id: uid('tt'),
        name: title,
        hint: 'Задание от педагога',
        reason: 'Выдано в кабинете педагога',
        minutes,
        group,
        day,
        icon: 'star',
        done: false,
        steps: []
      });
    }
    const displayName = isCurrent ? (state.profile.childName || 'Даня Б.') : student;
    state.classAssignments.unshift({ id: uid('ca'), student: displayName, title, day, minutes, isCurrent });
    if (state.classAssignments.length > 20) state.classAssignments.length = 20;
    selectedDay = day;
    persistAndRender();
    toast(isCurrent ? `Задание сразу появилось у ${displayName}!` : `Задание отправлено: ${displayName}`);
    return;
  }
});

dlg.addEventListener('click', e => {
  if (e.target === dlg) {
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeModal();
  }
});
dlg.addEventListener('close', () => {
  stopTimerInterval();
  stopLessonTimer();
  stopAnimalSound();
  stopVoice();
  modalView = null;
});

renderAll();
