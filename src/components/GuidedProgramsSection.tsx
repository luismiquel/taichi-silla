import React, { useMemo, useState } from 'react';
import { Award, Calendar, Check, Lock, Play } from 'lucide-react';
import { PersonalPlan, ProgramProgress, ProgramType } from '../types/taichi';
import { CATEGORY_META_MAP } from '../utils/categoriesMeta';
import {
  buildProgramDayPlan,
  getProgramCurriculum,
} from '../utils/guidedPrograms';
import { formatMinutes } from '../utils/routineEngine';

interface GuidedProgramsSectionProps {
  progress: ProgramProgress;
  onSelectProgram: (program: ProgramType) => void;
  onStartProgramDay: (plan: PersonalPlan) => void;
  onToggleMarkDay: (program: ProgramType, day: number) => void;
  onOpenDiploma: (program: ProgramType) => void;
}

export const GuidedProgramsSection: React.FC<GuidedProgramsSectionProps> = ({
  progress,
  onSelectProgram,
  onStartProgramDay,
  onToggleMarkDay,
  onOpenDiploma,
}) => {
  const activeProgram = progress.activeProgram;
  const curriculum = useMemo(
    () => getProgramCurriculum(activeProgram),
    [activeProgram]
  );

  const completedList = progress.completedDays[activeProgram];
  const completedSet = useMemo(() => new Set(completedList), [completedList]);
  const completedCount = completedSet.size;
  const isFinished = completedCount >= activeProgram;
  const progressPct = Math.round((completedCount / activeProgram) * 100);

  // Highest unlocked day: next consecutive day after the highest completed day
  const nextRecommendedDay = useMemo(() => {
    for (let d = 1; d <= activeProgram; d++) {
      if (!completedSet.has(d)) return d;
    }
    return activeProgram;
  }, [activeProgram, completedSet]);

  const [selectedDayByProgram, setSelectedDayByProgram] = useState<
    Record<ProgramType, number>
  >({
    7: 1,
    21: 1,
  });

  const selectedDay = Math.min(
    activeProgram,
    selectedDayByProgram[activeProgram] || nextRecommendedDay
  );

  // Keep selected day synced when switching program if it hasn't been picked manually
  const activeDayDef =
    curriculum.find((d) => d.day === selectedDay) ?? curriculum[0];

  const activeDayPlan = useMemo(
    () => buildProgramDayPlan(activeProgram, activeDayDef.day),
    [activeProgram, activeDayDef.day]
  );

  const isDayUnlocked = (day: number) =>
    day === 1 ||
    completedSet.has(day) ||
    completedSet.has(day - 1) ||
    day <= nextRecommendedDay;

  return (
    <div className="no-print bg-white border border-[#E5E0D8] rounded-2xl p-6 sm:p-8 space-y-6">
      {/* Header & 7/21 Day Program Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-[#E5E0D8]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[#4D7C6F] font-semibold type-meta">
            <Calendar className="w-5 h-5 shrink-0" />
            <span>Programas Progresivos · 200 ejercicios del catálogo</span>
          </div>
          <h2 className="type-h2 text-[#1F2937]">
            Reto Guiado de {activeProgram} Días
          </h2>
          <p className="type-meta text-[#4B5563]">
            Cada día desbloquea una secuencia diferente para avanzar con calma y
            obtener tu diploma personalizado al finalizar.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Elegir duración del programa guiado"
          className="flex items-center gap-1.5 p-1.5 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] self-start lg:self-center shrink-0"
        >
          {([7, 21] as ProgramType[]).map((prog) => {
            const active = activeProgram === prog;
            const done = progress.completedDays[prog].length;
            return (
              <button
                key={prog}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  onSelectProgram(prog);
                  const next = (() => {
                    const set = new Set(progress.completedDays[prog]);
                    for (let d = 1; d <= prog; d++) {
                      if (!set.has(d)) return d;
                    }
                    return prog;
                  })();
                  setSelectedDayByProgram((prev) => ({ ...prev, [prog]: next }));
                }}
                className={`min-h-[48px] px-4 py-2 rounded-lg font-semibold text-[16px] transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#4D7C6F] text-white'
                    : 'text-[#1F2937] hover:bg-white'
                }`}
              >
                {prog === 7 ? 'Inicio 7 días' : 'Reto 21 días'} ({done}/{prog})
              </button>
            );
          })}
        </div>
      </div>

      {/* Progress Bar + Diploma Unlock Banner */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 type-meta tabular-nums">
          <span className="font-semibold text-[#1F2937]">
            Avance del programa: {completedCount} de {activeProgram} días completados
          </span>
          <span className="font-semibold text-[#4D7C6F]">{progressPct}%</span>
        </div>
        <div
          className="w-full h-3 rounded-full bg-[#E5E0D8] overflow-hidden"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progreso del reto de ${activeProgram} días`}
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isFinished ? 'bg-[#B68D40]' : 'bg-[#4D7C6F]'
            }`}
            style={{ width: `${Math.max(2, progressPct)}%` }}
          />
        </div>

        {isFinished && (
          <div className="p-5 rounded-2xl bg-[#FDF9EE] border-2 border-[#B68D40] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-white border border-[#B68D40] text-[#9C7631] flex items-center justify-center shrink-0">
                <Award className="w-7 h-7" />
              </div>
              <div>
                <h3 className="type-h3 text-[#1F2937]">
                  ¡Has completado los {activeProgram} días!
                </h3>
                <p className="type-meta text-[#4B5563]">
                  Ya puedes personalizar, imprimir o descargar tu Diploma Oficial de
                  Tai Chi en Silla.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenDiploma(activeProgram)}
              className="min-h-[52px] px-6 py-3 rounded-xl bg-[#B68D40] hover:bg-[#9C7631] text-white font-semibold type-btn transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Award className="w-5 h-5" />
              <span>Ver mi Diploma</span>
            </button>
          </div>
        )}
      </div>

      {/* Interactive Day Selector Grid */}
      <div
        role="group"
        aria-label={`Días del reto de ${activeProgram} días`}
        className={`grid gap-2.5 ${
          activeProgram === 7
            ? 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-7'
            : 'grid-cols-3 sm:grid-cols-7'
        }`}
      >
        {curriculum.map((item) => {
          const done = completedSet.has(item.day);
          const unlocked = isDayUnlocked(item.day);
          const selected = activeDayDef.day === item.day;

          return (
            <button
              key={item.day}
              type="button"
              disabled={!unlocked}
              aria-pressed={selected}
              onClick={() =>
                setSelectedDayByProgram((prev) => ({
                  ...prev,
                  [activeProgram]: item.day,
                }))
              }
              className={`min-h-[60px] p-2.5 rounded-xl border-2 transition-colors flex flex-col items-center justify-center gap-1 tabular-nums ${
                !unlocked
                  ? 'border-[#EFECE5] bg-[#FAF8F5] text-[#9CA3AF] cursor-not-allowed'
                  : selected
                    ? 'border-[#4D7C6F] bg-[#EEF4F1] text-[#1F2937] cursor-pointer'
                    : done
                      ? 'border-[#C6D8D1] bg-white hover:bg-[#EEF4F1] text-[#1F2937] cursor-pointer'
                      : 'border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#8FB0A6] text-[#1F2937] cursor-pointer'
              }`}
            >
              <span className="text-[14px] font-semibold">Día {item.day}</span>
              {done ? (
                <span
                  aria-label="Completado"
                  className="w-5 h-5 rounded-full bg-[#4D7C6F] text-white flex items-center justify-center"
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={3} />
                </span>
              ) : !unlocked ? (
                <Lock className="w-4 h-4 text-[#9CA3AF]" aria-label="Bloqueado" />
              ) : (
                <span className="text-[12px] font-medium text-[#4D7C6F]">
                  {item.day === nextRecommendedDay ? 'Hoy' : 'Listo'}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Day Preview & Launch Panel */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#FAF8F5] border border-[#E5E0D8] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <p className="type-meta font-semibold text-[#4D7C6F] tabular-nums">
            Día {activeDayDef.day} de {activeProgram} ·{' '}
            {activeDayPlan.exercises.length} ejercicios (
            {formatMinutes(activeDayPlan.totalDurationSeconds)})
          </p>
          <h3 className="type-h3 text-[#1F2937]">{activeDayDef.title}</h3>
          <p className="type-body text-[#4B5563]">{activeDayDef.subtitle}</p>
          <p className="type-meta text-[#4B5563]">
            <span className="font-semibold text-[#1F2937]">Enfoque:</span>{' '}
            {activeDayDef.categories
              .map((cat) => CATEGORY_META_MAP[cat]?.shortLabel ?? cat)
              .join(' · ')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onStartProgramDay(activeDayPlan)}
            className="min-h-[54px] px-6 py-3.5 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-btn transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Practicar Día {activeDayDef.day}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleMarkDay(activeProgram, activeDayDef.day)}
            className="min-h-[54px] px-5 py-3.5 rounded-xl border border-[#C6D8D1] bg-white hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-meta transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Check className="w-5 h-5 text-[#4D7C6F]" />
            <span>
              {completedSet.has(activeDayDef.day)
                ? 'Día completado'
                : 'Marcar completado'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
