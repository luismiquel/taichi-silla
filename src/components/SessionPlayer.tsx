import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  Bell,
  BellOff,
  Check,
  CheckCircle2,
  CloudRain,
  Headphones,
  Maximize2,
  Minimize2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Share2,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from 'lucide-react';
import {
  PersonalPlan,
  ProgramType,
  StiffnessLevel,
  WellnessCheckRecord,
  WellnessSnapshot,
  ZenAudioPreferences,
} from '../types/taichi';
import { formatClock, formatMinutes } from '../utils/routineEngine';
import { isSpeechSupported, speakSpanish, stopSpeech } from '../utils/speechGuide';
import {
  isWebAudioSupported,
  playTibetanBowl,
  startAmbientSound,
  stopAmbientSound,
} from '../utils/zenAudio';
import { releaseScreenWakeLock, requestScreenWakeLock } from '../utils/wakeLock';
import {
  buildSessionShareMessage,
  shareAchievement,
} from '../utils/shareAchievement';
import { ExerciseIllustration } from './ExerciseIllustration';
import {
  WellnessCheckForm,
  WellnessComparisonCard,
} from './WellnessCheckForm';

interface SessionPlayerProps {
  plan: PersonalPlan;
  initialIndex?: number;
  autoStart?: boolean;
  voiceEnabled: boolean;
  onToggleVoice: (enabled: boolean) => void;
  handsFreeEnabled: boolean;
  onToggleHandsFree: (enabled: boolean) => void;
  svgAnimationEnabled: boolean;
  onToggleSvgAnimation: () => void;
  zenAudio: ZenAudioPreferences;
  onUpdateZenAudio: (next: ZenAudioPreferences) => void;
  onSessionCompleted: (payload: {
    durationSeconds: number;
    exercisesCompleted: number;
  }) => void;
  onSaveWellnessRecord: (record: WellnessCheckRecord) => void;
  onReturnToPlan: () => void;
  onOpenDiploma?: (program: ProgramType) => void;
  programCompletedCount?: number;
  currentStreak: number;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const TRANSITION_PAUSE_SECONDS = 5;

export const SessionPlayer: React.FC<SessionPlayerProps> = ({
  plan,
  initialIndex = 0,
  autoStart = false,
  voiceEnabled,
  onToggleVoice,
  handsFreeEnabled,
  onToggleHandsFree,
  svgAnimationEnabled,
  onToggleSvgAnimation,
  zenAudio,
  onUpdateZenAudio,
  onSessionCompleted,
  onSaveWellnessRecord,
  onReturnToPlan,
  onOpenDiploma,
  programCompletedCount,
  currentStreak,
  isFullscreen,
  onToggleFullscreen,
}) => {
  const exercises = plan.exercises;
  const safeInitial = Math.min(Math.max(0, initialIndex), exercises.length - 1);

  const [currentIndex, setCurrentIndex] = useState(safeInitial);
  const [secondsLeft, setSecondsLeft] = useState(
    exercises[safeInitial]?.plannedDurationSeconds ?? 60
  );
  const [transitionSecondsLeft, setTransitionSecondsLeft] = useState<
    number | null
  >(null);
  const [preCheckPending, setPreCheckPending] = useState(true);
  const [beforeWellness, setBeforeWellness] = useState<
    WellnessSnapshot | undefined
  >(undefined);
  const [afterWellness, setAfterWellness] = useState<WellnessSnapshot | null>(
    null
  );

  // Stay paused while optional 3-second pre-session wellness check-in is visible
  const [isPlaying, setIsPlaying] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [elapsedTotalSeconds, setElapsedTotalSeconds] = useState(0);
  // Continuous 0.2s tick for exact 4s inhale / 4s exhale visual pacemaker
  const [breathSeconds, setBreathSeconds] = useState(0);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const speechAvailable = isSpeechSupported();
  const webAudioAvailable = isWebAudioSupported();
  const handsFreeActive = handsFreeEnabled && voiceEnabled && speechAvailable;

  const fiveSecWarnedRef = useRef(false);
  const midpointRemindedRef = useRef(false);
  const spokenIndexRef = useRef<number | null>(null);
  const bowlIndexRef = useRef<number | null>(null);
  const savedCompletionRef = useRef(false);

  const currentExercise = exercises[currentIndex];
  const nextExercise =
    currentIndex < exercises.length - 1 ? exercises[currentIndex + 1] : null;
  const totalForCurrent = currentExercise?.plannedDurationSeconds ?? 60;
  const isTransitioning = transitionSecondsLeft !== null;

  // Reset if plan or initialIndex changes explicitly
  useEffect(() => {
    stopSpeech();
    stopAmbientSound();
    const idx = Math.min(Math.max(0, initialIndex), exercises.length - 1);
    setCurrentIndex(idx);
    setSecondsLeft(exercises[idx]?.plannedDurationSeconds ?? 60);
    setTransitionSecondsLeft(null);
    setPreCheckPending(true);
    setBeforeWellness(undefined);
    setAfterWellness(null);
    setIsPlaying(false);
    setIsCompleted(false);
    setElapsedTotalSeconds(0);
    setBreathSeconds(0);
    setShareFeedback(null);
    fiveSecWarnedRef.current = false;
    midpointRemindedRef.current = false;
    spokenIndexRef.current = null;
    bowlIndexRef.current = null;
    savedCompletionRef.current = false;
  }, [plan.id, initialIndex, autoStart, exercises]);

  // Preload voices & clean up audio + Wake Lock on unmount
  useEffect(() => {
    if (speechAvailable) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      stopSpeech();
      stopAmbientSound();
      void releaseScreenWakeLock();
    };
  }, [speechAvailable]);

