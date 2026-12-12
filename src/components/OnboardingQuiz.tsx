import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import {
  Category,
  ExerciseGoal,
  MobilityLevel,
  PreferredDuration,
  QuizAnswers,
} from '../types/taichi';
import { EXERCISES, EXERCISES_BY_CATEGORY } from '../data/exercises';
import { CATEGORY_LIST } from '../utils/categoriesMeta';
import {
  DURATION_OPTIONS,
  GOAL_OPTIONS,
  MOBILITY_OPTIONS,
} from '../utils/routineEngine';

interface OnboardingQuizProps {
  initialAnswers?: QuizAnswers;
  isEditing?: boolean;
  onComplete: (answers: QuizAnswers) => void;
  onCancelEdit?: () => void;
}

const HERO_IMAGE = '/src/assets/images/hero_chair_taichi_1797092602777.jpg';

export const OnboardingQuiz: React.FC<OnboardingQuizProps> = ({
  initialAnswers,
  isEditing = false,
  onComplete,
  onCancelEdit,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [mobility, setMobility] = useState<MobilityLevel>(
    initialAnswers?.mobility ?? 'suave'
  );
  const [goal, setGoal] = useState<ExerciseGoal>(
    initialAnswers?.goal ?? 'rigidez'
  );
  const [preferredCategories, setPreferredCategories] = useState<Category[]>(
    initialAnswers?.preferredCategories ?? []
  );
  const [duration, setDuration] = useState<PreferredDuration>(
    initialAnswers?.duration ?? 10
  );
  const [imgFailed, setImgFailed] = useState(false);

  const togglePreferredCategory = (category: Category) => {
    setPreferredCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category]
    );
  };

  const handleNext = () => {
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
    else onComplete({ mobility, goal, duration, preferredCategories });
  };

  const handleBack = () => {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
  };

  const mobilityKeys: MobilityLevel[] = ['suave', 'intermedio', 'activo'];
  const goalKeys: ExerciseGoal[] = ['rigidez', 'postura', 'relajacion', 'metabolismo'];
  const durationKeys: PreferredDuration[] = [5, 10, 15];

  return (
    <section aria-labelledby="quiz-main-heading" className="space-y-10">
      {/* Welcoming Hero Split on initial onboarding */}
      {!isEditing && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <p className="type-meta font-semibold text-[#4D7C6F]">
              Tai Chi sentado · Adaptado a tu ritmo · Sin registro
            </p>
            <h1 id="quiz-main-heading" className="type-h1 text-[#1F2937]">
              Tu plan personal de Tai Chi en silla
            </h1>
            <p className="type-lead text-[#4B5563] max-w-2xl">
              Responde tres preguntas sencillas y prepararemos una rutina
              personalizada con ilustraciones paso a paso, marcapasos visual de
              respiración y guía de voz en español.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 type-meta text-[#4B5563] border-t border-[#E5E0D8]">
              <span>{EXERCISES.length} movimientos en 8 categorías</span>
              <span aria-hidden="true">·</span>
              <span>Voz guiada automática</span>
              <span aria-hidden="true">·</span>
              <span>Guardado en tu navegador</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative w-full h-full min-h-[250px] lg:min-h-[360px] rounded-2xl overflow-hidden border border-[#E5E0D8] bg-[#EEF4F1]">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="Adulto mayor practicando Tai Chi sentado en una silla firme de madera en una sala luminosa"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#EEF4F1]">
                  <p className="type-h3 text-[#1F2937]">Tai Chi en Silla</p>
                  <p className="type-meta text-[#4B5563] mt-2">
                    Suavidad, postura alineada y respiración tranquila.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3-Step Questionnaire Card */}
      <div className="bg-white border border-[#E5E0D8] rounded-2xl p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#E5E0D8]">
          <div>
            <p className="type-meta font-semibold text-[#4D7C6F] tabular-nums">
              Paso {step} de 3 · Cuestionario rápido
            </p>
            <h2
              id={isEditing ? 'quiz-main-heading' : undefined}
              className="type-h2 text-[#1F2937] mt-1"
            >
              {step === 1 && '¿Cuál es tu nivel de movilidad?'}
              {step === 2 && '¿Cuál es tu objetivo y qué zonas prefieres?'}
              {step === 3 && '¿Qué duración prefieres para tu sesión?'}
            </h2>
          </div>

          {isEditing && onCancelEdit && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="self-start sm:self-center min-h-[48px] px-5 py-2.5 rounded-xl border border-[#C6D8D1] bg-white hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-meta transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cancelar y volver
            </button>
          )}
        </div>

        {/* 3-segment Progress Indicator */}
        <div
          className="grid grid-cols-3 gap-2.5 my-6"
          aria-label={`Progreso del cuestionario: paso ${step} de 3`}
        >
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`h-2.5 rounded-full transition-colors ${
                n <= step ? 'bg-[#4D7C6F]' : 'bg-[#E5E0D8]'
              }`}
            />
          ))}
        </div>

        {/* Step 1: Mobility Level */}
        {step === 1 && (
          <div
            role="radiogroup"
            aria-label="Nivel de movilidad"
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            {mobilityKeys.map((key) => {
              const info = MOBILITY_OPTIONS[key];
              const selected = mobility === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setMobility(key)}
                  className={`text-left p-5 sm:p-6 rounded-2xl border-2 transition-colors flex flex-col justify-between min-h-[148px] cursor-pointer ${
                    selected
                      ? 'border-[#4D7C6F] bg-[#EEF4F1]'
                      : 'border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#8FB0A6]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="type-h3 text-[#1F2937]">{info.title}</span>
                    <span
                      aria-hidden="true"
                      className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                        selected
                          ? 'bg-[#4D7C6F] border-[#4D7C6F] text-white'
                          : 'border-[#9CA3AF] bg-white'
                      }`}
                    >
                      {selected && <Check className="w-4 h-4" strokeWidth={3} />}
                    </span>
                  </div>
                  <p className="type-meta text-[#4B5563] mt-3">{info.description}</p>
                </button>
              );
            })}
          </div>
        )}

        {/* Step 2: Primary Goal + Optional Multi-Zone Selection */}
        {step === 2 && (
          <div className="space-y-8">
            <div
              role="radiogroup"
              aria-label="Objetivo principal"
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {goalKeys.map((key) => {
                const info = GOAL_OPTIONS[key];
                const selected = goal === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setGoal(key)}
                    className={`text-left p-5 sm:p-6 rounded-2xl border-2 transition-colors flex flex-col justify-between min-h-[140px] cursor-pointer ${
                      selected
                        ? 'border-[#4D7C6F] bg-[#EEF4F1]'
                        : 'border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#8FB0A6]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="type-h3 text-[#1F2937]">{info.title}</span>
                      <span
                        aria-hidden="true"
                        className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                          selected
                            ? 'bg-[#4D7C6F] border-[#4D7C6F] text-white'
                            : 'border-[#9CA3AF] bg-white'
                        }`}
                      >
                        {selected && <Check className="w-4 h-4" strokeWidth={3} />}
                      </span>
                    </div>
                    <p className="type-meta text-[#4B5563] mt-3">{info.description}</p>
                  </button>
                );
              })}
            </div>

            {/* Optional Multi-Zone Category Picker */}
            <div className="pt-6 border-t border-[#E5E0D8] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="type-h3 text-[#1F2937]">
                    Zonas o categorías preferidas{' '}
                    <span className="font-normal text-[#4B5563]">(opcional)</span>
                  </h3>
                  <p className="type-meta text-[#4B5563]">
                    Marca una o varias categorías para combinarlas en tu rutina diaria,
                    o déjalo vacío para una selección equilibrada automática.
                  </p>
                </div>

                {preferredCategories.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPreferredCategories([])}
                    className="self-start sm:self-end min-h-[44px] px-4 py-2 rounded-xl border border-[#C6D8D1] bg-white hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-meta transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Limpiar selección ({preferredCategories.length})
                  </button>
                )}
              </div>

              <div
                role="group"
                aria-label="Zonas o categorías preferidas"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
              >
                {CATEGORY_LIST.map((cat) => {
                  const Icon = cat.icon;
                  const checked = preferredCategories.includes(cat.id);
                  const count = EXERCISES_BY_CATEGORY[cat.id].length;
                  const isTerracotta = cat.accent === 'terracotta';

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => togglePreferredCategory(cat.id)}
                      className={`text-left p-4 rounded-xl border-2 transition-colors flex items-start justify-between gap-3 min-h-[80px] cursor-pointer ${
                        checked
                          ? isTerracotta
                            ? 'border-[#C26D53] bg-[#FBF1ED]'
                            : 'border-[#4D7C6F] bg-[#EEF4F1]'
                          : 'border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#8FB0A6]'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <Icon
                          aria-hidden="true"
                          className={`w-5 h-5 shrink-0 mt-0.5 ${
                            isTerracotta ? 'text-[#C26D53]' : 'text-[#4D7C6F]'
                          }`}
                        />
                        <div className="min-w-0">
                          <span className="block font-semibold text-[16px] leading-snug text-[#1F2937]">
                            {cat.shortLabel}
                          </span>
                          <span className="block text-[14px] text-[#4B5563] mt-0.5 tabular-nums">
                            {count} ejercicios
                          </span>
                        </div>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                          checked
                            ? isTerracotta
                              ? 'bg-[#C26D53] border-[#C26D53] text-white'
                              : 'bg-[#4D7C6F] border-[#4D7C6F] text-white'
                            : 'border-[#9CA3AF] bg-white'
                        }`}
                      >
                        {checked && <Check className="w-4 h-4" strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Duration */}
        {step === 3 && (
          <div
            role="radiogroup"
            aria-label="Duración de la sesión"
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            {durationKeys.map((mins) => {
              const info = DURATION_OPTIONS[mins];
              const selected = duration === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setDuration(mins)}
                  className={`text-left p-5 sm:p-6 rounded-2xl border-2 transition-colors flex flex-col justify-between min-h-[148px] cursor-pointer ${
                    selected
                      ? 'border-[#4D7C6F] bg-[#EEF4F1]'
                      : 'border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#8FB0A6]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="type-h3 text-[#1F2937] tabular-nums">
                      {info.title}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                        selected
                          ? 'bg-[#4D7C6F] border-[#4D7C6F] text-white'
                          : 'border-[#9CA3AF] bg-white'
                      }`}
                    >
                      {selected && <Check className="w-4 h-4" strokeWidth={3} />}
                    </span>
                  </div>
                  <p className="type-meta text-[#4B5563] mt-3">{info.description}</p>
                </button>
              );
            })}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 pt-6 border-t border-[#E5E0D8] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-xl border border-[#C6D8D1] bg-white hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-btn transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Anterior</span>
              </button>
            ) : (
              <p className="type-meta text-[#4B5563]">
                Podrás cambiar tus preferencias cuando lo necesites.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="w-full sm:w-auto min-h-[54px] px-7 py-3.5 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-btn transition-colors flex items-center justify-center gap-2.5 whitespace-nowrap cursor-pointer"
          >
            <span>{step === 3 ? 'Generar mi plan personal' : 'Siguiente paso'}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};
