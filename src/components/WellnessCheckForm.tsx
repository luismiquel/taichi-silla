import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BatteryLow,
  CheckCircle2,
  Smile,
  TrendingDown,
} from 'lucide-react';
import {
  StiffnessLevel,
  WellnessMood,
  WellnessSnapshot,
} from '../types/taichi';

export const MOOD_OPTIONS: {
  value: WellnessMood;
  label: string;
  hint: string;
  score: number;
  icon: typeof Smile;
}[] = [
  {
    value: 'tenso',
    label: 'Tenso',
    hint: 'Con sobrecarga o rigidez',
    score: 1,
    icon: Activity,
  },
  {
    value: 'cansado',
    label: 'Cansado',
    hint: 'Con poca energía hoy',
    score: 2,
    icon: BatteryLow,
  },
  {
    value: 'bien',
    label: 'Bien',
    hint: 'Tranquilo y disponible',
    score: 3,
    icon: Smile,
  },
];

export const MOOD_LABELS: Record<WellnessMood, string> = {
  tenso: 'Tenso',
  cansado: 'Cansado',
  bien: 'Bien',
};

const MOOD_SCORE: Record<WellnessMood, number> = {
  tenso: 1,
  cansado: 2,
  bien: 3,
};

const STIFFNESS_LEVELS: { value: StiffnessLevel; label: string }[] = [
  { value: 1, label: 'Sin rigidez' },
  { value: 2, label: 'Leve' },
  { value: 3, label: 'Moderada' },
  { value: 4, label: 'Notable' },
  { value: 5, label: 'Mucha rigidez' },
];

export function describeWellnessComparison(
  before: WellnessSnapshot | undefined,
  after: WellnessSnapshot
): string {
  if (!before) {
    if (after.mood === 'bien' && after.stiffness <= 2) {
      return 'Terminas tu sesión sintiéndote bien y con muy poca rigidez.';
    }
    return `Estado registrado tras practicar: ${MOOD_LABELS[after.mood]} y rigidez ${after.stiffness}/5.`;
  }

  const moodDelta = MOOD_SCORE[after.mood] - MOOD_SCORE[before.mood];
  const stiffnessDrop = before.stiffness - after.stiffness;

  if (moodDelta > 0 && stiffnessDrop > 0) {
    return `Tu nivel de bienestar subió y tu rigidez bajó de ${before.stiffness}/5 a ${after.stiffness}/5 tras practicar.`;
  }
  if (stiffnessDrop > 0) {
    return `Tu rigidez bajó de ${before.stiffness}/5 a ${after.stiffness}/5 gracias a tu movimiento suave.`;
  }
  if (moodDelta > 0) {
    return `Tu sensación de bienestar subió de «${MOOD_LABELS[before.mood]}» a «${MOOD_LABELS[after.mood]}» tras practicar.`;
  }
  if (after.mood === 'bien' && after.stiffness <= 2) {
    return 'Mantienes un nivel de bienestar alto y las articulaciones sueltas tras tu práctica.';
  }
  return 'Registro guardado. Escuchar a tu cuerpo cada día ayuda a ganar soltura progresivamente.';
}

interface WellnessCheckFormProps {
  mode: 'before' | 'after';
  planTitle?: string;
  initialMood?: WellnessMood;
  initialStiffness?: StiffnessLevel;
  onSubmit: (snapshot: WellnessSnapshot) => void;
  onSkip?: () => void;
}

