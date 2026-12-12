import {
  CompletedSession,
  CustomRoutine,
  DailyReminderPreference,
  PersonalPlan,
  ProgramProgress,
  StiffnessLevel,
  TextSizePreference,
  VisualTheme,
  WellnessCheckRecord,
  WellnessMood,
  WellnessSnapshot,
  ZenAudioPreferences,
} from '../types/taichi';
import { VALID_CATEGORY_IDS } from './categoriesMeta';

const KEYS = {
  PLAN: 'taichi_silla_plan_v3',
  SESSIONS: 'taichi_silla_sessions_v3',
  TEXT_SIZE: 'taichi_silla_text_size_v3',
  THEME: 'taichi_silla_theme_v1',
  VOICE_ENABLED: 'taichi_silla_voice_enabled_v3',
  HANDS_FREE: 'taichi_silla_hands_free_v1',
  ZEN_AUDIO: 'taichi_silla_zen_audio_v1',
  FAVORITES: 'taichi_silla_favorites_v1',
  PROGRAM: 'taichi_silla_program_v1',
  WELLNESS: 'taichi_silla_wellness_v1',
  CUSTOM_ROUTINES: 'taichi_silla_custom_routines_v1',
  DAILY_REMINDER: 'taichi_silla_daily_reminder_v1',
  SVG_ANIMATION: 'taichi_silla_svg_animation_v1',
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

export function loadHandsFreePreference(voiceEnabledDefault = true): boolean {
  try {
    const raw = localStorage.getItem(KEYS.HANDS_FREE);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return voiceEnabledDefault;
  } catch {
    return voiceEnabledDefault;
  }
}

export function saveHandsFreePreference(enabled: boolean): void {
  try {
    localStorage.setItem(KEYS.HANDS_FREE, String(enabled));
  } catch {
    // Ignore
  }
}

const DEFAULT_ZEN_AUDIO: ZenAudioPreferences = {
  bowlEnabled: true,
  ambientEnabled: false,
  ambientMode: 'drone',
};

function sanitizeAmbientMode(
  mode: unknown
): ZenAudioPreferences['ambientMode'] {
  if (
    mode === 'drone' ||
    mode === 'rain' ||
    mode === 'stream' ||
    mode === 'bamboo'
  ) {
    return mode;
  }
  return 'drone';
}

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
      ambientMode: sanitizeAmbientMode(parsed.ambientMode),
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

export function loadThemePreference(): VisualTheme {
  try {
    const raw = localStorage.getItem(KEYS.THEME);
    if (raw === 'calido' || raw === 'nocturno' || raw === 'contraste') {
      return raw;
    }
  } catch {
    // Ignore
  }
  return 'calido';
}

export function saveThemePreference(theme: VisualTheme): void {
  try {
    localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // Ignore
  }
}

function isValidMood(value: unknown): value is WellnessMood {
  return value === 'tenso' || value === 'cansado' || value === 'bien';
}

function isValidStiffness(value: unknown): value is StiffnessLevel {
  return (
    value === 1 || value === 2 || value === 3 || value === 4 || value === 5
  );
}

function sanitizeWellnessSnapshot(candidate: unknown): WellnessSnapshot | undefined {
  if (!candidate || typeof candidate !== 'object') return undefined;
  const s = candidate as Partial<WellnessSnapshot>;
  if (isValidMood(s.mood) && isValidStiffness(s.stiffness)) {
    return { mood: s.mood, stiffness: s.stiffness };
  }
  return undefined;
}

function sanitizeWellnessRecords(candidate: unknown): WellnessCheckRecord[] {
  if (!Array.isArray(candidate)) return [];
  const clean: WellnessCheckRecord[] = [];
  for (const item of candidate) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Partial<WellnessCheckRecord>;
    const after = sanitizeWellnessSnapshot(rec.after);
    if (
      typeof rec.id === 'string' &&
      typeof rec.timestamp === 'string' &&
      typeof rec.planTitle === 'string' &&
      after
    ) {
      clean.push({
        id: rec.id,
        timestamp: rec.timestamp,
        planTitle: rec.planTitle,
        before: sanitizeWellnessSnapshot(rec.before),
        after,
      });
    }
  }
  return clean;
}

