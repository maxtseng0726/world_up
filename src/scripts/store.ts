import { reactive } from "vue";

export interface BestScore {
  score: number;
  total: number;
}

interface StoreData {
  dailyGoal: number;
  today: string;
  todaySeconds: number;
  studyDays: string[];
  knownWords: string[];
  bestScores: Record<number, BestScore>;
}

const STORAGE_KEY = "world-up-v1";

function getToday(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function loadData(): StoreData {
  const today = getToday();

  const defaults: StoreData = {
    dailyGoal: 30,
    today,
    todaySeconds: 0,
    studyDays: [],
    knownWords: [],
    bestScores: {},
  };

  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return defaults;

    const data = JSON.parse(saved);

    return {
      ...defaults,
      ...data,
      today,
      todaySeconds:
          data.today === today
              ? Math.max(0, Number(data.todaySeconds) || 0)
              : 0,
      studyDays: Array.isArray(data.studyDays)
          ? data.studyDays
          : [],
      knownWords: Array.isArray(data.knownWords)
          ? data.knownWords
          : [],
      bestScores: data.bestScores || {},
    };
  } catch {
    return defaults;
  }
}

const state = reactive<StoreData>(loadData());

function save() {
  try {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(state)
    );
  } catch (error) {
    console.error("Failed to save learning data:", error);
  }
}

function syncToday() {
  const today = getToday();

  if (state.today !== today) {
    state.today = today;
    state.todaySeconds = 0;
    save();
  }
}

export const userStore = {
  get dailyGoal() {
    return state.dailyGoal;
  },

  get todaySeconds() {
    syncToday();
    return state.todaySeconds;
  },

  get knownWords() {
    return state.knownWords;
  },

  get studyDays() {
    return state.studyDays;
  },

  get bestScores() {
    return state.bestScores;
  },

  setGoal(minutes: string | number) {
    const value = Number(minutes);

    if (!Number.isFinite(value)) return;

    state.dailyGoal = Math.min(
        180,
        Math.max(5, value)
    );

    save();
  },

  addStudySeconds(seconds = 1) {
    syncToday();

    state.todaySeconds += seconds;

    if (!state.studyDays.includes(state.today)) {
      state.studyDays.push(state.today);
    }

    save();
  },

  isKnown(word: string): boolean {
    return state.knownWords.includes(word);
  },

  setKnown(word: string, known: boolean) {
    if (known && !state.knownWords.includes(word)) {
      state.knownWords.push(word);
    } else if (!known) {
      state.knownWords = state.knownWords.filter(
          item => item !== word
      );
    }

    save();
  },

  getBest(level: number): BestScore | null {
    return state.bestScores[level] ?? null;
  },

  setBest(level: number, score: number, total: number) {
    const current = state.bestScores[level];

    if (!current || score > current.score) {
      state.bestScores[level] = { score, total };
      save();
    }
  },

  getStreak(): number {
    const days = new Set(state.studyDays);

    const date = new Date();

    // 如果今天還沒讀書，從昨天開始計算
    if (!days.has(getToday())) {
      date.setDate(date.getDate() - 1);
    }

    let streak = 0;

    while (true) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      const key = `${y}-${m}-${d}`;

      if (!days.has(key)) break;

      streak++;
      date.setDate(date.getDate() - 1);
    }

    return streak;
  },

  getProgress(): number {
    syncToday();

    if (state.dailyGoal <= 0) return 0;

    return Math.min(
        100,
        (state.todaySeconds / (state.dailyGoal * 60)) * 100
    );
  },

  getRemainingMinutes(): number {
    syncToday();

    return Math.max(
        0,
        Math.ceil(
            (state.dailyGoal * 60 - state.todaySeconds) / 60
        )
    );
  },

  save,
};