  // Allow Escape key to smoothly exit Fullscreen / Caregiver Mode
  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onToggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, onToggleFullscreen]);

  // Keep device screen awake via Wake Lock API while playing
  useEffect(() => {
    if (!isPlaying || isCompleted || preCheckPending) {
      void releaseScreenWakeLock();
      return;
    }

    void requestScreenWakeLock();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void requestScreenWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      void releaseScreenWakeLock();
    };
  }, [isPlaying, isCompleted, preCheckPending]);

  // Manage background Zen ambient sound smoothly while playing
  useEffect(() => {
    if (
      isPlaying &&
      !isCompleted &&
      !preCheckPending &&
      zenAudio.ambientEnabled &&
      webAudioAvailable
    ) {
      startAmbientSound(zenAudio.ambientMode);
    } else {
      stopAmbientSound();
    }
  }, [
    isPlaying,
    isCompleted,
    preCheckPending,
    zenAudio.ambientEnabled,
    zenAudio.ambientMode,
    webAudioAvailable,
  ]);

  const speakCurrentExercise = useCallback(
    (idx: number) => {
      const ex = exercises[idx];
      if (!voiceEnabled || !speechAvailable || !ex) return;
      const text = `${ex.name}. Pauta de respiración: ${ex.breathCue}. ${ex.steps.join(' ')}`;
      speakSpanish(text);
    },
    [exercises, voiceEnabled, speechAvailable]
  );

  // Tibetan singing bowl chime + voice on exercise start / change while playing (not during transition pause)
  useEffect(() => {
    if (isPlaying && !isCompleted && !preCheckPending && !isTransitioning) {
      if (bowlIndexRef.current !== currentIndex) {
        bowlIndexRef.current = currentIndex;
        if (zenAudio.bowlEnabled && webAudioAvailable) {
          playTibetanBowl('start');
        }
      }
      if (spokenIndexRef.current !== currentIndex) {
        spokenIndexRef.current = currentIndex;
        speakCurrentExercise(currentIndex);
      }
    }
  }, [
    isPlaying,
    isCompleted,
    preCheckPending,
    isTransitioning,
    currentIndex,
    speakCurrentExercise,
    zenAudio.bowlEnabled,
    webAudioAvailable,
  ]);

  // Cancel speech immediately if muted
  useEffect(() => {
    if (!voiceEnabled) {
      stopSpeech();
    }
  }, [voiceEnabled]);

  // Trigger automatic localStorage save upon completion (exactly once)
  const triggerCompletion = useCallback(() => {
    setIsPlaying(false);
    setTransitionSecondsLeft(null);
    setIsCompleted(true);
    stopAmbientSound();
    void releaseScreenWakeLock();

    if (zenAudio.bowlEnabled && webAudioAvailable) {
      playTibetanBowl('complete');
    }

    if (!savedCompletionRef.current) {
      savedCompletionRef.current = true;
      const plannedTotal = exercises.reduce(
        (sum, ex) => sum + ex.plannedDurationSeconds,
        0
      );
      onSessionCompleted({
        durationSeconds: Math.max(elapsedTotalSeconds, plannedTotal),
        exercisesCompleted: exercises.length,
      });
    }
    if (voiceEnabled && speechAvailable) {
      speakSpanish(
        'Enhorabuena. Has completado tu rutina de Tai Chi en silla. Tu sesión se ha guardado en tu historial. Respira despacio antes de levantarte.'
      );
    }
  }, [
    exercises,
    elapsedTotalSeconds,
    onSessionCompleted,
    voiceEnabled,
    speechAvailable,
    zenAudio.bowlEnabled,
    webAudioAvailable,
  ]);

  // Advance directly from transition pause into next exercise
  const advanceAfterTransition = useCallback(() => {
    const nextIdx = currentIndex + 1;
    if (nextIdx >= exercises.length) {
      triggerCompletion();
      return;
    }
    const nextEx = exercises[nextIdx];
    setTransitionSecondsLeft(null);
    setCurrentIndex(nextIdx);
    setSecondsLeft(nextEx.plannedDurationSeconds);
    setBreathSeconds(0);
    fiveSecWarnedRef.current = false;
    midpointRemindedRef.current = false;
  }, [currentIndex, exercises, triggerCompletion]);

  // 5-second Hands-Free spoken transition countdown between exercises
  useEffect(() => {
    if (!isPlaying || isCompleted || preCheckPending || !isTransitioning) return;

    const timer = window.setInterval(() => {
      setTransitionSecondsLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          advanceAfterTransition();
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    isPlaying,
    isCompleted,
    preCheckPending,
    isTransitioning,
    advanceAfterTransition,
  ]);

  // Main exercise countdown 1-second timer with Hands-Free midpoint breath cue & 5s spoken transition
  useEffect(() => {
    if (
      !isPlaying ||
      isCompleted ||
      preCheckPending ||
      isTransitioning ||
      !currentExercise
    ) {
      return;
    }

    const midpointSecond = Math.floor(totalForCurrent / 2);

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (currentIndex < exercises.length - 1) {
            const nextIdx = currentIndex + 1;
            const nextEx = exercises[nextIdx];

            // Hands-Free Mode: insert a serene 5-second spoken transition pause
            if (handsFreeActive) {
              setTransitionSecondsLeft(TRANSITION_PAUSE_SECONDS);
              speakSpanish(
                `Descansa un momento... El siguiente ejercicio es ${nextEx.name}. Prepárate...`
              );
              return 0;
            }

            setCurrentIndex(nextIdx);
            setBreathSeconds(0);
            fiveSecWarnedRef.current = false;
            midpointRemindedRef.current = false;
            return nextEx.plannedDurationSeconds;
          } else {
            triggerCompletion();
            return 0;
          }
        }

        // Hands-Free Mode: gentle breathing reminder right at the midpoint of each exercise
        if (
          handsFreeActive &&
          totalForCurrent >= 30 &&
          prev === midpointSecond + 1 &&
          !midpointRemindedRef.current
        ) {
          midpointRemindedRef.current = true;
          speakSpanish(
            `Recuerda tu respiración: ${currentExercise.breathCue}. Continúa con suavidad.`
          );
        }

        // Standard mode (non-hands-free): 5-second advance warning before switch
        if (!handsFreeActive && prev === 6 && !fiveSecWarnedRef.current) {
          fiveSecWarnedRef.current = true;
          if (voiceEnabled && speechAvailable) {
            if (currentIndex < exercises.length - 1) {
              const nextName = exercises[currentIndex + 1].name;
              speakSpanish(
                `En cinco segundos cambiamos al siguiente ejercicio: ${nextName}.`
              );
            } else {
              speakSpanish('Últimos cinco segundos para terminar tu rutina.');
            }
          }
        }

        return prev - 1;
      });

      setElapsedTotalSeconds((acc) => acc + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    isPlaying,
    isCompleted,
    preCheckPending,
    isTransitioning,
    currentExercise,
    currentIndex,
    exercises,
    totalForCurrent,
    handsFreeActive,
    voiceEnabled,
    speechAvailable,
    triggerCompletion,
  ]);

  // Smooth 4s Inhale / 4s Exhale breathing pacemaker tick
  useEffect(() => {
    if (!isPlaying || isCompleted || preCheckPending) return;
    const interval = window.setInterval(() => {
      setBreathSeconds((prev) => prev + 0.2);
    }, 200);
    return () => window.clearInterval(interval);
  }, [isPlaying, isCompleted, preCheckPending]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      stopSpeech();
    } else {
      setIsPlaying(true);
    }
  };

  const handleToggleHandsFreeButton = () => {
    const next = !handsFreeActive;
    if (next && !voiceEnabled) {
      onToggleVoice(true);
    }
    onToggleHandsFree(next);
  };

  const handleGoTo = (targetIdx: number) => {
    if (targetIdx < 0) return;
    stopSpeech();
    setTransitionSecondsLeft(null);
    if (targetIdx >= exercises.length) {
      triggerCompletion();
      return;
    }
    setCurrentIndex(targetIdx);
    setSecondsLeft(exercises[targetIdx].plannedDurationSeconds);
    setBreathSeconds(0);
    fiveSecWarnedRef.current = false;
    midpointRemindedRef.current = false;
    spokenIndexRef.current = null;
    bowlIndexRef.current = null;
  };

  const handleRepeatRoutine = () => {
    stopSpeech();
    setCurrentIndex(0);
    setSecondsLeft(exercises[0]?.plannedDurationSeconds ?? 60);
    setTransitionSecondsLeft(null);
    setElapsedTotalSeconds(0);
    setBreathSeconds(0);
    setBeforeWellness(undefined);
    setAfterWellness(null);
    setPreCheckPending(false);
    fiveSecWarnedRef.current = false;
    midpointRemindedRef.current = false;
    spokenIndexRef.current = null;
    bowlIndexRef.current = null;
    savedCompletionRef.current = false;
    setIsCompleted(false);
    setIsPlaying(true);
  };

  const handleCompletePreCheck = (snapshot: WellnessSnapshot) => {
    setBeforeWellness(snapshot);
    setPreCheckPending(false);
    setIsPlaying(true);
  };

  const handleSkipPreCheck = () => {
    setBeforeWellness(undefined);
    setPreCheckPending(false);
    setIsPlaying(true);
  };

  const handleSavePostWellness = (snapshot: WellnessSnapshot) => {
    setAfterWellness(snapshot);
    onSaveWellnessRecord({
      id: `wellness-${Date.now()}`,
      timestamp: new Date().toISOString(),
      planTitle: plan.title,
      before: beforeWellness,
      after: snapshot,
    });
  };

  // Pre-session optional 3-second wellness check-in
  if (preCheckPending && !isCompleted) {
    return (
      <section aria-label="Chequeo rápido antes de empezar" className="space-y-6">
        <WellnessCheckForm
          mode="before"
          planTitle={plan.title}
          onSubmit={handleCompletePreCheck}
          onSkip={handleSkipPreCheck}
        />
      </section>
    );
  }

  // Breathing 4s inhale / 4s exhale math
  const cyclePos = breathSeconds % 8;
  const isInhaling = cyclePos < 4;
  const phaseFraction = isInhaling ? cyclePos / 4 : 1 - (cyclePos - 4) / 4;
  const breathScale = isPlaying ? 0.72 + phaseFraction * 0.34 : 0.84;

  // Overall routine progress percentage
  const sessionProgressPct = Math.round(
    ((currentIndex + (1 - secondsLeft / totalForCurrent)) / exercises.length) * 100
  );

  // Circular countdown geometry (switches cleanly to 5s ring during Hands-Free transition)
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const timerFraction = isTransitioning
    ? (transitionSecondsLeft ?? 0) / TRANSITION_PAUSE_SECONDS
    : totalForCurrent > 0
      ? secondsLeft / totalForCurrent
      : 0;
  const dashOffset = circumference * (1 - timerFraction);

  if (isCompleted) {
    const practicedTotalSeconds = Math.max(
      elapsedTotalSeconds,
      plan.totalDurationSeconds
    );
    const practicedMinutesNumber = Math.max(
      1,
      Math.round(practicedTotalSeconds / 60)
    );
    const practicedMinutes = formatMinutes(practicedTotalSeconds);
    const completedWholeProgram =
      plan.programContext &&
      typeof programCompletedCount === 'number' &&
      programCompletedCount >= plan.programContext.program;

    const handleShareSession = async () => {
      const text = buildSessionShareMessage({
        streakDays: Math.max(1, currentStreak),
        practicedMinutes: practicedMinutesNumber,
        planTitle: plan.title,
      });
      const result = await shareAchievement({
        title: 'Mi práctica de Tai Chi en Silla',
        text,
      });
      if (result === 'shared') {
        setShareFeedback('¡Logro compartido con éxito!');
      } else if (result === 'copied') {
        setShareFeedback('¡Mensaje copiado! Listo para pegar en WhatsApp.');
      } else if (result === 'failed') {
        setShareFeedback('No se pudo copiar automáticamente en este navegador.');
      }
      if (result !== 'cancelled') {
        window.setTimeout(() => setShareFeedback(null), 4500);
      }
    };

    const suggestedPostStiffness = (
      beforeWellness ? Math.max(1, beforeWellness.stiffness - 1) : 2
    ) as StiffnessLevel;

    return (
      <section
        aria-labelledby="completion-heading"
        className="max-w-3xl mx-auto bg-white border border-[#E5E0D8] rounded-2xl p-6 sm:p-10 space-y-8 text-center"
      >
        {isFullscreen && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="min-h-[48px] px-4 py-2 rounded-xl border border-[#C6D8D1] bg-[#FAF8F5] hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-meta inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Minimize2 className="w-5 h-5 text-[#4D7C6F]" />
              <span>Salir de pantalla completa</span>
            </button>
          </div>
        )}
        <div className="space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#EEF4F1] border border-[#C6D8D1] text-[#4D7C6F] flex items-center justify-center mx-auto">
            <Award className="w-9 h-9" />
          </div>
          <p className="type-meta font-semibold text-[#4D7C6F]">
            Sesión finalizada · {plan.title}
          </p>
          <h1 id="completion-heading" className="type-h1 text-[#1F2937]">
            ¡Enhorabuena por completar tu práctica!
          </h1>
          <p className="type-lead text-[#4B5563] max-w-xl mx-auto">
            Has cuidado tus articulaciones, tu postura y tu respiración con
            calma. Tómate unos instantes antes de ponerte de pie.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 py-6 border-y border-[#E5E0D8]">
          <div>
            <p className="type-meta text-[#4B5563]">Practicado</p>
            <p className="type-h3 text-[#1F2937] tabular-nums mt-1">
              {practicedMinutes}
            </p>
          </div>
          <div>
            <p className="type-meta text-[#4B5563]">Ejercicios</p>
            <p className="type-h3 text-[#1F2937] tabular-nums mt-1">
              {exercises.length} de {exercises.length}
            </p>
          </div>
          <div>
            <p className="type-meta text-[#4B5563]">Racha actual</p>
            <p className="type-h3 text-[#4D7C6F] tabular-nums mt-1">
              {Math.max(1, currentStreak)}{' '}
              {Math.max(1, currentStreak) === 1 ? 'día' : 'días'}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#EEF4F1] border border-[#C6D8D1] flex items-center justify-center gap-3 text-[#1F2937]">
          <CheckCircle2 className="w-6 h-6 text-[#4D7C6F] shrink-0" />
          <p className="type-meta font-semibold">
            {plan.programContext
              ? `Día ${plan.programContext.day} del Reto de ${plan.programContext.program} Días registrado automáticamente.`
              : 'Tu sesión se ha guardado automáticamente en tu historial local.'}
          </p>
        </div>

        {/* Post-Session Wellness Check-in or Before/After Comparison Card */}
        {afterWellness ? (
          <WellnessComparisonCard
            before={beforeWellness}
            after={afterWellness}
          />
        ) : (
          <WellnessCheckForm
            mode="after"
            initialMood="bien"
            initialStiffness={suggestedPostStiffness}
            onSubmit={handleSavePostWellness}
          />
        )}

        <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 pt-2">
          {completedWholeProgram && plan.programContext && onOpenDiploma && (
            <button
              type="button"
              onClick={() => onOpenDiploma(plan.programContext!.program)}
              className="min-h-[54px] px-7 py-3.5 rounded-xl bg-[#B68D40] hover:bg-[#9C7631] text-white font-semibold type-btn transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Award className="w-5 h-5" />
              <span>Ver mi Diploma</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleShareSession()}
            className="min-h-[54px] px-6 py-3.5 rounded-xl border border-[#C6D8D1] bg-[#EEF4F1] hover:bg-[#DFECE7] text-[#1F2937] font-semibold type-btn transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            {shareFeedback ? (
              <Check className="w-5 h-5 text-[#4D7C6F]" />
            ) : (
              <Share2 className="w-5 h-5 text-[#4D7C6F]" />
            )}
            <span>Compartir mi logro</span>
          </button>

          <button
            type="button"
            onClick={onReturnToPlan}
            className="min-h-[54px] px-7 py-3.5 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-btn transition-colors whitespace-nowrap cursor-pointer"
          >
            Volver a Mi Plan
          </button>
          <button
            type="button"
            onClick={handleRepeatRoutine}
            className="min-h-[54px] px-6 py-3.5 rounded-xl border border-[#C6D8D1] bg-white hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-btn transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-5 h-5 text-[#4D7C6F]" />
            <span>Repetir rutina</span>
          </button>
        </div>

        {shareFeedback && (
          <p
            role="status"
            aria-live="polite"
            className="type-meta font-semibold text-[#4D7C6F]"
          >
            {shareFeedback}
          </p>
        )}
      </section>
    );
  }

  if (!currentExercise) return null;

  const displayedExercise =
    isTransitioning && nextExercise ? nextExercise : currentExercise;

  return (
    <section
      aria-labelledby="active-exercise-title"
      className={isFullscreen ? 'space-y-5' : 'space-y-6'}
    >
      {/* Top Title Bar with Fullscreen / Caregiver Mode Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <p
            className={`font-semibold text-[#4D7C6F] tabular-nums ${
              isFullscreen ? 'text-lg sm:text-xl' : 'type-meta'
            }`}
          >
            {isTransitioning
              ? `Pausa de transición · Siguiente: ejercicio ${currentIndex + 2} de ${exercises.length}`
              : `Ejercicio ${currentIndex + 1} de ${exercises.length} · ${plan.title}`}
          </p>
          <h1
            id="active-exercise-title"
            className={
              isFullscreen
                ? 'font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#1F2937] leading-tight'
                : 'type-h2 text-[#1F2937]'
            }
          >
            {isTransitioning && nextExercise
              ? `Prepárate: ${nextExercise.name}`
              : currentExercise.name}
          </h1>
        </div>

        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-pressed={isFullscreen}
          className={`shrink-0 self-start rounded-xl font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${
            isFullscreen
              ? 'min-h-[54px] px-5 py-3 bg-[#4D7C6F] hover:bg-[#3D655A] text-white border-2 border-[#4D7C6F] text-[17px]'
              : 'min-h-[48px] px-4 py-2.5 border-2 border-[#C6D8D1] bg-white hover:bg-[#EEF4F1] text-[#1F2937] type-meta'
          }`}
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="w-5 h-5 shrink-0" />
              <span>Salir de pantalla completa</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-5 h-5 text-[#4D7C6F] shrink-0" />
              <span>Pantalla completa</span>
            </>
          )}
        </button>
      </div>

      {/* Audio, Hands-Free & Zen Sound Controls Bar */}
      <div className="bg-white border border-[#E5E0D8] rounded-2xl p-4 space-y-3">
        <div
          role="group"
          aria-label="Controles de voz, modo manos libres y sonido zen"
          className="flex flex-wrap items-center gap-2.5"
        >
          {/* Prominent Hands-Free / Voice-Only Switch */}
          {speechAvailable && (
            <button
              type="button"
              role="switch"
              aria-checked={handsFreeActive}
              onClick={handleToggleHandsFreeButton}
              className={`min-h-[48px] px-4 py-2 rounded-xl border-2 font-semibold text-[15px] transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                handsFreeActive
                  ? 'bg-[#4D7C6F] border-[#4D7C6F] text-white'
                  : 'bg-[#FAF8F5] border-[#C6D8D1] text-[#1F2937] hover:bg-[#EEF4F1]'
              }`}
            >
              <Headphones className="w-5 h-5 shrink-0" />
              <span>
                Modo Manos Libres: {handsFreeActive ? 'Activo' : 'Desactivado'}
              </span>
            </button>
          )}

          {/* Voice Guidance Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={voiceEnabled}
            disabled={!speechAvailable}
            onClick={() => onToggleVoice(!voiceEnabled)}
            className={`min-h-[48px] px-4 py-2 rounded-xl border-2 font-semibold text-[15px] transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              voiceEnabled && speechAvailable
                ? 'bg-[#EEF4F1] border-[#4D7C6F] text-[#1F2937]'
                : 'bg-[#FAF8F5] border-[#E5E0D8] text-[#4B5563]'
            }`}
          >
            {voiceEnabled && speechAvailable ? (
              <Volume2 className="w-5 h-5 text-[#4D7C6F] shrink-0" />
            ) : (
              <VolumeX className="w-5 h-5 text-[#4B5563] shrink-0" />
            )}
            <span>
              {speechAvailable
                ? voiceEnabled
                  ? 'Voz guiada: Activada'
                  : 'Voz guiada: Silenciada'
                : 'Voz no compatible'}
            </span>
          </button>

          {speechAvailable && (
            <button
              type="button"
              onClick={() => {
                if (!voiceEnabled) onToggleVoice(true);
                speakCurrentExercise(currentIndex);
              }}
              className="min-h-[48px] px-4 py-2 rounded-xl border border-[#E5E0D8] bg-white hover:bg-[#FAF8F5] text-[#1F2937] font-semibold text-[15px] transition-colors whitespace-nowrap cursor-pointer"
            >
              Repetir voz
            </button>
          )}

          {/* Tibetan Bowl (Gentle Gong) Switch */}
          {webAudioAvailable && (
            <button
              type="button"
              role="switch"
              aria-checked={zenAudio.bowlEnabled}
              onClick={() => {
                const nextEnabled = !zenAudio.bowlEnabled;
                onUpdateZenAudio({ ...zenAudio, bowlEnabled: nextEnabled });
                if (nextEnabled) {
                  playTibetanBowl('start');
                }
              }}
              className={`min-h-[48px] px-4 py-2 rounded-xl border-2 font-semibold text-[15px] transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                zenAudio.bowlEnabled
                  ? 'bg-[#EEF4F1] border-[#4D7C6F] text-[#1F2937]'
                  : 'bg-[#FAF8F5] border-[#E5E0D8] text-[#4B5563]'
              }`}
            >
              {zenAudio.bowlEnabled ? (
                <Bell className="w-5 h-5 text-[#4D7C6F] shrink-0" />
              ) : (
                <BellOff className="w-5 h-5 text-[#4B5563] shrink-0" />
              )}
              <span>
                Cuenco Tibetano: {zenAudio.bowlEnabled ? 'Activado' : 'Silenciado'}
              </span>
            </button>
          )}

          {/* Ambient Zen Sound Switch */}
          {webAudioAvailable && (
            <button
              type="button"
              role="switch"
              aria-checked={zenAudio.ambientEnabled}
              onClick={() =>
                onUpdateZenAudio({
                  ...zenAudio,
                  ambientEnabled: !zenAudio.ambientEnabled,
                })
              }
              className={`min-h-[48px] px-4 py-2 rounded-xl border-2 font-semibold text-[15px] transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                zenAudio.ambientEnabled
                  ? 'bg-[#EEF4F1] border-[#4D7C6F] text-[#1F2937]'
                  : 'bg-[#FAF8F5] border-[#E5E0D8] text-[#4B5563]'
              }`}
            >
              {zenAudio.ambientMode === 'rain' ? (
                <CloudRain
                  className={`w-5 h-5 shrink-0 ${
                    zenAudio.ambientEnabled ? 'text-[#4D7C6F]' : 'text-[#4B5563]'
                  }`}
                />
              ) : zenAudio.ambientMode === 'stream' ? (
                <Waves
                  className={`w-5 h-5 shrink-0 ${
                    zenAudio.ambientEnabled ? 'text-[#4D7C6F]' : 'text-[#4B5563]'
                  }`}
                />
              ) : zenAudio.ambientMode === 'bamboo' ? (
                <Wind
                  className={`w-5 h-5 shrink-0 ${
                    zenAudio.ambientEnabled ? 'text-[#4D7C6F]' : 'text-[#4B5563]'
                  }`}
                />
              ) : (
                <Music
                  className={`w-5 h-5 shrink-0 ${
                    zenAudio.ambientEnabled ? 'text-[#4D7C6F]' : 'text-[#4B5563]'
                  }`}
                />
              )}
              <span>
                Sonido ambiente: {zenAudio.ambientEnabled ? 'Activado' : 'Silenciado'}
              </span>
            </button>
          )}

          {/* Soundscape texture selector when ambient sound is active */}
          {webAudioAvailable && zenAudio.ambientEnabled && (
            <div
              role="radiogroup"
              aria-label="Tipo de sonido ambiente"
              className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8]"
            >
              {(
                [
                  { id: 'drone', label: 'Armonía Zen' },
                  { id: 'rain', label: 'Lluvia suave' },
                  { id: 'stream', label: 'Arroyo' },
                  { id: 'bamboo', label: 'Viento en bambú' },
                ] as const
              ).map((option) => {
                const selected = zenAudio.ambientMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() =>
                      onUpdateZenAudio({ ...zenAudio, ambientMode: option.id })
                    }
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#4D7C6F] text-white'
                        : 'text-[#1F2937] hover:bg-white'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {handsFreeActive && (
          <p className="text-[14px] text-[#4B5563]">
            Modo Solo Voz activo: puedes cerrar los ojos o dejar el dispositivo a un
            lado. La voz te avisará en la pausa de 5 segundos entre ejercicios y te
            recordará la respiración a mitad de cada movimiento.
          </p>
        )}
      </div>

      {/* Serene 5-second Hands-Free Transition Banner */}
      {isTransitioning && nextExercise && (
        <div
          role="status"
          aria-live="polite"
          className="bg-[#FBF1ED] border border-[#EBD5CC] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <p className="type-meta font-semibold text-[#A34E36] tabular-nums">
              Descansa un momento · Siguiente en {transitionSecondsLeft} s
            </p>
            <p className="type-lead font-semibold text-[#1F2937]">
              Prepárate para: {nextExercise.name}
            </p>
          </div>
          <button
            type="button"
            onClick={advanceAfterTransition}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-meta transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Empezar ya
          </button>
        </div>
      )}

      {/* Full Session Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between type-meta text-[#4B5563] tabular-nums">
          <span>Progreso de la sesión</span>
          <span>{Math.min(100, Math.max(0, sessionProgressPct))}%</span>
        </div>
        <div
          className="w-full h-3 rounded-full bg-[#E5E0D8] overflow-hidden"
          role="progressbar"
          aria-valuenow={Math.min(100, Math.max(0, sessionProgressPct))}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progreso total de la sesión"
        >
          <div
            className="h-full bg-[#4D7C6F] rounded-full transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(2, sessionProgressPct))}%` }}
          />
        </div>
      </div>

      {/* Main Guided Player Card */}
      <div
        className={`grid grid-cols-1 lg:grid-cols-12 items-start ${
          isFullscreen ? 'gap-6 lg:gap-10' : 'gap-6 lg:gap-8'
        }`}
      >
        {/* Left/Center Visual Stage: Large Centered Illustration + Breathing Pacemaker + Circular Timer */}
        <div
          className={`lg:col-span-6 bg-white border border-[#E5E0D8] rounded-2xl flex flex-col items-center ${
            isFullscreen ? 'p-6 sm:p-10 space-y-8' : 'p-6 sm:p-8 space-y-6'
          }`}
        >
          {/* Large Centered SVG Illustration with living 8s breathing cycle + discreet pause toggle */}
          <div
            className={`mx-auto ${
              isFullscreen
                ? 'w-72 sm:w-80 lg:w-96'
                : 'w-56 sm:w-64'
            }`}
          >
            <ExerciseIllustration
              svgPose={displayedExercise.svgPose}
              title={displayedExercise.name}
              className={
                isFullscreen
                  ? 'w-72 h-72 sm:w-80 sm:h-80 lg:w-96 lg:h-96'
                  : 'w-56 h-56 sm:w-64 sm:h-64'
              }
              animate={true}
              paused={!svgAnimationEnabled || !isPlaying}
              showPauseToggle={true}
              onTogglePause={onToggleSvgAnimation}
            />
          </div>

          {/* Visual Breathing Pacemaker right under the illustration (4s Inhale / 4s Exhale) */}
          <div
            className={`w-full rounded-2xl bg-[#EEF4F1] border border-[#C6D8D1] flex flex-col sm:flex-row items-center justify-center text-center sm:text-left ${
              isFullscreen ? 'p-6 gap-6' : 'p-5 gap-5'
            }`}
            aria-live="polite"
          >
            <div
              className={`relative flex items-center justify-center shrink-0 ${
                isFullscreen ? 'w-24 h-24' : 'w-20 h-20'
              }`}
            >
              <div className="absolute inset-0 rounded-full border-2 border-[#B9CEC6]" />
              <div
                className={`rounded-full bg-[#4D7C6F]/25 border-2 border-[#4D7C6F] flex items-center justify-center will-change-transform ${
                  isFullscreen ? 'w-20 h-20' : 'w-16 h-16'
                }`}
                style={{
                  transform: `scale(${breathScale.toFixed(3)})`,
                  transition: 'transform 220ms linear',
                }}
              >
                <Wind
                  className={
                    isFullscreen
                      ? 'w-8 h-8 text-[#4D7C6F]'
                      : 'w-6 h-6 text-[#4D7C6F]'
                  }
                />
              </div>
            </div>
            <div className="space-y-1">
              <p
                className={
                  isFullscreen
                    ? 'font-display text-2xl sm:text-3xl font-semibold text-[#1F2937]'
                    : 'type-h3 text-[#1F2937]'
                }
              >
                {isTransitioning
                  ? 'Respira hondo y descansa'
                  : isPlaying
                    ? isInhaling
                      ? 'Inhala… (4 seg)'
                      : 'Exhala… (4 seg)'
                    : 'Respiración pausada'}
              </p>
              <p
                className={
                  isFullscreen
                    ? 'text-lg sm:text-xl text-[#4B5563]'
                    : 'type-meta text-[#4B5563]'
                }
              >
                {displayedExercise.breathCue}
              </p>
            </div>
          </div>

          {/* Circular Countdown Timer & Wide Tactile Controls */}
          <div className="w-full pt-2 flex flex-col sm:flex-row items-center gap-6 justify-between">
            <div
              className={`relative flex items-center justify-center shrink-0 ${
                isFullscreen ? 'w-44 h-44 sm:w-52 sm:h-52' : 'w-36 h-36'
              }`}
            >
              <svg
                className="w-full h-full -rotate-90"
                viewBox="0 0 150 150"
                aria-hidden="true"
              >
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="#E5E0D8"
                  strokeWidth="10"
                />
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke={
                    isTransitioning || (secondsLeft <= 5 && isPlaying)
                      ? '#C26D53'
                      : '#4D7C6F'
                  }
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  style={{ transition: 'stroke-dashoffset 0.35s linear' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span
                  className={`font-display font-semibold text-[#1F2937] tabular-nums leading-none ${
                    isFullscreen ? 'text-4xl sm:text-5xl' : 'text-3xl'
                  }`}
                >
                  {isTransitioning
                    ? `0:0${transitionSecondsLeft ?? 0}`
                    : formatClock(secondsLeft)}
                </span>
                <span
                  className={`font-medium text-[#4B5563] mt-1 ${
                    isFullscreen ? 'text-base sm:text-lg' : 'text-[13px]'
                  }`}
                >
                  {isTransitioning
                    ? 'Transición'
                    : secondsLeft <= 5 && isPlaying
                      ? 'Cambiando…'
                      : isPlaying
                        ? 'Restante'
                        : 'En pausa'}
                </span>
              </div>
            </div>

            {/* Wide Accessible Transport Controls */}
            <div className="flex-1 w-full space-y-3">
              <button
                type="button"
                onClick={handleTogglePlay}
                className={`w-full rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold transition-colors flex items-center justify-center gap-2.5 whitespace-nowrap cursor-pointer ${
                  isFullscreen
                    ? 'min-h-[64px] px-7 py-4 text-xl sm:text-2xl'
                    : 'min-h-[56px] px-6 py-3.5 type-btn'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause
                      className={
                        isFullscreen
                          ? 'w-7 h-7 fill-current'
                          : 'w-6 h-6 fill-current'
                      }
                    />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play
                      className={
                        isFullscreen
                          ? 'w-7 h-7 fill-current'
                          : 'w-6 h-6 fill-current'
                      }
                    />
                    <span>
                      {secondsLeft < totalForCurrent ? 'Reanudar' : 'Iniciar'}
                    </span>
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={currentIndex === 0 && !isTransitioning}
                  onClick={() =>
                    handleGoTo(isTransitioning ? currentIndex : currentIndex - 1)
                  }
                  className={`rounded-xl border border-[#C6D8D1] bg-white hover:bg-[#EEF4F1] text-[#1F2937] font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    isFullscreen
                      ? 'min-h-[58px] px-5 py-3.5 text-lg sm:text-xl'
                      : 'min-h-[52px] px-4 py-3 type-meta'
                  }`}
                >
                  <SkipBack className="w-5 h-5 shrink-0" />
                  <span>Anterior</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleGoTo(currentIndex + 1)}
                  className={`rounded-xl border border-[#C6D8D1] bg-white hover:bg-[#EEF4F1] text-[#1F2937] font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${
                    isFullscreen
                      ? 'min-h-[58px] px-5 py-3.5 text-lg sm:text-xl'
                      : 'min-h-[52px] px-4 py-3 type-meta'
                  }`}
                >
                  <span>
                    {currentIndex === exercises.length - 1
                      ? 'Finalizar'
                      : 'Siguiente'}
                  </span>
                  <SkipForward className="w-5 h-5 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Zone: Clear Step-by-Step Instructions & Benefit */}
        <div
          className={`lg:col-span-6 bg-white border border-[#E5E0D8] rounded-2xl ${
            isFullscreen ? 'p-6 sm:p-10 space-y-8' : 'p-6 sm:p-8 space-y-6'
          }`}
        >
          <div className="space-y-2 pb-5 border-b border-[#E5E0D8]">
            <p
              className={`font-semibold text-[#A34E36] ${
                isFullscreen ? 'text-lg' : 'type-meta'
              }`}
            >
              Beneficio principal
            </p>
            <p
              className={
                isFullscreen
                  ? 'text-xl sm:text-2xl text-[#1F2937] leading-relaxed'
                  : 'type-lead text-[#1F2937]'
              }
            >
              {displayedExercise.benefit}
            </p>
          </div>

          <div className={isFullscreen ? 'space-y-5' : 'space-y-4'}>
            <h2
              className={
                isFullscreen
                  ? 'font-display text-2xl sm:text-3xl font-semibold text-[#1F2937]'
                  : 'type-h3 text-[#1F2937]'
              }
            >
              Cómo hacerlo paso a paso
            </h2>
            <ol className={isFullscreen ? 'space-y-4' : 'space-y-3.5'}>
              {displayedExercise.steps.map((stepText, idx) => (
                <li
                  key={idx}
                  className={`flex items-start gap-4 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] ${
                    isFullscreen ? 'p-5 sm:p-6' : 'p-4'
                  }`}
                >
                  <span
                    className={`rounded-lg bg-[#4D7C6F] text-white font-semibold flex items-center justify-center shrink-0 tabular-nums mt-0.5 ${
                      isFullscreen
                        ? 'w-11 h-11 text-xl'
                        : 'w-8 h-8 text-[16px]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span
                    className={
                      isFullscreen
                        ? 'text-xl sm:text-2xl lg:text-[26px] leading-relaxed font-medium text-[#1F2937]'
                        : 'type-body text-[#1F2937]'
                    }
                  >
                    {stepText}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {!isTransitioning && nextExercise && (
            <div
              className={`rounded-xl bg-[#FBF1ED] border border-[#EBD5CC] space-y-1 ${
                isFullscreen ? 'p-5' : 'p-4'
              }`}
            >
              <p
                className={`font-semibold text-[#A34E36] ${
                  isFullscreen ? 'text-lg' : 'type-meta'
                }`}
              >
                A continuación
              </p>
              <p
                className={
                  isFullscreen
                    ? 'text-xl sm:text-2xl font-semibold text-[#1F2937]'
                    : 'type-body text-[#1F2937]'
                }
              >
                {nextExercise.name}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
