import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Play,
  Printer,
  SlidersHorizontal,
  Trash2,
  Wind,
} from 'lucide-react';
import {
  CompletedSession,
  CustomRoutine,
  DailyReminderPreference,
  Exercise,
  ExpressKitId,
  PersonalPlan,
  ProgramProgress,
  ProgramType,
  WellnessCheckRecord,
} from '../types/taichi';
import { CATEGORY_META_MAP } from '../utils/categoriesMeta';
import {
  BODY_CATEGORY_LABELS,
  formatClock,
  formatMinutes,
  GOAL_OPTIONS,
  MOBILITY_OPTIONS,
} from '../utils/routineEngine';
import { calculateProgressStats } from '../utils/storage';
import { ExerciseIllustration } from './ExerciseIllustration';
import { GuidedProgramsSection } from './GuidedProgramsSection';
import { BackupSection } from './BackupSection';
import { ExpressKitSection } from './ExpressKitSection';
import { WellnessEvolutionCard } from './WellnessEvolutionCard';
import { CustomRoutinesSection } from './CustomRoutinesSection';
import { DailyReminderCard } from './DailyReminderCard';
import { MonthlyConsistencyCalendar } from './MonthlyConsistencyCalendar';

interface PersonalPlanViewProps {
  plan: PersonalPlan;
  sessions: CompletedSession[];
  wellnessRecords: WellnessCheckRecord[];
  customRoutines: CustomRoutine[];
  dailyReminder: DailyReminderPreference;
  svgAnimationEnabled: boolean;
  programProgress: ProgramProgress;
  onStartRoutine: (startIndex?: number) => void;
  onPrintActivePlanVisualSheet: () => void;
  onSelectExpressKit: (kitId: ExpressKitId) => void;
  onStartCustomRoutine: (routine: CustomRoutine, exercises: Exercise[]) => void;
  onPrintCustomRoutine: (routine: CustomRoutine, exercises: Exercise[]) => void;
  onDeleteCustomRoutine: (routineId: string) => void;
  onOpenLibraryBuilder: () => void;
  onUpdateDailyReminder: (next: DailyReminderPreference) => void;
  onChangePreferences: () => void;
  onClearHistory: () => void;
  onSelectProgram: (program: ProgramType) => void;
  onStartProgramDay: (dayPlan: PersonalPlan) => void;
  onToggleMarkDay: (program: ProgramType, day: number) => void;
  onOpenDiploma: (program: ProgramType) => void;
  onExportBackup: () => void;
  onRestoreBackup: (rawJsonText: string) => { ok: boolean; message: string };
}

