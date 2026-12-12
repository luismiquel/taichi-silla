import React, { useEffect } from 'react';
import { Printer, Wind, X } from 'lucide-react';
import { Exercise } from '../types/taichi';
import { CATEGORY_META_MAP } from '../utils/categoriesMeta';
import {
  BODY_CATEGORY_LABELS,
  formatClock,
  formatMinutes,
} from '../utils/routineEngine';
import { ExerciseIllustration } from './ExerciseIllustration';

export interface PrintableSheetExercise extends Exercise {
  plannedDurationSeconds?: number;
}

export interface VisualSheetPayload {
  title: string;
  subtitle: string;
  exercises: PrintableSheetExercise[];
}

interface PrintableVisualSheetModalProps {
  sheet: VisualSheetPayload;
  onClose: () => void;
}

export const PrintableVisualSheetModal: React.FC<
  PrintableVisualSheetModalProps
> = ({ sheet, onClose }) => {
  useEffect(() => {
    document.body.classList.add('printing-visual-sheet-active');

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.classList.remove('printing-visual-sheet-active');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const totalSeconds = sheet.exercises.reduce(
    (sum, ex) => sum + (ex.plannedDurationSeconds ?? ex.durationSeconds),
    0
  );

  const formattedDate = new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="visual-sheet-dialog-title"
      className="visual-sheet-print-root fixed inset-0 z-50 bg-black/60 backdrop-blur-xs overflow-y-auto p-3 sm:p-6 lg:p-8"
    >
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Sticky Screen-Only Controls Toolbar */}
        <div className="no-print sticky top-2 z-10 bg-white border border-[#E5E0D8] rounded-2xl p-4 sm:p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="type-meta font-semibold text-[#4D7C6F]">
              Vista previa de impresión · Formato PDF / Papel
            </p>
            <h2
              id="visual-sheet-dialog-title"
              className="type-h3 text-[#1F2937]"
            >
              Lámina ilustrada en letra grande
            </h2>
            <p className="text-[14px] text-[#4B5563]">
              Ideal para guardar como PDF o imprimir y tener junto a tu silla.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[52px] px-6 py-3 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-btn transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-5 h-5" />
              <span>Imprimir / Guardar PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[52px] px-4 py-3 rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-meta transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <X className="w-5 h-5" />
              <span>Cerrar</span>
            </button>
          </div>
        </div>

        {/* Crisp Paper Illustrated Sheet (Always white background & high-contrast ink for print clarity) */}
        <article className="visual-sheet-paper bg-white text-[#111827] border border-[#D8D2C7] rounded-2xl p-6 sm:p-10 space-y-8 shadow-sm">
          {/* Editorial Paper Header */}
          <header className="border-b-2 border-[#4D7C6F] pb-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[15px] font-semibold text-[#4D7C6F]">
              <span>Tai Chi en Silla: Plan Personal + Guía</span>
              <span className="text-[#4B5563] font-medium">{formattedDate}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111827] leading-tight">
              {sheet.title}
            </h1>

            <p className="text-[18px] text-[#374151] tabular-nums">
              {sheet.subtitle} · {sheet.exercises.length} ejercicios · Duración
              estimada: {formatMinutes(totalSeconds)}
            </p>

            <p className="text-[16px] text-[#374151] bg-[#EEF4F1] border border-[#C6D8D1] rounded-xl px-4 py-3">
              <strong className="text-[#111827]">Recuerda:</strong> siéntate con
              los pies bien apoyados, espalda cómoda y movimientos lentos sin
              dolor.
            </p>
          </header>

          {/* Illustrated Exercise Cards with Large 3-Step Typography */}
          <ol className="space-y-6">
            {sheet.exercises.map((exercise, idx) => {
              const duration =
                exercise.plannedDurationSeconds ?? exercise.durationSeconds;
              const categoryLabel =
                CATEGORY_META_MAP[exercise.category]?.shortLabel ??
                BODY_CATEGORY_LABELS[exercise.category];

              return (
                <li
                  key={`sheet-${exercise.id}-${idx}`}
                  className="print-break-inside-avoid border border-[#D8D2C7] rounded-2xl p-5 sm:p-6 bg-[#FFFFFF] flex flex-col sm:flex-row gap-5 sm:gap-6 items-start"
                >
                  {/* Clear Static Pose Illustration */}
                  <div className="w-36 h-36 sm:w-40 sm:h-40 shrink-0 mx-auto sm:mx-0">
                    <ExerciseIllustration
                      svgPose={exercise.svgPose}
                      title={exercise.name}
                      animate={false}
                      className="w-full h-full"
                    />
                  </div>

                  {/* Large-Print Name, 3 Steps & Breath Cue */}
                  <div className="flex-1 min-w-0 space-y-3.5">
                    <div className="space-y-1">
                      <p className="text-[15px] font-semibold text-[#4D7C6F] tabular-nums">
                        Ejercicio {String(idx + 1).padStart(2, '0')} ·{' '}
                        {categoryLabel} · {formatClock(duration)}
                      </p>
                      <h2 className="font-display text-2xl sm:text-[26px] font-semibold text-[#111827] leading-snug">
                        {exercise.name}
                      </h2>
                    </div>

                    <ol className="space-y-2.5 text-[18px] sm:text-[19px] leading-relaxed text-[#111827]">
                      {exercise.steps.map((stepText, stepIdx) => (
                        <li
                          key={stepIdx}
                          className="flex items-start gap-3"
                        >
                          <span className="w-7 h-7 rounded-lg bg-[#4D7C6F] text-white font-bold text-[15px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                            {stepIdx + 1}
                          </span>
                          <span>{stepText}</span>
                        </li>
                      ))}
                    </ol>

                    <div className="pt-2 flex items-start gap-2 text-[17px] text-[#111827] bg-[#EEF4F1] border border-[#C6D8D1] rounded-xl px-3.5 py-2.5">
                      <Wind className="w-5 h-5 text-[#4D7C6F] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#4D7C6F]">Respiración:</strong>{' '}
                        {exercise.breathCue}.
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <footer className="pt-4 border-t border-[#D8D2C7] text-[14px] text-[#4B5563] flex flex-wrap justify-between gap-2">
            <span>Lámina visual generada con Tai Chi en Silla</span>
            <span>Respira despacio antes de ponerte de pie al finalizar</span>
          </footer>
        </article>
      </div>
    </div>
  );
};
