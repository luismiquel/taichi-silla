import {
  CompletedSession,
  PersonalPlan,
  ProgramProgress,
  TextSizePreference,
  ZenAudioPreferences,
} from '../types/taichi';
import { VALID_CATEGORY_IDS } from './categoriesMeta';

const KEYS = {
  PLAN: 'taichi_silla_plan_v3',
  SESSIONS: 'taichi_silla_sessions_v3',
  TEXT_SIZE: 'taichi_silla_text_size_v3',
  VOICE_ENABLED: 'taichi_silla_voice_enabled_v3',
  ZEN_AUDIO: 'taichi_silla_zen_audio_v1',
  FAVORITES: 'taichi_silla_favorites_v1',
  PROGRAM: 'taichi_silla_program_v1',
};

export function loadSavedPlan(): PersonalPlan | null {
  try {
    const raw = localStorage.getItem(KEYS.PLAN);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersonalPlan;
    if (
      !parsed ||
      !Array.isArray(parsed.exercises) ||
      parsed.exercises.length === 0 ||
      !parsed.exercises[0]?.svgPose ||
      !parsed.exercises.every(
        (ex) => ex && typeof ex.category === 'string' && VALID_CATEGORY_IDS.has(ex.category)
      )
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function savePersonalPlan(plan: PersonalPlan): void {
  try {
    localStorage.setItem(KEYS.PLAN, JSON.stringify(plan));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCompletedSessions(): CompletedSession[] {
  try {
    const raw = localStorage.getItem(KEYS.SESSIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CompletedSession[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCompletedSession(session: CompletedSession): CompletedSession[] {
  const existing = loadCompletedSessions();
  const updated = [session, ...existing];
  try {
    localStorage.setItem(KEYS.SESSIONS, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function clearCompletedSessions(): void {
  try {
    localStorage.removeItem(KEYS.SESSIONS);
  } catch {
    // Ignore
  }
}

export function loadTextSizePreference(): TextSizePreference {
  try {
    const raw = localStorage.getItem(KEYS.TEXT_SIZE);
    if (raw === 'normal' || raw === 'large' || raw === 'xlarge') {
      return raw;
    }
  } catch {
    // Ignore
  }
  return 'normal';
}

export function saveTextSizePreference(size: TextSizePreference): void {
  try {
    localStorage.setItem(KEYS.TEXT_SIZE, size);
  } catch {
    // Ignore
  }
}

export function loadVoicePreference(): boolean {
  try {
    const raw = localStorage.getItem(KEYS.VOICE_ENABLED);
    if (raw === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

export function saveVoicePreference(enabled: boolean): void {
  try {
    localStorage.setItem(KEYS.VOICE_ENABLED, String(enabled));
  } catch {
    // Ignore
  }
}

const DEFAULT_ZEN_AUDIO: ZenAudioPreferences = {
  bowlEnabled: true,
  ambientEnabled: false,
  ambientMode: 'drone',
};

export function loadZenAudioPreferences(): ZenAudioPreferences {
  try {
    const raw = localStorage.getItem(KEYS.ZEN_AUDIO);
    if (!raw) return DEFAULT_ZEN_AUDIO;
    const parsed = JSON.parse(raw) as Partial<ZenAudioPreferences>;
    return {
      bowlEnabled:
        typeof parsed.bowlEnabled === 'boolean' ? parsed.bowlEnabled : true,
      ambientEnabled:
        typeof parsed.ambientEnabled === 'boolean' ? parsed.ambientEnabled : false,
      ambientMode: parsed.ambientMode === 'rain' ? 'rain' : 'drone',
    };
  } catch {
    return DEFAULT_ZEN_AUDIO;
  }
}

export function saveZenAudioPreferences(prefs: ZenAudioPreferences): void {
  try {
    localStorage.setItem(KEYS.ZEN_AUDIO, JSON.stringify(prefs));
  } catch {
    // Ignore
  }
}

export function loadFavoriteIds(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.FAVORITES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

export function saveFavoriteIds(ids: string[]): void {
  try {
    localStorage.setItem(KEYS.FAVORITES, JSON.stringify(ids));
  } catch {
    // Ignore
  }
}

const DEFAULT_PROGRAM_PROGRESS: ProgramProgress = {
  activeProgram: 7,
  completedDays: {
    7: [],
    21: [],
  },
  completedAt: {},
  userName: '',
};

export function loadProgramProgress(): ProgramProgress {
  try {
    const raw = localStorage.getItem(KEYS.PROGRAM);
    if (!raw) return DEFAULT_PROGRAM_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgramProgress>;
    return {
      activeProgram: parsed.activeProgram === 21 ? 21 : 7,
      completedDays: {
        7: Array.isArray(parsed.completedDays?.[7])
          ? parsed.completedDays[7].filter((n) => typeof n === 'number' && n >= 1 && n <= 7)
          : [],
        21: Array.isArray(parsed.completedDays?.[21])
          ? parsed.completedDays[21].filter((n) => typeof n === 'number' && n >= 1 && n <= 21)
          : [],
      },
      completedAt: {
        7: typeof parsed.completedAt?.[7] === 'string' ? parsed.completedAt[7] : undefined,
        21: typeof parsed.completedAt?.[21] === 'string' ? parsed.completedAt[21] : undefined,
      },
      userName: typeof parsed.userName === 'string' ? parsed.userName : '',
    };
  } catch {
    return DEFAULT_PROGRAM_PROGRESS;
  }
}

export function saveProgramProgress(progress: ProgramProgress): void {
  try {
    localStorage.setItem(KEYS.PROGRAM, JSON.stringify(progress));
  } catch {
    // Ignore
  }
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateProgressStats(sessions: CompletedSession[]): {
  currentStreak: number;
  practicedToday: boolean;
  totalSessions: number;
  totalMinutes: number;
  last7Days: {
    key: string;
    weekday: string;
    dayNum: number;
    completed: boolean;
    isToday: boolean;
  }[];
} {
  const uniqueDays = new Set<string>();
  let totalSeconds = 0;

  for (const s of sessions) {
    totalSeconds += s.durationSeconds;
    const d = new Date(s.completedAt);
    if (!Number.isNaN(d.getTime())) {
      uniqueDays.add(toLocalDateKey(d));
    }
  }

  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const todayKey = toLocalDateKey(today);
  const practicedToday = uniqueDays.has(todayKey);

  let currentStreak = 0;
  const cursor = new Date(today);
  if (!practicedToday) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (uniqueDays.has(toLocalDateKey(cursor))) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  const weekdayFormatter = new Intl.DateTimeFormat('es-ES', { weekday: 'short' });
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(today);
    day.setDate(today.getDate() - i);
    const key = toLocalDateKey(day);
    const raw = weekdayFormatter.format(day).replace('.', '');
    const weekday = raw.charAt(0).toUpperCase() + raw.slice(1, 3);
    last7Days.push({
      key,
      weekday,
      dayNum: day.getDate(),
      completed: uniqueDays.has(key),
      isToday: key === todayKey,
    });
  }

  return {
    currentStreak,
    practicedToday,
    totalSessions: sessions.length,
    totalMinutes: Math.round(totalSeconds / 60),
    last7Days,
  };
}