export const PersonalPlanView: React.FC<PersonalPlanViewProps> = ({
  plan,
  sessions,
  wellnessRecords,
  customRoutines,
  dailyReminder,
  svgAnimationEnabled,
  programProgress,
  onStartRoutine,
  onPrintActivePlanVisualSheet,
  onSelectExpressKit,
  onStartCustomRoutine,
  onPrintCustomRoutine,
  onDeleteCustomRoutine,
  onOpenLibraryBuilder,
  onUpdateDailyReminder,
  onChangePreferences,
  onClearHistory,
  onSelectProgram,
  onStartProgramDay,
  onToggleMarkDay,
  onOpenDiploma,
  onExportBackup,
  onRestoreBackup,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(
    plan.exercises[0]?.id ?? null
  );
  const [confirmResetHistory, setConfirmResetHistory] = useState(false);

  const stats = calculateProgressStats(sessions);

  const formatSessionDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('es-ES', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  };

  return (
    <section aria-labelledby="plan-title" className="space-y-10">
      {/* 3-Minute Express Relief Kit (Immediate access at top of Mi Plan) */}
      <ExpressKitSection onSelectExpressKit={onSelectExpressKit} />

      {/* Main Plan Card */}
      <div className="bg-white border border-[#E5E0D8] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <p className="type-meta font-semibold text-[#4D7C6F]">
              Mi Plan Personal · Nivel {MOBILITY_OPTIONS[plan.answers.mobility].short} ·{' '}
              {GOAL_OPTIONS[plan.answers.goal].short}
            </p>
            <h1 id="plan-title" className="type-h1 text-[#1F2937]">
              {plan.title}
            </h1>
            <p className="type-lead text-[#4B5563]">
              Rutina de {plan.exercises.length} ejercicios ({formatMinutes(plan.totalDurationSeconds)})
              lista para practicar en casa con calma, o para imprimir y tener a mano.
            </p>
            {plan.answers.preferredCategories &&
              plan.answers.preferredCategories.length > 0 && (
                <p className="type-meta text-[#4B5563]">
                  <span className="font-semibold text-[#1F2937]">
                    Zonas combinadas:
                  </span>{' '}
                  {plan.answers.preferredCategories
                    .map((cat) => CATEGORY_META_MAP[cat]?.shortLabel ?? cat)
                    .join(' · ')}
                </p>
              )}
          </div>

          <div className="no-print flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onStartRoutine(0)}
              className="min-h-[54px] px-7 py-3.5 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-btn transition-colors flex items-center justify-center gap-2.5 whitespace-nowrap cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Comenzar Rutina</span>
            </button>

            <button
              type="button"
              onClick={onPrintActivePlanVisualSheet}
              className="min-h-[54px] px-5 py-3.5 rounded-xl border border-[#C6D8D1] bg-white hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-btn transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-5 h-5 text-[#4D7C6F]" />
              <span>Imprimir lámina visual</span>
            </button>

            <button
              type="button"
              onClick={onChangePreferences}
              className="min-h-[54px] px-5 py-3.5 rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-btn transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <SlidersHorizontal className="w-5 h-5 text-[#4D7C6F]" />
              <span>Cambiar preferencias</span>
            </button>
          </div>
        </div>

        {/* Integrated Progress Summary Strip (Hidden on print) */}
        <div className="no-print pt-6 border-t border-[#E5E0D8] grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-6 grid grid-cols-3 gap-4">
            <div>
              <p className="type-meta text-[#4B5563]">Sesiones</p>
              <p className="type-h3 text-[#1F2937] tabular-nums mt-0.5">
                {stats.totalSessions}
              </p>
            </div>
            <div>
              <p className="type-meta text-[#4B5563]">Acumulado</p>
              <p className="type-h3 text-[#1F2937] tabular-nums mt-0.5">
                {stats.totalMinutes} min
              </p>
            </div>
            <div>
              <p className="type-meta text-[#4B5563]">Racha</p>
              <p className="type-h3 text-[#4D7C6F] tabular-nums mt-0.5">
                {stats.currentStreak} {stats.currentStreak === 1 ? 'día' : 'días'}
              </p>
            </div>
          </div>

          <div className="md:col-span-6">
            <div
              className="grid grid-cols-7 gap-1.5"
              aria-label="Actividad de los últimos 7 días"
            >
              {stats.last7Days.map((day) => (
                <div
                  key={day.key}
                  className={`rounded-xl py-2 px-1 text-center border flex flex-col items-center gap-1 ${
                    day.completed
                      ? 'bg-[#EEF4F1] border-[#4D7C6F]'
                      : day.isToday
                        ? 'bg-[#FBF1ED] border-[#C26D53]'
                        : 'bg-[#FAF8F5] border-[#E5E0D8]'
                  }`}
                >
                  <span className="text-[12px] font-semibold text-[#4B5563]">
                    {day.weekday}
                  </span>
                  <span className="text-[14px] font-semibold text-[#1F2937] tabular-nums">
                    {day.dayNum}
                  </span>
                  <span
                    aria-label={day.completed ? 'Practicado' : 'Pendiente'}
                    className={`w-5 h-5 rounded-full flex items-center justify-center ${
                      day.completed
                        ? 'bg-[#4D7C6F] text-white'
                        : 'border border-[#D1CBC0] text-transparent'
                    }`}
                  >
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Monthly Visual Consistency Calendar */}
        <MonthlyConsistencyCalendar sessions={sessions} />

        {/* Wellness Before/After Evolution Mini Bar Chart */}
        <WellnessEvolutionCard records={wellnessRecords} />
      </div>

      {/* 7-Day & 21-Day Progressive Guided Programs Section */}
      <GuidedProgramsSection
        progress={programProgress}
        onSelectProgram={onSelectProgram}
        onStartProgramDay={onStartProgramDay}
        onToggleMarkDay={onToggleMarkDay}
        onOpenDiploma={onOpenDiploma}
      />

      {/* User-Created Custom Routines ("Mis Rutinas Creadas") */}
      <CustomRoutinesSection
        routines={customRoutines}
        onStartRoutine={onStartCustomRoutine}
        onPrintRoutine={onPrintCustomRoutine}
        onDeleteRoutine={onDeleteCustomRoutine}
        onOpenLibraryBuilder={onOpenLibraryBuilder}
      />

      {/* Daily Practice Reminder + .ics Calendar Export */}
      <DailyReminderCard
        reminder={dailyReminder}
        onUpdateReminder={onUpdateDailyReminder}
      />

      {/* Ordered Sequence of Exercises */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
          <h2 className="type-h2 text-[#1F2937]">
            Ejercicios de tu rutina ({plan.exercises.length})
          </h2>
          <p className="no-print type-meta text-[#4B5563]">
            Abre cualquier ejercicio para consultar los pasos antes de comenzar
          </p>
        </div>

        <ol className="space-y-4">
          {plan.exercises.map((exercise, idx) => {
            const isOpen = expandedId === exercise.id;
            return (
              <li
                key={exercise.id}
                className="print-break-inside-avoid bg-white border border-[#E5E0D8] rounded-2xl overflow-hidden"
              >
                <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 mx-auto sm:mx-0">
                    <ExerciseIllustration
                      svgPose={exercise.svgPose}
                      title={exercise.name}
                      paused={!svgAnimationEnabled}
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 type-meta text-[#4B5563] tabular-nums">
                      <span className="font-semibold text-[#4D7C6F]">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>
                        {CATEGORY_META_MAP[exercise.category]?.shortLabel ??
                          BODY_CATEGORY_LABELS[exercise.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatClock(exercise.plannedDurationSeconds)}</span>
                    </div>

                    <h3 className="type-h3 text-[#1F2937]">{exercise.name}</h3>
                    <p className="type-body text-[#4B5563]">{exercise.benefit}</p>
                  </div>

                  <div className="no-print flex items-center gap-2.5 sm:flex-col lg:flex-row shrink-0">
                    <button
                      type="button"
                      onClick={() => onStartRoutine(idx)}
                      className="flex-1 sm:flex-none min-h-[48px] px-4 py-2.5 rounded-xl bg-[#EEF4F1] hover:bg-[#DFECE7] text-[#1F2937] font-semibold type-meta transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-4 h-4 text-[#4D7C6F] fill-current" />
                      <span>Iniciar aquí</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId((prev) =>
                          prev === exercise.id ? null : exercise.id
                        )
                      }
                      aria-expanded={isOpen}
                      aria-controls={`steps-${exercise.id}`}
                      className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#E5E0D8] hover:bg-[#FAF8F5] text-[#1F2937] font-semibold type-meta transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <span>{isOpen ? 'Ocultar' : 'Ver pasos'}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div
                  id={`steps-${exercise.id}`}
                  className={`${
                    isOpen ? 'block' : 'hidden'
                  } print-show-steps px-5 sm:px-6 pb-6 pt-5 border-t border-[#E5E0D8] bg-[#FAF8F5]`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 space-y-3">
                      <h4 className="type-meta font-semibold text-[#1F2937]">
                        Pasos sencillos
                      </h4>
                      <ol className="space-y-2.5 list-decimal list-inside type-body text-[#1F2937]">
                        {exercise.steps.map((stepText, stepIdx) => (
                          <li key={stepIdx} className="leading-relaxed">
                            {stepText}
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="lg:col-span-5 flex flex-col justify-center">
                      <div className="p-4 rounded-xl bg-[#EEF4F1] border border-[#C6D8D1] space-y-1.5">
                        <div className="flex items-center gap-2 text-[#4D7C6F] font-semibold type-meta">
                          <Wind className="w-5 h-5 shrink-0" />
                          <span>Pauta de respiración</span>
                        </div>
                        <p className="type-body text-[#1F2937]">
                          {exercise.breathCue}.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Recent Local History Section (Hidden on print) */}
      {sessions.length > 0 && (
        <div className="no-print space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 className="type-h2 text-[#1F2937]">Sesiones recientes</h2>
            {confirmResetHistory ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="type-meta font-semibold text-[#A34E36]">
                  ¿Borrar todo el historial?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmResetHistory(false);
                  }}
                  className="min-h-[48px] px-4 py-2 rounded-xl bg-[#C26D53] hover:bg-[#A34E36] text-white font-semibold type-meta transition-colors whitespace-nowrap cursor-pointer"
                >
                  Sí, borrar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetHistory(false)}
                  className="min-h-[48px] px-4 py-2 rounded-xl border border-[#C6D8D1] bg-white text-[#1F2937] font-semibold type-meta transition-colors whitespace-nowrap cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmResetHistory(true)}
                className="self-start sm:self-auto min-h-[48px] px-4 py-2 rounded-xl border border-[#E5E0D8] bg-white hover:bg-[#FBF1ED] text-[#4B5563] hover:text-[#A34E36] font-semibold type-meta transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Limpiar historial</span>
              </button>
            )}
          </div>

          <ul className="bg-white border border-[#E5E0D8] rounded-2xl divide-y divide-[#E5E0D8]">
            {sessions.slice(0, 6).map((item) => (
              <li
                key={item.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div>
                  <p className="type-body font-semibold text-[#1F2937]">
                    {item.planTitle}
                  </p>
                  <p className="type-meta text-[#4B5563] capitalize">
                    {formatSessionDate(item.completedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2 type-meta text-[#4B5563] tabular-nums shrink-0">
                  <span className="font-semibold text-[#4D7C6F]">
                    {formatMinutes(item.durationSeconds)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.exercisesCompleted} ejercicios</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Local Backup & Restore Section (Hidden on print) */}
      <BackupSection
        onExportBackup={onExportBackup}
        onRestoreBackup={onRestoreBackup}
      />
    </section>
  );
};
