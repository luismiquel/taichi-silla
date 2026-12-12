import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ListChecks,
  Play,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import { EXERCISES } from '../data/exercises';
import { CustomRoutine, Exercise } from '../types/taichi';
import { CATEGORY_META_MAP } from '../utils/categoriesMeta';
import { formatClock, formatMinutes } from '../utils/routineEngine';

interface CustomRoutinesSectionProps {
  routines: CustomRoutine[];
  onStartRoutine: (routine: CustomRoutine, exercises: Exercise[]) => void;
  onPrintRoutine: (routine: CustomRoutine, exercises: Exercise[]) => void;
  onDeleteRoutine: (routineId: string) => void;
  onOpenLibraryBuilder: () => void;
}

export const CustomRoutinesSection: React.FC<CustomRoutinesSectionProps> = ({
  routines,
  onStartRoutine,
  onPrintRoutine,
  onDeleteRoutine,
  onOpenLibraryBuilder,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const exercisesById = useMemo(
    () => new Map(EXERCISES.map((ex) => [ex.id, ex])),
    []
  );

  return (
    <section
      aria-labelledby="custom-routines-heading"
      className="no-print bg-white border border-[#E5E0D8] rounded-2xl p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#4D7C6F] font-semibold type-meta">
            <ListChecks className="w-5 h-5 shrink-0" />
            <span>Tus secuencias guardadas</span>
          </div>
          <h2 id="custom-routines-heading" className="type-h2 text-[#1F2937]">
            Mis Rutinas Creadas ({routines.length})
          </h2>
          <p className="type-meta text-[#4B5563]">
            Combina entre 3 y 10 ejercicios de cualquier categoría en la
            Biblioteca y ten siempre a mano tus propias rutinas con nombre.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenLibraryBuilder}
          className="self-start sm:self-center min-h-[50px] px-5 py-3 rounded-xl border border-[#C6D8D1] bg-[#EEF4F1] hover:bg-[#DFECE7] text-[#1F2937] font-semibold type-meta transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-5 h-5 text-[#4D7C6F]" />
          <span>Crear rutina nueva</span>
        </button>
      </div>

      {routines.length === 0 ? (
        <div className="p-5 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="type-body text-[#4B5563]">
            Aún no has creado ninguna rutina personalizada. Abre la Biblioteca
            y pulsa <strong className="text-[#1F2937]">«Crear rutina propia»</strong>{' '}
            para diseñar la tuya (ej. <em>Mi rutina de mañana</em> o{' '}
            <em>Espalda sin tensión</em>).
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {routines.map((routine) => {
            const resolvedExercises = routine.exerciseIds
              .map((id) => exercisesById.get(id))
              .filter((ex): ex is Exercise => Boolean(ex));
            const totalSeconds = resolvedExercises.reduce(
              (sum, ex) => sum + ex.durationSeconds,
              0
            );
            const uniqueCategories = Array.from(
              new Set(
                resolvedExercises.map(
                  (ex) => CATEGORY_META_MAP[ex.category]?.shortLabel ?? ex.category
                )
              )
            );
            const isOpen = expandedId === routine.id;
            const isConfirming = confirmDeleteId === routine.id;

            return (
              <li
                key={routine.id}
                className="bg-[#FAF8F5] border border-[#E5E0D8] rounded-2xl overflow-hidden"
              >
                <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 type-meta text-[#4B5563] tabular-nums">
                      <span className="font-semibold text-[#4D7C6F]">
                        {resolvedExercises.length} ejercicios
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatMinutes(totalSeconds)}</span>
                      {uniqueCategories.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{uniqueCategories.slice(0, 3).join(', ')}</span>
                        </>
                      )}
                    </div>
                    <h3 className="type-h3 text-[#1F2937]">{routine.name}</h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      disabled={resolvedExercises.length === 0}
                      onClick={() => onStartRoutine(routine, resolvedExercises)}
                      className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-meta transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-45"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Iniciar</span>
                    </button>

                    <button
                      type="button"
                      disabled={resolvedExercises.length === 0}
                      onClick={() => onPrintRoutine(routine, resolvedExercises)}
                      className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#C6D8D1] bg-white hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-meta transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-45"
                    >
                      <Printer className="w-4 h-4 text-[#4D7C6F]" />
                      <span>Imprimir lámina visual</span>
                    </button>

                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setExpandedId((prev) =>
                          prev === routine.id ? null : routine.id
                        )
                      }
                      className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#E5E0D8] bg-white hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-meta transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <span>{isOpen ? 'Ocultar' : 'Ver lista'}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    {isConfirming ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteRoutine(routine.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[48px] px-4 py-2 rounded-xl bg-[#C26D53] hover:bg-[#A34E36] text-white font-semibold type-meta whitespace-nowrap cursor-pointer"
                        >
                          Sí, eliminar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[48px] px-3.5 py-2 rounded-xl border border-[#E5E0D8] bg-white text-[#1F2937] font-semibold type-meta whitespace-nowrap cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(routine.id)}
                        aria-label={`Eliminar la rutina ${routine.name}`}
                        className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#E5E0D8] bg-white hover:bg-[#FBF1ED] text-[#4B5563] hover:text-[#A34E36] font-semibold type-meta transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Eliminar</span>
                      </button>
                    )}
                  </div>
                </div>

                {isOpen && resolvedExercises.length > 0 && (
                  <ol className="px-5 sm:px-6 pb-5 pt-4 border-t border-[#E5E0D8] bg-white space-y-2">
                    {resolvedExercises.map((ex, idx) => (
                      <li
                        key={`${routine.id}-${ex.id}`}
                        className="flex flex-wrap items-baseline justify-between gap-2 type-meta text-[#1F2937]"
                      >
                        <span>
                          <strong className="text-[#4D7C6F] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}.
                          </strong>{' '}
                          {ex.name}
                        </span>
                        <span className="text-[#4B5563] tabular-nums">
                          {CATEGORY_META_MAP[ex.category]?.shortLabel} ·{' '}
                          {formatClock(ex.durationSeconds)}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