export function loadWellnessRecords(): WellnessCheckRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.WELLNESS);
    if (!raw) return [];
    return sanitizeWellnessRecords(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveWellnessRecord(
  record: WellnessCheckRecord
): WellnessCheckRecord[] {
  const existing = loadWellnessRecords();
  const updated = [record, ...existing].slice(0, 60);
  try {
    localStorage.setItem(KEYS.WELLNESS, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

function sanitizeCustomRoutines(candidate: unknown): CustomRoutine[] {
  if (!Array.isArray(candidate)) return [];
  const clean: CustomRoutine[] = [];
  for (const item of candidate) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Partial<CustomRoutine>;
    if (
      typeof r.id === 'string' &&
      typeof r.name === 'string' &&
      r.name.trim().length > 0 &&
      Array.isArray(r.exerciseIds)
    ) {
      const validIds = r.exerciseIds.filter(
        (id): id is string => typeof id === 'string' && id.trim().length > 0
      );
      if (validIds.length >= 3) {
        clean.push({
          id: r.id,
          name: r.name.trim(),
          exerciseIds: validIds.slice(0, 10),
          createdAt:
            typeof r.createdAt === 'string'
              ? r.createdAt
              : new Date().toISOString(),
        });
      }
    }
  }
  return clean;
}

export function loadCustomRoutines(): CustomRoutine[] {
  try {
    const raw = localStorage.getItem(KEYS.CUSTOM_ROUTINES);
    if (!raw) return [];
    return sanitizeCustomRoutines(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveCustomRoutines(routines: CustomRoutine[]): void {
  try {
    localStorage.setItem(KEYS.CUSTOM_ROUTINES, JSON.stringify(routines));
  } catch {
    // Ignore storage quota errors
  }
}

const DEFAULT_DAILY_REMINDER: DailyReminderPreference = {
  time: '10:00',
  inAppEnabled: false,
};

function sanitizeDailyReminder(candidate: unknown): DailyReminderPreference {
  if (!candidate || typeof candidate !== 'object') {
    return { ...DEFAULT_DAILY_REMINDER };
  }
  const r = candidate as Partial<DailyReminderPreference>;
  const timeValid =
    typeof r.time === 'string' && /^\d{2}:\d{2}$/.test(r.time);
  return {
    time: timeValid ? r.time! : '10:00',
    inAppEnabled: typeof r.inAppEnabled === 'boolean' ? r.inAppEnabled : false,
  };
}

export function loadDailyReminder(): DailyReminderPreference {
  try {
    const raw = localStorage.getItem(KEYS.DAILY_REMINDER);
    if (!raw) return { ...DEFAULT_DAILY_REMINDER };
    return sanitizeDailyReminder(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_DAILY_REMINDER };
  }
}

export function saveDailyReminder(pref: DailyReminderPreference): void {
  try {
    localStorage.setItem(KEYS.DAILY_REMINDER, JSON.stringify(pref));
  } catch {
    // Ignore
  }
}

export function loadSvgAnimationPreference(): boolean {
  try {
    const raw = localStorage.getItem(KEYS.SVG_ANIMATION);
    if (raw === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

export function saveSvgAnimationPreference(enabled: boolean): void {
  try {
    localStorage.setItem(KEYS.SVG_ANIMATION, String(enabled));
  } catch {
    // Ignore
  }
}

export interface ProgressBackupData {
  plan: PersonalPlan | null;
  favoriteIds: string[];
  sessions: CompletedSession[];
  programProgress: ProgramProgress;
  textSize: TextSizePreference;
  theme: VisualTheme;
  voiceEnabled: boolean;
  handsFreeEnabled: boolean;
  zenAudio: ZenAudioPreferences;
  wellnessRecords: WellnessCheckRecord[];
  customRoutines: CustomRoutine[];
  dailyReminder: DailyReminderPreference;
}

export interface ProgressBackupFile {
  app: 'tai-chi-en-silla';
  version: 1;
  exportedAt: string;
  summary: {
    currentStreak: number;
    totalSessions: number;
    totalMinutes: number;
    favoritesCount: number;
  };
  data: ProgressBackupData;
}

export function downloadProgressBackupFile(data: ProgressBackupData): void {
  const stats = calculateProgressStats(data.sessions);
  const payload: ProgressBackupFile = {
    app: 'tai-chi-en-silla',
    version: 1,
    exportedAt: new Date().toISOString(),
    summary: {
      currentStreak: stats.currentStreak,
      totalSessions: stats.totalSessions,
      totalMinutes: stats.totalMinutes,
      favoritesCount: data.favoriteIds.length,
    },
    data,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'mi-progreso-taichi.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function isValidPlan(candidate: unknown): candidate is PersonalPlan {
  if (!candidate || typeof candidate !== 'object') return false;
  const p = candidate as Partial<PersonalPlan>;
  return (
    typeof p.id === 'string' &&
    typeof p.title === 'string' &&
    Array.isArray(p.exercises) &&
    p.exercises.length > 0 &&
    p.exercises.every(
      (ex) =>
        ex &&
        typeof ex.id === 'string' &&
        typeof ex.svgPose === 'string' &&
        typeof ex.category === 'string' &&
        VALID_CATEGORY_IDS.has(ex.category)
    )
  );
}

function sanitizeSessions(candidate: unknown): CompletedSession[] {
  if (!Array.isArray(candidate)) return [];
  return candidate.filter((item): item is CompletedSession => {
    if (!item || typeof item !== 'object') return false;
    const s = item as Partial<CompletedSession>;
    return (
      typeof s.id === 'string' &&
      typeof s.completedAt === 'string' &&
      typeof s.planTitle === 'string' &&
      typeof s.durationSeconds === 'number' &&
      typeof s.exercisesCompleted === 'number'
    );
  });
}

function sanitizeProgramProgress(candidate: unknown): ProgramProgress {
  if (!candidate || typeof candidate !== 'object') {
    return {
      ...DEFAULT_PROGRAM_PROGRESS,
      completedDays: { 7: [], 21: [] },
      completedAt: {},
    };
  }
  const p = candidate as Partial<ProgramProgress>;
  return {
    activeProgram: p.activeProgram === 21 ? 21 : 7,
    completedDays: {
      7: Array.isArray(p.completedDays?.[7])
        ? p.completedDays[7].filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 7)
        : [],
      21: Array.isArray(p.completedDays?.[21])
        ? p.completedDays[21].filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 21)
        : [],
    },
    completedAt: {
      7: typeof p.completedAt?.[7] === 'string' ? p.completedAt[7] : undefined,
      21: typeof p.completedAt?.[21] === 'string' ? p.completedAt[21] : undefined,
    },
    userName: typeof p.userName === 'string' ? p.userName : '',
  };
}

export function parseProgressBackupFile(rawText: string): ProgressBackupData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error(
      'El archivo seleccionado no tiene un formato JSON válido. Asegúrate de elegir "mi-progreso-taichi.json".'
    );
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('El archivo no contiene datos de progreso reconocibles.');
  }

  const root = parsed as Record<string, unknown>;
  const source =
    root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root;

  const hasRecognizedField =
    'plan' in source ||
    'sessions' in source ||
    'favoriteIds' in source ||
    'programProgress' in source;

  if (!hasRecognizedField) {
    throw new Error(
      'Este archivo JSON no corresponde a una copia de seguridad de Tai Chi en Silla.'
    );
  }

  const plan = isValidPlan(source.plan) ? source.plan : null;
  const favoriteIds = Array.isArray(source.favoriteIds)
    ? source.favoriteIds.filter((id): id is string => typeof id === 'string')
    : [];
  const sessions = sanitizeSessions(source.sessions);
  const programProgress = sanitizeProgramProgress(source.programProgress);

  const textSize: TextSizePreference =
    source.textSize === 'large' || source.textSize === 'xlarge'
      ? source.textSize
      : 'normal';

  const theme: VisualTheme =
    source.theme === 'nocturno' || source.theme === 'contraste'
      ? source.theme
      : 'calido';

  const voiceEnabled =
    typeof source.voiceEnabled === 'boolean' ? source.voiceEnabled : true;

  const handsFreeEnabled =
    typeof source.handsFreeEnabled === 'boolean'
      ? source.handsFreeEnabled
      : voiceEnabled;

  const wellnessRecords = sanitizeWellnessRecords(source.wellnessRecords);
  const customRoutines = sanitizeCustomRoutines(source.customRoutines);
  const dailyReminder = sanitizeDailyReminder(source.dailyReminder);

  const rawZen =
    source.zenAudio && typeof source.zenAudio === 'object'
      ? (source.zenAudio as Partial<ZenAudioPreferences>)
      : {};

  const zenAudio: ZenAudioPreferences = {
    bowlEnabled: typeof rawZen.bowlEnabled === 'boolean' ? rawZen.bowlEnabled : true,
    ambientEnabled:
      typeof rawZen.ambientEnabled === 'boolean' ? rawZen.ambientEnabled : false,
    ambientMode: sanitizeAmbientMode(rawZen.ambientMode),
  };

  return {
    plan,
    favoriteIds,
    sessions,
    programProgress,
    textSize,
    theme,
    voiceEnabled,
    handsFreeEnabled,
    zenAudio,
    wellnessRecords,
    customRoutines,
    dailyReminder,
  };
}

export function persistRestoredBackup(data: ProgressBackupData): void {
  try {
    if (data.plan) {
      localStorage.setItem(KEYS.PLAN, JSON.stringify(data.plan));
    } else {
      localStorage.removeItem(KEYS.PLAN);
    }
    localStorage.setItem(KEYS.FAVORITES, JSON.stringify(data.favoriteIds));
    localStorage.setItem(KEYS.SESSIONS, JSON.stringify(data.sessions));
    localStorage.setItem(KEYS.PROGRAM, JSON.stringify(data.programProgress));
    localStorage.setItem(KEYS.TEXT_SIZE, data.textSize);
    localStorage.setItem(KEYS.THEME, data.theme);
    localStorage.setItem(KEYS.VOICE_ENABLED, String(data.voiceEnabled));
    localStorage.setItem(KEYS.HANDS_FREE, String(data.handsFreeEnabled));
    localStorage.setItem(KEYS.ZEN_AUDIO, JSON.stringify(data.zenAudio));
    localStorage.setItem(KEYS.WELLNESS, JSON.stringify(data.wellnessRecords));
    localStorage.setItem(KEYS.CUSTOM_ROUTINES, JSON.stringify(data.customRoutines));
    localStorage.setItem(KEYS.DAILY_REMINDER, JSON.stringify(data.dailyReminder));
  } catch {
    // Ignore storage quota errors
  }
}
