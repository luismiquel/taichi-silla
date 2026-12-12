import { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Compass,
  Contrast,
  Library,
  Moon,
  Play,
  PlayCircle,
  Sun,
  X,
} from 'lucide-react';
import {
  ActiveTab,
  CompletedSession,
  CustomRoutine,
  DailyReminderPreference,
  Exercise,
  ExpressKitId,
  PersonalPlan,
  ProgramProgress,
  ProgramType,
  QuizAnswers,
  TextSizePreference,
  VisualTheme,
  WellnessCheckRecord,
  ZenAudioPreferences,
} from './types/taichi';
import {
  generatePersonalPlan,
  GOAL_OPTIONS,
  MOBILITY_OPTIONS,
} from './utils/routineEngine';
import { buildExpressRoutinePlan } from './utils/expressRoutines';
import { parseTimeHHMM } from './utils/calendarIcs';
import {
  calculateProgressStats,
  clearCompletedSessions,
  downloadProgressBackupFile,
  loadCompletedSessions,
  loadCustomRoutines,
  loadDailyReminder,
  loadFavoriteIds,
  loadHandsFreePreference,
  loadProgramProgress,
  loadSavedPlan,
  loadSvgAnimationPreference,
  loadTextSizePreference,
  loadThemePreference,
  loadVoicePreference,
  loadWellnessRecords,
  loadZenAudioPreferences,
  parseProgressBackupFile,
  persistRestoredBackup,
  saveCompletedSession,
  saveCustomRoutines,
  saveDailyReminder,
  saveFavoriteIds,
  saveHandsFreePreference,
  savePersonalPlan,
  saveProgramProgress,
  saveSvgAnimationPreference,
  saveTextSizePreference,
  saveThemePreference,
  saveVoicePreference,
  saveWellnessRecord,
  saveZenAudioPreferences,
} from './utils/storage';
import { stopSpeech } from './utils/speechGuide';
import { stopAmbientSound } from './utils/zenAudio';
import { releaseScreenWakeLock } from './utils/wakeLock';
import { OnboardingQuiz } from './components/OnboardingQuiz';
import { PersonalPlanView } from './components/PersonalPlanView';
import { SessionPlayer } from './components/SessionPlayer';
import { ExerciseLibrary } from './components/ExerciseLibrary';
import { EssentialGuide } from './components/EssentialGuide';
import { ProgramDiplomaModal } from './components/ProgramDiplomaModal';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { BackupSection } from './components/BackupSection';
import { ExpressKitSection } from './components/ExpressKitSection';
import { CustomRoutinesSection } from './components/CustomRoutinesSection';
import { DailyReminderCard } from './components/DailyReminderCard';
import { MonthlyConsistencyCalendar } from './components/MonthlyConsistencyCalendar';
import {
  PrintableVisualSheetModal,
  VisualSheetPayload,
} from './components/PrintableVisualSheetModal';

const TEXT_SIZE_OPTIONS: {
  value: TextSizePreference;
  short: string;
  label: string;
}[] = [
  { value: 'normal', short: 'A', label: 'Texto normal' },
  { value: 'large', short: 'A+', label: 'Texto grande' },
  { value: 'xlarge', short: 'A++', label: 'Texto extra grande' },
];

const THEME_CYCLE: VisualTheme[] = ['calido', 'nocturno', 'contraste'];

const THEME_META: Record<
  VisualTheme,
  { short: string; label: string; nextLabel: string; metaColor: string }
> = {
  calido: {
    short: 'Cálido',
    label: 'Tema visual: Claro cálido',
    nextLabel: 'Cambiar a modo Nocturno',
    metaColor: '#4D7C6F',
  },
  nocturno: {
    short: 'Nocturno',
    label: 'Tema visual: Nocturno',
    nextLabel: 'Cambiar a modo Alto Contraste',
    metaColor: '#111827',
  },
  contraste: {
    short: 'Contraste',
    label: 'Tema visual: Alto Contraste',
    nextLabel: 'Cambiar a modo Claro cálido',
    metaColor: '#000000',
  },
};