export const WellnessCheckForm: React.FC<WellnessCheckFormProps> = ({
  mode,
  planTitle,
  initialMood = 'bien',
  initialStiffness = 3,
  onSubmit,
  onSkip,
}) => {
  const [mood, setMood] = useState<WellnessMood>(initialMood);
  const [stiffness, setStiffness] = useState<StiffnessLevel>(initialStiffness);

  const isBefore = mode === 'before';

  return (
    <div
      className={
        isBefore
          ? 'max-w-3xl mx-auto bg-white border border-[#E5E0D8] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-7'
          : 'bg-[#FAF8F5] border border-[#E5E0D8] rounded-2xl p-5 sm:p-7 space-y-6 text-left'
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1.5">
          <p className="type-meta font-semibold text-[#4D7C6F]">
            {isBefore
              ? `Chequeo rápido opcional (3 seg)${planTitle ? ` · ${planTitle}` : ''}`
              : 'Chequeo de bienestar al terminar'}
          </p>
          <h2 className={isBefore ? 'type-h2 text-[#1F2937]' : 'type-h3 text-[#1F2937]'}>
            {isBefore ? '¿Cómo te sientes hoy?' : '¿Cómo te sientes ahora tras practicar?'}
          </h2>
          <p className="type-meta text-[#4B5563]">
            {isBefore
              ? 'Anótalo en un segundo para comprobar cuánto mejora tu bienestar al terminar.'
              : 'Compara tu estado actual con el inicio para ver tu evolución en Mi Plan.'}
          </p>
        </div>

        {isBefore && onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className="self-start min-h-[48px] px-4 py-2.5 rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-meta transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Omitir y empezar
          </button>
        )}
      </div>

      {/* Step 1: 3 Large Mood Buttons */}
      <div className="space-y-2.5">
        <p className="type-meta font-semibold text-[#1F2937]">
          1. Tu estado general
        </p>
        <div
          role="radiogroup"
          aria-label="Estado general"
          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          {MOOD_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const selected = mood === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setMood(opt.value)}
                className={`min-h-[68px] p-4 rounded-xl border-2 text-left transition-colors flex items-center gap-3.5 cursor-pointer ${
                  selected
                    ? 'bg-[#EEF4F1] border-[#4D7C6F] text-[#1F2937]'
                    : 'bg-white border-[#E5E0D8] hover:bg-[#FAF8F5] text-[#1F2937]'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    selected
                      ? 'bg-[#4D7C6F] text-white'
                      : 'bg-[#FAF8F5] border border-[#E5E0D8] text-[#4D7C6F]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold type-body leading-tight">
                    {opt.label}
                  </p>
                  <p className="text-[14px] text-[#4B5563] leading-snug">
                    {opt.hint}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Simple 1 to 5 Stiffness Scale */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="type-meta font-semibold text-[#1F2937]">
            2. Nivel de rigidez corporal (1 = muy suelto · 5 = mucha rigidez)
          </p>
          <span className="type-meta font-semibold text-[#4D7C6F] tabular-nums">
            {stiffness}/5 ·{' '}
            {STIFFNESS_LEVELS.find((l) => l.value === stiffness)?.label}
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label="Nivel de rigidez del 1 al 5"
          className="grid grid-cols-5 gap-2 sm:gap-3"
        >
          {STIFFNESS_LEVELS.map((level) => {
            const selected = stiffness === level.value;
            return (
              <button
                key={level.value}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`Rigidez ${level.value} de 5: ${level.label}`}
                onClick={() => setStiffness(level.value)}
                className={`min-h-[56px] px-2 py-2.5 rounded-xl border-2 font-bold text-[18px] tabular-nums transition-colors flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                  selected
                    ? 'bg-[#4D7C6F] border-[#4D7C6F] text-white'
                    : 'bg-white border-[#E5E0D8] hover:bg-[#EEF4F1] text-[#1F2937]'
                }`}
              >
                <span>{level.value}</span>
                <span
                  className={`text-[11px] font-medium hidden sm:inline ${
                    selected ? 'text-white' : 'text-[#4B5563]'
                  }`}
                >
                  {level.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => onSubmit({ mood, stiffness })}
          className="min-h-[54px] px-7 py-3.5 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-btn transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <span>
            {isBefore
              ? 'Guardar y comenzar sesión'
              : 'Guardar y ver comparativa'}
          </span>
          <ArrowRight className="w-5 h-5" />
        </button>

        {isBefore && onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className="min-h-[50px] px-5 py-3 rounded-xl text-[#4B5563] hover:text-[#1F2937] font-semibold type-meta transition-colors whitespace-nowrap cursor-pointer"
          >
            Saltar chequeo
          </button>
        )}
      </div>
    </div>
  );
};

interface WellnessComparisonCardProps {
  before?: WellnessSnapshot;
  after: WellnessSnapshot;
}

export const WellnessComparisonCard: React.FC<WellnessComparisonCardProps> = ({
  before,
  after,
}) => {
  const summaryText = describeWellnessComparison(before, after);
  const stiffnessImproved = before && after.stiffness < before.stiffness;

  return (
    <div className="bg-[#EEF4F1] border border-[#C6D8D1] rounded-2xl p-5 sm:p-6 space-y-4 text-left">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#4D7C6F] text-white flex items-center justify-center shrink-0 mt-0.5">
          {stiffnessImproved ? (
            <TrendingDown className="w-5 h-5" />
          ) : (
            <CheckCircle2 className="w-5 h-5" />
          )}
        </div>
        <div className="space-y-1">
          <p className="type-meta font-semibold text-[#4D7C6F]">
            Comparativa de tu sesión
          </p>
          <p className="type-lead font-semibold text-[#1F2937]">{summaryText}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        {before && (
          <div className="bg-white border border-[#E5E0D8] rounded-xl p-4 space-y-2">
            <p className="text-[14px] font-semibold text-[#4B5563]">
              Antes de empezar
            </p>
            <div className="flex items-baseline justify-between gap-2">
              <span className="type-h3 text-[#1F2937]">
                {MOOD_LABELS[before.mood]}
              </span>
              <span className="type-meta font-semibold text-[#4B5563] tabular-nums">
                Rigidez {before.stiffness}/5
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#E5E0D8] overflow-hidden">
              <div
                className="wellness-bar-before h-full bg-[#C26D53] rounded-full"
                style={{ width: `${(before.stiffness / 5) * 100}%` }}
              />
            </div>
          </div>
        )}

        <div className="bg-white border border-[#4D7C6F] rounded-xl p-4 space-y-2">
          <p className="text-[14px] font-semibold text-[#4D7C6F]">
            Después de practicar
          </p>
          <div className="flex items-baseline justify-between gap-2">
            <span className="type-h3 text-[#1F2937]">
              {MOOD_LABELS[after.mood]}
            </span>
            <span className="type-meta font-semibold text-[#4D7C6F] tabular-nums">
              Rigidez {after.stiffness}/5
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[#E5E0D8] overflow-hidden">
            <div
              className="h-full bg-[#4D7C6F] rounded-full"
              style={{ width: `${(after.stiffness / 5) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