export default function App() {
  const [plan, setPlan] = useState<PersonalPlan | null>(() => loadSavedPlan());
  const [sessions, setSessions] = useState<CompletedSession[]>(() =>
    loadCompletedSessions()
  );
  const [textSize, setTextSize] = useState<TextSizePreference>(() =>
    loadTextSizePreference()
  );
  const [theme, setTheme] = useState<VisualTheme>(() => loadThemePreference());
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(() =>
    loadVoicePreference()
  );
  const [handsFreeEnabled, setHandsFreeEnabled] = useState<boolean>(() =>
    loadHandsFreePreference(loadVoicePreference())
  );
  const [zenAudio, setZenAudio] = useState<ZenAudioPreferences>(() =>
    loadZenAudioPreferences()
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    loadFavoriteIds()
  );
  const [programProgress, setProgramProgress] = useState<ProgramProgress>(() =>
    loadProgramProgress()
  );
  const [wellnessRecords, setWellnessRecords] = useState<WellnessCheckRecord[]>(
    () => loadWellnessRecords()
  );
  const [customRoutines, setCustomRoutines] = useState<CustomRoutine[]>(() =>
    loadCustomRoutines()
  );
  const [dailyReminder, setDailyReminder] = useState<DailyReminderPreference>(
    () => loadDailyReminder()
  );
  const [svgAnimationEnabled, setSvgAnimationEnabled] = useState<boolean>(() =>
    loadSvgAnimationPreference()
  );
  const [openLibraryBuilder, setOpenLibraryBuilder] = useState(false);
  const [reminderDismissed, setReminderDismissed] = useState(false);
  const [nowMinutesOfDay, setNowMinutesOfDay] = useState<number>(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });
  const [visualSheet, setVisualSheet] = useState<VisualSheetPayload | null>(null);
  const [isFullscreenPlayer, setIsFullscreenPlayer] = useState(false);
  const [diplomaProgram, setDiplomaProgram] = useState<ProgramType | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('plan');
  const [isEditingQuiz, setIsEditingQuiz] = useState(false);

  // Active player state: saved personal plan, express kit, custom routine, program day, favorites sequence, or single exercise
  const [activePlayerPlan, setActivePlayerPlan] = useState<PersonalPlan | null>(null);
  const [sessionStartIndex, setSessionStartIndex] = useState(0);
  const [sessionAutoStart, setSessionAutoStart] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-text-size', textSize);
    saveTextSizePreference(textSize);
  }, [textSize]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveThemePreference(theme);
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', THEME_META[theme].metaColor);
    }
  }, [theme]);

  // Keep local minute clock fresh for in-app daily reminder banner
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setNowMinutesOfDay(now.getHours() * 60 + now.getMinutes());
    };
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  // Sync browser native fullscreen exit (if user presses Esc while in browser fullscreen)
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreenPlayer(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const handleToggleFullscreenPlayer = () => {
    setIsFullscreenPlayer((prev) => {
      const next = !prev;
      if (next) {
        try {
          if (
            document.documentElement.requestFullscreen &&
            !document.fullscreenElement
          ) {
            void document.documentElement.requestFullscreen().catch(() => {
              // CSS fullscreen mode still works seamlessly inside iframes/iOS
            });
          }
        } catch {
          // Ignore if blocked by browser policy
        }
      } else {
        try {
          if (document.fullscreenElement && document.exitFullscreen) {
            void document.exitFullscreen().catch(() => {
              // Ignore
            });
          }
        } catch {
          // Ignore
        }
      }
      return next;
    });
  };

  const handleOpenActivePlanVisualSheet = () => {
    if (!plan) return;
    setVisualSheet({
      title: plan.title,
      subtitle: `Plan Personal · Nivel ${MOBILITY_OPTIONS[plan.answers.mobility].short} · ${GOAL_OPTIONS[plan.answers.goal].short}`,
      exercises: plan.exercises,
    });
  };

  const handleOpenCustomRoutineVisualSheet = (
    routine: CustomRoutine,
    exercises: Exercise[]
  ) => {
    if (exercises.length === 0) return;
    setVisualSheet({
      title: routine.name,
      subtitle: 'Rutina personalizada guardada en Mis Rutinas',
      exercises,
    });
  };

  const handleCycleTheme = () => {
    setTheme((prev) => {
      const idx = THEME_CYCLE.indexOf(prev);
      return THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
    });
  };

  const handleExportBackup = () => {
    downloadProgressBackupFile({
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
    });
  };

  const handleRestoreBackup = (
    rawJsonText: string
  ): { ok: boolean; message: string } => {
    try {
      const restored = parseProgressBackupFile(rawJsonText);
      persistRestoredBackup(restored);
      setPlan(restored.plan);
      setActivePlayerPlan(restored.plan);
      setFavoriteIds(restored.favoriteIds);
      setSessions(restored.sessions);
      setProgramProgress(restored.programProgress);
      setTextSize(restored.textSize);
      setTheme(restored.theme);
      setVoiceEnabled(restored.voiceEnabled);
      setHandsFreeEnabled(restored.handsFreeEnabled);
      setZenAudio(restored.zenAudio);
      setWellnessRecords(restored.wellnessRecords);
      setCustomRoutines(restored.customRoutines);
      setDailyReminder(restored.dailyReminder);
      setIsEditingQuiz(false);

      const sessionLabel =
        restored.sessions.length === 1
          ? '1 sesión'
          : `${restored.sessions.length} sesiones`;
      const favLabel =
        restored.favoriteIds.length === 1
          ? '1 favorito'
          : `${restored.favoriteIds.length} favoritos`;

      return {
        ok: true,
        message: `Progreso restaurado al instante (${sessionLabel} y ${favLabel} recuperados).`,
      };
    } catch (err) {
      return {
        ok: false,
        message:
          err instanceof Error
            ? err.message
            : 'No se pudo restaurar la copia de seguridad.',
      };
    }
  };

  const handleToggleVoice = (enabled: boolean) => {
    setVoiceEnabled(enabled);
    saveVoicePreference(enabled);
  };

  const handleToggleHandsFree = (enabled: boolean) => {
    setHandsFreeEnabled(enabled);
    saveHandsFreePreference(enabled);
  };

  const handleToggleSvgAnimation = () => {
    setSvgAnimationEnabled((prev) => {
      const next = !prev;
      saveSvgAnimationPreference(next);
      return next;
    });
  };

  const handleSaveWellnessRecord = (record: WellnessCheckRecord) => {
    const updated = saveWellnessRecord(record);
    setWellnessRecords(updated);
  };

  const handleSaveCustomRoutine = (name: string, exerciseIds: string[]) => {
    const newRoutine: CustomRoutine = {
      id: `custom-${Date.now()}`,
      name,
      exerciseIds,
      createdAt: new Date().toISOString(),
    };
    setCustomRoutines((prev) => {
      const updated = [newRoutine, ...prev];
      saveCustomRoutines(updated);
      return updated;
    });
  };

  const handleDeleteCustomRoutine = (routineId: string) => {
    setCustomRoutines((prev) => {
      const updated = prev.filter((item) => item.id !== routineId);
      saveCustomRoutines(updated);
      return updated;
    });
  };

  const handleStartCustomRoutine = (
    routine: CustomRoutine,
    exercises: Exercise[]
  ) => {
    if (exercises.length === 0) return;
    const plannedExercises = exercises.map((ex) => ({
      ...ex,
      plannedDurationSeconds: ex.durationSeconds,
    }));
    const totalDurationSeconds = plannedExercises.reduce(
      (sum, ex) => sum + ex.plannedDurationSeconds,
      0
    );
    const customPlan: PersonalPlan = {
      id: `custom-play-${routine.id}-${Date.now()}`,
      createdAt: routine.createdAt,
      answers: {
        mobility: exercises[0].level,
        goal: exercises[0].goal,
        duration:
          totalDurationSeconds >= 720 ? 15 : totalDurationSeconds >= 420 ? 10 : 5,
      },
      title: routine.name,
      totalDurationSeconds,
      exercises: plannedExercises,
    };
    setActivePlayerPlan(customPlan);
    setSessionStartIndex(0);
    setSessionAutoStart(true);
    setActiveTab('sesion');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateDailyReminder = (next: DailyReminderPreference) => {
    setDailyReminder(next);
    saveDailyReminder(next);
    setReminderDismissed(false);
  };

  const handleStartExpressKit = (kitId: ExpressKitId) => {
    const expressPlan = buildExpressRoutinePlan(kitId);
    setActivePlayerPlan(expressPlan);
    setSessionStartIndex(0);
    setSessionAutoStart(true);
    setActiveTab('sesion');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateZenAudio = (next: ZenAudioPreferences) => {
    setZenAudio(next);
    saveZenAudioPreferences(next);
  };

  const handleToggleFavorite = (exerciseId: string) => {
    setFavoriteIds((prev) => {
      const updated = prev.includes(exerciseId)
        ? prev.filter((id) => id !== exerciseId)
        : [...prev, exerciseId];
      saveFavoriteIds(updated);
      return updated;
    });
  };

  const handleSelectProgram = (program: ProgramType) => {
    setProgramProgress((prev) => {
      const updated: ProgramProgress = { ...prev, activeProgram: program };
      saveProgramProgress(updated);
      return updated;
    });
  };

  const markProgramDayCompleted = (program: ProgramType, day: number) => {
    setProgramProgress((prev) => {
      const currentDays = prev.completedDays[program];
      if (currentDays.includes(day)) return prev;
      const nextDays = [...currentDays, day].sort((a, b) => a - b);
      const justFinished = nextDays.length >= program && !prev.completedAt[program];
      const updated: ProgramProgress = {
        ...prev,
        completedDays: {
          ...prev.completedDays,
          [program]: nextDays,
        },
        completedAt: justFinished
          ? { ...prev.completedAt, [program]: new Date().toISOString() }
          : prev.completedAt,
      };
      saveProgramProgress(updated);
      return updated;
    });
  };

  const handleToggleMarkDay = (program: ProgramType, day: number) => {
    setProgramProgress((prev) => {
      const currentDays = prev.completedDays[program];
      const exists = currentDays.includes(day);
      const nextDays = exists
        ? currentDays.filter((d) => d !== day)
        : [...currentDays, day].sort((a, b) => a - b);
      const isCompleteNow = nextDays.length >= program;
      const updated: ProgramProgress = {
        ...prev,
        completedDays: {
          ...prev.completedDays,
          [program]: nextDays,
        },
        completedAt: {
          ...prev.completedAt,
          [program]: isCompleteNow
            ? prev.completedAt[program] ?? new Date().toISOString()
            : undefined,
        },
      };
      saveProgramProgress(updated);
      return updated;
    });
  };

  const handleChangeDiplomaName = (userName: string) => {
    setProgramProgress((prev) => {
      const updated: ProgramProgress = { ...prev, userName };
      saveProgramProgress(updated);
      return updated;
    });
  };

  const handleCompleteQuiz = (answers: QuizAnswers) => {
    const newPlan = generatePersonalPlan(answers);
    setPlan(newPlan);
    savePersonalPlan(newPlan);
    setActivePlayerPlan(null);
    setIsEditingQuiz(false);
    setActiveTab('plan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartRoutine = (startIndex = 0) => {
    if (!plan) {
      setActiveTab('plan');
      return;
    }
    setActivePlayerPlan(plan);
    setSessionStartIndex(startIndex);
    setSessionAutoStart(true);
    setActiveTab('sesion');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartProgramDay = (dayPlan: PersonalPlan) => {
    setActivePlayerPlan(dayPlan);
    setSessionStartIndex(0);
    setSessionAutoStart(true);
    setActiveTab('sesion');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePracticeSingleExercise = (exercise: Exercise) => {
    const singlePlan: PersonalPlan = {
      id: `single-${exercise.id}-${Date.now()}`,
      createdAt: new Date().toISOString(),
      answers: {
        mobility: exercise.level,
        goal: exercise.goal,
        duration: 5,
      },
      title: `Práctica individual: ${exercise.name}`,
      totalDurationSeconds: exercise.durationSeconds,
      exercises: [
        {
          ...exercise,
          plannedDurationSeconds: exercise.durationSeconds,
        },
      ],
    };
    setActivePlayerPlan(singlePlan);
    setSessionStartIndex(0);
    setSessionAutoStart(true);
    setActiveTab('sesion');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePracticeFavorites = (favoriteExercises: Exercise[]) => {
    if (favoriteExercises.length === 0) return;
    const plannedExercises = favoriteExercises.map((ex) => ({
      ...ex,
      plannedDurationSeconds: ex.durationSeconds,
    }));
    const totalDurationSeconds = plannedExercises.reduce(
      (sum, ex) => sum + ex.plannedDurationSeconds,
      0
    );
    const favoritesPlan: PersonalPlan = {
      id: `favorites-${Date.now()}`,
      createdAt: new Date().toISOString(),
      answers: {
        mobility: favoriteExercises[0].level,
        goal: favoriteExercises[0].goal,
        duration: totalDurationSeconds >= 720 ? 15 : totalDurationSeconds >= 420 ? 10 : 5,
      },
      title: `Mi Secuencia de Favoritos (${favoriteExercises.length})`,
      totalDurationSeconds,
      exercises: plannedExercises,
    };
    setActivePlayerPlan(favoritesPlan);
    setSessionStartIndex(0);
    setSessionAutoStart(true);
    setActiveTab('sesion');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartQuickGentleRoutine = () => {
    const quickPlan = generatePersonalPlan({
      mobility: 'suave',
      goal: 'relajacion',
      duration: 5,
    });
    setPlan(quickPlan);
    savePersonalPlan(quickPlan);
    setActivePlayerPlan(quickPlan);
    setSessionStartIndex(0);
    setSessionAutoStart(true);
    setActiveTab('sesion');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentPlayerPlan = activePlayerPlan ?? plan;

  const handleSessionCompleted = (payload: {
    durationSeconds: number;
    exercisesCompleted: number;
  }) => {
    if (!currentPlayerPlan) return;
    const entry: CompletedSession = {
      id: `session-${Date.now()}`,
      completedAt: new Date().toISOString(),
      planTitle: currentPlayerPlan.title,
      durationSeconds: payload.durationSeconds,
      exercisesCompleted: payload.exercisesCompleted,
      goal: currentPlayerPlan.answers.goal,
      mobility: currentPlayerPlan.answers.mobility,
    };
    const updated = saveCompletedSession(entry);
    setSessions(updated);

    // If this session belongs to a 7-day or 21-day guided program, unlock & mark day completed
    if (currentPlayerPlan.programContext) {
      markProgramDayCompleted(
        currentPlayerPlan.programContext.program,
        currentPlayerPlan.programContext.day
      );
    }
  };

  const handleClearHistory = () => {
    clearCompletedSessions();
    setSessions([]);
  };

  const handleTabChange = (tab: ActiveTab) => {
    if (tab !== 'sesion') {
      stopSpeech();
      stopAmbientSound();
      void releaseScreenWakeLock();
      setSessionAutoStart(false);
      if (isFullscreenPlayer) {
        setIsFullscreenPlayer(false);
        try {
          if (document.fullscreenElement && document.exitFullscreen) {
            void document.exitFullscreen().catch(() => {});
          }
        } catch {
          // Ignore
        }
      }
    } else if (!activePlayerPlan && plan) {
      setActivePlayerPlan(plan);
    }
    if (tab === 'plan') {
      setIsEditingQuiz(false);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const progressStats = calculateProgressStats(sessions);

  const tabs: {
    id: ActiveTab;
    label: string;
    mobileLabel: string;
    icon: typeof Compass;
  }[] = [
    { id: 'plan', label: 'Mi Plan', mobileLabel: 'Mi Plan', icon: Compass },
    {
      id: 'sesion',
      label: 'Sesión Guiada',
      mobileLabel: 'Sesión',
      icon: PlayCircle,
    },
    {
      id: 'biblioteca',
      label: 'Biblioteca',
      mobileLabel: 'Biblioteca',
      icon: Library,
    },
    {
      id: 'guia',
      label: 'Guía Esencial',
      mobileLabel: 'Guía',
      icon: BookOpen,
    },
  ];

  const activeProgramCompletedCount = currentPlayerPlan?.programContext
    ? programProgress.completedDays[currentPlayerPlan.programContext.program].length
    : undefined;

  const fullscreenChromeHidden = isFullscreenPlayer && activeTab === 'sesion';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1F2937]">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#4D7C6F] focus:text-white focus:rounded-lg"
      >
        Saltar al contenido principal
      </a>

      {/* Fixed 3-Zone Header: hidden in Fullscreen / Caregiver Player Mode */}
      {!fullscreenChromeHidden && (
        <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E5E0D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => handleTabChange('plan')}
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1F2937] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tai Chi en Silla
          </button>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 lg:gap-7"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[48px] px-1 text-[16px] lg:text-[17px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#4D7C6F] text-[#1F2937] font-semibold'
                      : 'border-transparent text-[#4B5563] hover:text-[#1F2937] hover:border-[#B8CEC7]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Accessible Controls: Cyclic Visual Theme + Text Size (A / A+ / A++) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCycleTheme}
              aria-label={`${THEME_META[theme].label}. ${THEME_META[theme].nextLabel}`}
              title={`${THEME_META[theme].label} — ${THEME_META[theme].nextLabel}`}
              className="min-h-[48px] px-3 rounded-xl bg-[#EFECE5] hover:bg-[#EEF4F1] border border-[#E5E0D8] text-[#1F2937] font-semibold text-[14px] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'calido' && (
                <Sun className="w-4 h-4 text-[#4D7C6F] shrink-0" />
              )}
              {theme === 'nocturno' && (
                <Moon className="w-4 h-4 text-[#4D7C6F] shrink-0" />
              )}
              {theme === 'contraste' && (
                <Contrast className="w-4 h-4 text-[#4D7C6F] shrink-0" />
              )}
              <span className="hidden sm:inline">{THEME_META[theme].short}</span>
            </button>

            <div
              role="radiogroup"
              aria-label="Tamaño de texto"
              className="flex items-center gap-1 p-1 rounded-xl bg-[#EFECE5] border border-[#E5E0D8] shrink-0"
            >
              {TEXT_SIZE_OPTIONS.map((opt) => {
                const active = textSize === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={opt.label}
                    title={opt.label}
                    onClick={() => setTextSize(opt.value)}
                    className={`min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] px-2 sm:px-3 rounded-lg text-[15px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#4D7C6F] text-white shadow-sm'
                        : 'text-[#1F2937] hover:bg-white/80'
                    }`}
                  >
                    {opt.short}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>
      )}

      {/* Main Content */}
      <main
        id="contenido-principal"
        className={`app-main-content flex-1 w-full mx-auto ${
          fullscreenChromeHidden
            ? 'max-w-[1440px] px-4 sm:px-8 lg:px-10 py-4 sm:py-6 pb-8'
            : 'max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-24 md:pb-16'
        }`}
      >
        {/* In-App Daily Practice Reminder Banner (shows after preferred time if not practiced today) */}
        {(() => {
          const { hours, minutes } = parseTimeHHMM(dailyReminder.time);
          const reminderMinuteOfDay = hours * 60 + minutes;
          const shouldShowInAppReminder =
            dailyReminder.inAppEnabled &&
            !progressStats.practicedToday &&
            !reminderDismissed &&
            activeTab !== 'sesion' &&
            nowMinutesOfDay >= reminderMinuteOfDay;

          if (!shouldShowInAppReminder) return null;

          return (
            <div
              role="region"
              aria-label="Recordatorio de práctica diaria"
              className="no-print mb-8 bg-[#FBF1ED] border border-[#EBD5CC] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-white border border-[#EBD5CC] text-[#C26D53] flex items-center justify-center shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <p className="type-meta font-semibold text-[#A34E36] tabular-nums">
                    Recordatorio diario · {dailyReminder.time}
                  </p>
                  <p className="type-body font-semibold text-[#1F2937]">
                    Es buen momento para tu sesión de Tai Chi en silla de hoy.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (plan) {
                      handleStartRoutine(0);
                    } else {
                      handleStartExpressKit('cuello-hombros');
                    }
                  }}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-meta transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Practicar ahora</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReminderDismissed(true)}
                  aria-label="Ocultar recordatorio por ahora"
                  className="min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#EBD5CC] bg-white hover:bg-[#FAF8F5] text-[#4B5563] font-semibold type-meta inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Ahora no</span>
                </button>
              </div>
            </div>
          );
        })()}

        {activeTab === 'plan' &&
          (!plan || isEditingQuiz ? (
            <div className="space-y-10">
              {!isEditingQuiz && (
                <ExpressKitSection onSelectExpressKit={handleStartExpressKit} />
              )}
              <OnboardingQuiz
                initialAnswers={plan?.answers}
                isEditing={Boolean(plan && isEditingQuiz)}
                onComplete={handleCompleteQuiz}
                onCancelEdit={() => setIsEditingQuiz(false)}
              />
              {!plan && (
                <>
                  {sessions.length > 0 && (
                    <div className="bg-white border border-[#E5E0D8] rounded-2xl p-6 sm:p-8">
                      <MonthlyConsistencyCalendar sessions={sessions} />
                    </div>
                  )}
                  <CustomRoutinesSection
                    routines={customRoutines}
                    onStartRoutine={handleStartCustomRoutine}
                    onPrintRoutine={handleOpenCustomRoutineVisualSheet}
                    onDeleteRoutine={handleDeleteCustomRoutine}
                    onOpenLibraryBuilder={() => {
                      setOpenLibraryBuilder(true);
                      handleTabChange('biblioteca');
                    }}
                  />
                  <DailyReminderCard
                    reminder={dailyReminder}
                    onUpdateReminder={handleUpdateDailyReminder}
                  />
                  <BackupSection
                    onExportBackup={handleExportBackup}
                    onRestoreBackup={handleRestoreBackup}
                  />
                </>
              )}
            </div>
          ) : (
            <PersonalPlanView
              plan={plan}
              sessions={sessions}
              wellnessRecords={wellnessRecords}
              customRoutines={customRoutines}
              dailyReminder={dailyReminder}
              svgAnimationEnabled={svgAnimationEnabled}
              programProgress={programProgress}
              onStartRoutine={handleStartRoutine}
              onPrintActivePlanVisualSheet={handleOpenActivePlanVisualSheet}
              onSelectExpressKit={handleStartExpressKit}
              onStartCustomRoutine={handleStartCustomRoutine}
              onPrintCustomRoutine={handleOpenCustomRoutineVisualSheet}
              onDeleteCustomRoutine={handleDeleteCustomRoutine}
              onOpenLibraryBuilder={() => {
                setOpenLibraryBuilder(true);
                handleTabChange('biblioteca');
              }}
              onUpdateDailyReminder={handleUpdateDailyReminder}
              onChangePreferences={() => {
                setIsEditingQuiz(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onClearHistory={handleClearHistory}
              onSelectProgram={handleSelectProgram}
              onStartProgramDay={handleStartProgramDay}
              onToggleMarkDay={handleToggleMarkDay}
              onOpenDiploma={(prog) => setDiplomaProgram(prog)}
              onExportBackup={handleExportBackup}
              onRestoreBackup={handleRestoreBackup}
            />
          ))}

        {activeTab === 'sesion' &&
          (currentPlayerPlan ? (
            <SessionPlayer
              plan={currentPlayerPlan}
              initialIndex={sessionStartIndex}
              autoStart={sessionAutoStart}
              voiceEnabled={voiceEnabled}
              onToggleVoice={handleToggleVoice}
              handsFreeEnabled={handsFreeEnabled}
              onToggleHandsFree={handleToggleHandsFree}
              svgAnimationEnabled={svgAnimationEnabled}
              onToggleSvgAnimation={handleToggleSvgAnimation}
              zenAudio={zenAudio}
              onUpdateZenAudio={handleUpdateZenAudio}
              onSessionCompleted={handleSessionCompleted}
              onSaveWellnessRecord={handleSaveWellnessRecord}
              onReturnToPlan={() => {
                setActivePlayerPlan(plan);
                handleTabChange('plan');
              }}
              onOpenDiploma={(prog) => setDiplomaProgram(prog)}
              programCompletedCount={activeProgramCompletedCount}
              currentStreak={progressStats.currentStreak}
              isFullscreen={isFullscreenPlayer}
              onToggleFullscreen={handleToggleFullscreenPlayer}
            />
          ) : (
            <section className="max-w-2xl mx-auto bg-white border border-[#E5E0D8] rounded-2xl p-8 sm:p-10 text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-[#EEF4F1] border border-[#C6D8D1] text-[#4D7C6F] flex items-center justify-center mx-auto">
                <PlayCircle className="w-9 h-9" />
              </div>
              <div className="space-y-2">
                <h1 className="type-h2 text-[#1F2937]">
                  Aún no has creado tu plan personal
                </h1>
                <p className="type-body text-[#4B5563]">
                  Responde las 3 preguntas rápidas en «Mi Plan» para adaptar la
                  rutina a tu movilidad, o empieza ahora mismo una sesión suave
                  de 5 minutos.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleTabChange('plan')}
                  className="min-h-[54px] px-6 py-3.5 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-btn transition-colors whitespace-nowrap cursor-pointer"
                >
                  Crear mi plan personal
                </button>
                <button
                  type="button"
                  onClick={handleStartQuickGentleRoutine}
                  className="min-h-[54px] px-6 py-3.5 rounded-xl border border-[#C6D8D1] bg-white hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-btn transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <Play className="w-5 h-5 text-[#4D7C6F] fill-current" />
                  <span>Empezar sesión suave (5 min)</span>
                </button>
              </div>
            </section>
          ))}

        {activeTab === 'biblioteca' && (
          <ExerciseLibrary
            favoriteIds={favoriteIds}
            customRoutinesCount={customRoutines.length}
            initialOpenBuilder={openLibraryBuilder}
            svgAnimationEnabled={svgAnimationEnabled}
            onToggleFavorite={handleToggleFavorite}
            onPracticeSingle={handlePracticeSingleExercise}
            onPracticeFavorites={handlePracticeFavorites}
            onSaveCustomRoutine={handleSaveCustomRoutine}
            onGoToMyPlan={() => {
              setOpenLibraryBuilder(false);
              handleTabChange('plan');
            }}
          />
        )}

        {activeTab === 'guia' && <EssentialGuide />}
      </main>

      {/* Quiet Editorial Footer (hidden in Fullscreen Player Mode) */}
      {!fullscreenChromeHidden && (
        <footer className="border-t border-[#E5E0D8] bg-[#F4F1EA] py-7 mb-16 md:mb-0">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 type-meta text-[#4B5563]">
            <p>
              Tai Chi en Silla: Plan Personal + Guía · Practica siempre dentro de tu rango cómodo.
            </p>
            <p>Progreso guardado localmente sin registro.</p>
          </div>
        </footer>
      )}

      {/* Mobile Bottom Navigation Bar (hidden in Fullscreen Player Mode) */}
      {!fullscreenChromeHidden && (
        <nav
          aria-label="Navegación móvil"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E0D8]"
        >
          <div className="grid grid-cols-4 h-[62px]">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex flex-col items-center justify-center gap-1 text-[12px] font-semibold transition-colors cursor-pointer ${
                    active ? 'text-[#4D7C6F]' : 'text-[#4B5563]'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
                  <span className="whitespace-nowrap">{tab.mobileLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Discreet PWA Install Banner */}
      {!fullscreenChromeHidden && <PWAInstallBanner />}

      {/* Printable Large-Print Illustrated Visual Sheet Modal */}
      {visualSheet && (
        <PrintableVisualSheetModal
          sheet={visualSheet}
          onClose={() => setVisualSheet(null)}
        />
      )}

      {/* Printable & Downloadable Certificate Modal */}
      {diplomaProgram && (
        <ProgramDiplomaModal
          program={diplomaProgram}
          userName={programProgress.userName}
          onChangeUserName={handleChangeDiplomaName}
          completedAtIso={programProgress.completedAt[diplomaProgram]}
          totalMinutesPracticed={progressStats.totalMinutes}
          onClose={() => setDiplomaProgram(null)}
        />
      )}
    </div>
  );
}
