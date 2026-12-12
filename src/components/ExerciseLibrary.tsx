import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Heart,
  LayoutGrid,
  ListPlus,
  Play,
  Plus,
  Search,
  Wind,
  X,
} from 'lucide-react';
import { EXERCISES } from '../data/exercises';
import { Category, Exercise, ExerciseGoal } from '../types/taichi';
import { CATEGORY_LIST, CATEGORY_META_MAP } from '../utils/categoriesMeta';
import {
  formatClock,
  formatMinutes,
  GOAL_OPTIONS,
  MOBILITY_OPTIONS,
} from '../utils/routineEngine';
import { ExerciseIllustration } from './ExerciseIllustration';

interface ExerciseLibraryProps {
  favoriteIds: string[];
  customRoutinesCount: number;
  initialOpenBuilder?: boolean;
  svgAnimationEnabled: boolean;
  onToggleFavorite: (exerciseId: string) => void;
  onPracticeSingle: (exercise: Exercise) => void;
  onPracticeFavorites: (exercises: Exercise[]) => void;
  onSaveCustomRoutine: (name: string, exerciseIds: string[]) => void;
  onGoToMyPlan: () => void;
}

type CategoryFilter = 'todos' | Category;
type GoalFilter = 'todos' | ExerciseGoal;

const PAGE_SIZE = 24;

const GOAL_FILTERS: { value: GoalFilter; label: string }[] = [
  { value: 'todos', label: 'Todos los objetivos' },
  { value: 'rigidez', label: 'Rigidez articular' },
  { value: 'postura', label: 'Equilibrio y postura' },
  { value: 'relajacion', label: 'Relajación' },
  { value: 'metabolismo', label: 'Activar el metabolismo y quemar calorías' },
];

export const ExerciseLibrary: React.FC<ExerciseLibraryProps> = ({
  favoriteIds,
  customRoutinesCount,
  initialOpenBuilder = false,
  svgAnimationEnabled,
  onToggleFavorite,
  onPracticeSingle,
  onPracticeFavorites,
  onSaveCustomRoutine,
  onGoToMyPlan,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('todos');
  const [selectedGoal, setSelectedGoal] = useState<GoalFilter>('todos');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  // Custom Routine Builder ("Crear rutina propia": 3 to 10 exercises)
  const [builderOpen, setBuilderOpen] = useState<boolean>(initialOpenBuilder);
  const [builderIds, setBuilderIds] = useState<string[]>([]);
  const [routineName, setRoutineName] = useState<string>('');
  const [builderMessage, setBuilderMessage] = useState<string | null>(null);

  useEffect(() => {
    if (initialOpenBuilder) {
      setBuilderOpen(true);
    }
  }, [initialOpenBuilder]);

  const exercisesById = useMemo(
    () => new Map(EXERCISES.map((ex) => [ex.id, ex])),
    []
  );

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const builderSet = useMemo(() => new Set(builderIds), [builderIds]);

  const builderExercises = useMemo(
    () =>
      builderIds
        .map((id) => exercisesById.get(id))
        .filter((ex): ex is Exercise => Boolean(ex)),
    [builderIds, exercisesById]
  );

  const builderTotalSeconds = useMemo(
    () => builderExercises.reduce((sum, ex) => sum + ex.durationSeconds, 0),
    [builderExercises]
  );

  // Preserve the user's chosen selection order for "Mi Secuencia"
  const favoriteExercises = useMemo(() => {
    return favoriteIds
      .map((id) => exercisesById.get(id))
      .filter((ex): ex is Exercise => Boolean(ex));
  }, [favoriteIds, exercisesById]);

  const favoriteTotalSeconds = useMemo(
    () => favoriteExercises.reduce((sum, ex) => sum + ex.durationSeconds, 0),
    [favoriteExercises]
  );

  const handleToggleBuilderExercise = (exerciseId: string) => {
    setBuilderMessage(null);
    setBuilderOpen(true);
    setBuilderIds((prev) => {
      if (prev.includes(exerciseId)) {
        return prev.filter((id) => id !== exerciseId);
      }
      if (prev.length >= 10) {
        setBuilderMessage(
          'Has alcanzado el máximo de 10 ejercicios por rutina. Quita uno si deseas cambiarlo.'
        );
        return prev;
      }
      return [...prev, exerciseId];
    });
  };

  const handleSaveBuilder = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = routineName.trim();
    if (builderIds.length < 3) {
      setBuilderMessage('Selecciona al menos 3 ejercicios para guardar tu rutina.');
      return;
    }
    if (!trimmed) {
      setBuilderMessage('Escribe un nombre para identificar tu rutina.');
      return;
    }
    onSaveCustomRoutine(trimmed, builderIds);
    setBuilderIds([]);
    setRoutineName('');
    setBuilderMessage(
      `¡Rutina «${trimmed}» guardada! Ya puedes iniciarla o imprimirla desde Mi Plan.`
    );
  };

  // Reset pagination whenever active filters or search text change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedCategory, selectedGoal, onlyFavorites, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      todos: EXERCISES.length,
      respiracion: 0,
      cuelloHombros: 0,
      brazosManos: 0,
      espaldaPostura: 0,
      coreCintura: 0,
      caderaPiernas: 0,
      piesCirculacion: 0,
      cardioMetabolismo: 0,
    };
    for (const ex of EXERCISES) {
      counts[ex.category] += 1;
    }
    return counts;
  }, []);

  const goalCounts = useMemo(() => {
    const counts: Record<GoalFilter, number> = {
      todos: EXERCISES.length,
      rigidez: 0,
      postura: 0,
      relajacion: 0,
      metabolismo: 0,
    };
    for (const ex of EXERCISES) {
      counts[ex.goal] += 1;
    }
    return counts;
  }, []);

  const filteredExercises = useMemo(() => {
    const normalizedQuery = searchQuery
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    const sourceList = onlyFavorites ? favoriteExercises : EXERCISES;

    return sourceList.filter((ex) => {
      if (selectedCategory !== 'todos' && ex.category !== selectedCategory) {
        return false;
      }
      if (selectedGoal !== 'todos' && ex.goal !== selectedGoal) {
        return false;
      }
      if (!normalizedQuery) return true;

      const catMeta = CATEGORY_META_MAP[ex.category];
      const haystack = `${ex.name} ${ex.benefit} ${ex.breathCue} ${catMeta.label} ${GOAL_OPTIONS[ex.goal].title} ${ex.steps.join(' ')}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

      return haystack.includes(normalizedQuery);
    });
  }, [selectedCategory, selectedGoal, onlyFavorites, favoriteExercises, searchQuery]);

  const visibleExercises = useMemo(
    () => filteredExercises.slice(0, visibleCount),
    [filteredExercises, visibleCount]
  );

  const remainingCount = Math.max(0, filteredExercises.length - visibleExercises.length);
  const nextBatchSize = Math.min(PAGE_SIZE, remainingCount);

  const handleResetFilters = () => {
    setSelectedCategory('todos');
    setSelectedGoal('todos');
    setOnlyFavorites(false);
    setSearchQuery('');
  };

  const hasActiveFilters =
    selectedCategory !== 'todos' ||
    selectedGoal !== 'todos' ||
    onlyFavorites ||
    searchQuery.trim().length > 0;

  const activeCategoryMeta =
    selectedCategory !== 'todos' ? CATEGORY_META_MAP[selectedCategory] : null;

  return (
    <section aria-labelledby="library-heading" className="space-y-8">
      <div className="space-y-3 max-w-3xl">
        <p className="type-meta font-semibold text-[#4D7C6F]">
          Catálogo completo · {EXERCISES.length} ejercicios en {CATEGORY_LIST.length}{' '}
          categorías
        </p>
        <h1 id="library-heading" className="type-h1 text-[#1F2937]">
          Biblioteca de Ejercicios
        </h1>
        <p className="type-lead text-[#4B5563]">
          Explora los {EXERCISES.length} movimientos de Tai Chi y Qi Gong sentado,
          marca tus favoritos con el corazón y crea tu propia secuencia guiada.
        </p>
      </div>

      {/* Mi Secuencia / Favorites Bar */}
      <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#FBF1ED] border border-[#EBD5CC] text-[#C26D53] flex items-center justify-center shrink-0">
            <Heart
              className={`w-6 h-6 ${favoriteExercises.length > 0 ? 'fill-current' : ''}`}
            />
          </div>
          <div className="space-y-1">
            <h2 className="type-h3 text-[#1F2937]">
              Mi Secuencia de Favoritos ({favoriteExercises.length})
            </h2>
            <p className="type-meta text-[#4B5563] tabular-nums">
              {favoriteExercises.length > 0
                ? `${favoriteExercises.length} ${
                    favoriteExercises.length === 1
                      ? 'ejercicio guardado'
                      : 'ejercicios guardados'
                  } · Duración estimada: ${formatMinutes(favoriteTotalSeconds)}`
                : 'Pulsa el corazón en tus movimientos preferidos para armar tu propia rutina.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            aria-expanded={builderOpen}
            onClick={() => {
              setBuilderMessage(null);
              setBuilderOpen((prev) => !prev);
            }}
            className={`min-h-[50px] px-4 py-2.5 rounded-xl border-2 font-semibold text-[16px] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer tabular-nums ${
              builderOpen
                ? 'bg-[#4D7C6F] border-[#4D7C6F] text-white'
                : 'bg-[#EEF4F1] border-[#C6D8D1] text-[#1F2937] hover:bg-[#DFECE7]'
            }`}
          >
            <ListPlus className="w-5 h-5 shrink-0" />
            <span>
              {builderOpen
                ? `Creando rutina (${builderIds.length}/10)`
                : `Crear rutina propia${customRoutinesCount > 0 ? ` (${customRoutinesCount})` : ''}`}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={onlyFavorites}
            onClick={() => setOnlyFavorites((prev) => !prev)}
            className={`min-h-[50px] px-4 py-2.5 rounded-xl border-2 font-semibold text-[16px] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer tabular-nums ${
              onlyFavorites
                ? 'bg-[#C26D53] border-[#C26D53] text-white'
                : 'bg-[#FAF8F5] border-[#E5E0D8] text-[#1F2937] hover:bg-[#FBF1ED]'
            }`}
          >
            <Heart
              className={`w-4 h-4 shrink-0 ${onlyFavorites ? 'fill-current' : 'text-[#C26D53]'}`}
            />
            <span>
              {onlyFavorites
                ? 'Mostrando favoritos'
                : `Ver favoritos (${favoriteExercises.length})`}
            </span>
          </button>

          <button
            type="button"
            disabled={favoriteExercises.length === 0}
            onClick={() => onPracticeFavorites(favoriteExercises)}
            className="min-h-[50px] px-5 py-2.5 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-btn transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Practicar mis favoritos</span>
          </button>
        </div>
      </div>

      {/* Custom Routine Builder Panel ("Crear rutina propia" — 3 to 10 exercises) */}
      {builderOpen && (
        <form
          onSubmit={handleSaveBuilder}
          aria-labelledby="builder-panel-title"
          className="bg-white border-2 border-[#4D7C6F] rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="type-meta font-semibold text-[#4D7C6F] tabular-nums">
                Constructor de rutinas · {builderIds.length} de 10 ejercicios
                seleccionados (mínimo 3)
                {builderTotalSeconds > 0 &&
                  ` · ${formatMinutes(builderTotalSeconds)}`}
              </p>
              <h2 id="builder-panel-title" className="type-h3 text-[#1F2937]">
                Crea tu rutina personalizada con nombre
              </h2>
              <p className="type-meta text-[#4B5563]">
                Pulsa el botón <strong>«+»</strong> en las tarjetas de abajo para
                añadir entre 3 y 10 movimientos de cualquiera de las 8 categorías.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBuilderOpen(false)}
              aria-label="Cerrar constructor de rutinas"
              className="self-start min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] hover:bg-[#EEF4F1] text-[#1F2937] font-semibold text-[15px] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Cerrar</span>
            </button>
          </div>

          {builderExercises.length > 0 && (
            <ol className="flex flex-wrap gap-2">
              {builderExercises.map((ex, idx) => (
                <li
                  key={ex.id}
                  className="inline-flex items-center gap-2 pl-3 pr-1.5 py-1.5 rounded-xl bg-[#EEF4F1] border border-[#C6D8D1] text-[15px] text-[#1F2937]"
                >
                  <span className="font-semibold text-[#4D7C6F] tabular-nums">
                    {idx + 1}.
                  </span>
                  <span className="font-medium max-w-[220px] truncate">
                    {ex.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleBuilderExercise(ex.id)}
                    aria-label={`Quitar ${ex.name} de la rutina`}
                    className="w-7 h-7 rounded-lg hover:bg-white text-[#4B5563] hover:text-[#A34E36] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ol>
          )}

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            <div className="flex-1 space-y-1.5">
              <label
                htmlFor="custom-routine-name"
                className="block type-meta font-semibold text-[#1F2937]"
              >
                Nombre de tu rutina
              </label>
              <input
                id="custom-routine-name"
                type="text"
                maxLength={60}
                value={routineName}
                onChange={(e) => setRoutineName(e.target.value)}
                placeholder="Ej. Mi rutina de mañana o Espalda sin tensión"
                className="w-full min-h-[52px] px-4 py-3 rounded-xl border border-[#D8D2C7] bg-[#FAF8F5] text-[#1F2937] placeholder:text-[#6B7280] type-body focus:bg-white focus:border-[#4D7C6F]"
              />
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="submit"
                disabled={builderIds.length < 3 || routineName.trim().length === 0}
                className="min-h-[52px] px-6 py-3 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-meta transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Guardar en Mis Rutinas
              </button>

              {builderIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setBuilderIds([]);
                    setBuilderMessage(null);
                  }}
                  className="min-h-[52px] px-4 py-3 rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] hover:bg-[#FBF1ED] text-[#4B5563] font-semibold type-meta whitespace-nowrap cursor-pointer"
                >
                  Vaciar lista
                </button>
              )}
            </div>
          </div>

          {builderMessage && (
            <div
              role="status"
              aria-live="polite"
              className="p-4 rounded-xl bg-[#EEF4F1] border border-[#C6D8D1] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 text-[#1F2937]">
                <CheckCircle2 className="w-5 h-5 text-[#4D7C6F] shrink-0 mt-0.5" />
                <p className="type-meta font-semibold">{builderMessage}</p>
              </div>
              {builderMessage.startsWith('¡Rutina') && (
                <button
                  type="button"
                  onClick={onGoToMyPlan}
                  className="self-start sm:self-center min-h-[44px] px-4 py-2 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold text-[15px] whitespace-nowrap cursor-pointer"
                >
                  Ver en Mi Plan
                </button>
              )}
            </div>
          )}
        </form>
      )}

      {/* Search Bar, 8-Category Selector & Goal Filters */}
      <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5 sm:p-6 space-y-5">
        {/* Instant Search Input */}
        <div className="relative">
          <label htmlFor="library-search" className="sr-only">
            Buscar ejercicios por nombre o beneficio
          </label>
          <Search
            aria-hidden="true"
            className="w-5 h-5 text-[#4B5563] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            id="library-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre o beneficio (ej. respiración, cuello, metabolismo, rodilla)…"
            className="w-full min-h-[52px] pl-12 pr-12 py-3 rounded-xl border border-[#D8D2C7] bg-[#FAF8F5] text-[#1F2937] placeholder:text-[#6B7280] type-body focus:bg-white focus:border-[#4D7C6F] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpiar búsqueda"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg text-[#4B5563] hover:bg-[#EFECE5] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* 8-Category Visual Selector with Icons & Live Counters */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="type-meta font-semibold text-[#1F2937]">
              Categorías ({CATEGORY_LIST.length})
            </p>
            {activeCategoryMeta && (
              <p className="type-meta text-[#4B5563]">
                {activeCategoryMeta.description}
              </p>
            )}
          </div>

          <div
            role="group"
            aria-label="Filtrar ejercicios por categoría"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed={selectedCategory === 'todos'}
              onClick={() => setSelectedCategory('todos')}
              className={`min-h-[48px] px-4 py-2.5 rounded-xl font-semibold text-[16px] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer tabular-nums ${
                selectedCategory === 'todos'
                  ? 'bg-[#4D7C6F] text-white'
                  : 'bg-[#FAF8F5] border border-[#E5E0D8] text-[#1F2937] hover:bg-[#EEF4F1]'
              }`}
            >
              <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Todas ({categoryCounts.todos})</span>
            </button>

            {CATEGORY_LIST.map((cat) => {
              const Icon = cat.icon;
              const active = selectedCategory === cat.id;
              const isTerracotta = cat.accent === 'terracotta';
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`min-h-[48px] px-4 py-2.5 rounded-xl font-semibold text-[16px] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer tabular-nums ${
                    active
                      ? isTerracotta
                        ? 'bg-[#C26D53] text-white'
                        : 'bg-[#4D7C6F] text-white'
                      : 'bg-[#FAF8F5] border border-[#E5E0D8] text-[#1F2937] hover:bg-[#EEF4F1]'
                  }`}
                >
                  <Icon
                    aria-hidden="true"
                    className={`w-4 h-4 shrink-0 ${
                      active
                        ? 'text-white'
                        : isTerracotta
                          ? 'text-[#C26D53]'
                          : 'text-[#4D7C6F]'
                    }`}
                  />
                  <span>
                    {cat.shortLabel} ({categoryCounts[cat.id]})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Objective Filters (including Metabolismo) */}
        <div className="space-y-2 pt-3 border-t border-[#E5E0D8]">
          <p className="type-meta font-semibold text-[#1F2937]">Objetivo</p>
          <div
            role="group"
            aria-label="Filtrar ejercicios por objetivo"
            className="flex flex-wrap gap-2"
          >
            {GOAL_FILTERS.map((opt) => {
              const active = selectedGoal === opt.value;
              const isMetabolic = opt.value === 'metabolismo';
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedGoal(opt.value)}
                  className={`min-h-[48px] px-4 py-2.5 rounded-xl font-semibold text-[16px] transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                    active
                      ? isMetabolic
                        ? 'bg-[#C26D53] text-white'
                        : 'bg-[#4D7C6F] text-white'
                      : 'bg-[#FAF8F5] border border-[#E5E0D8] text-[#1F2937] hover:bg-[#EEF4F1]'
                  }`}
                >
                  {opt.label} ({goalCounts[opt.value]})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results Count + Quick Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="type-meta text-[#4B5563] tabular-nums">
          Mostrando {visibleExercises.length} de {filteredExercises.length}{' '}
          {filteredExercises.length === 1 ? 'ejercicio' : 'ejercicios'}
          {filteredExercises.length !== EXERCISES.length &&
            ` (${EXERCISES.length} en catálogo)`}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#C6D8D1] bg-white hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-meta transition-colors whitespace-nowrap cursor-pointer"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Exercise Cards or Helpful Empty State */}
      {filteredExercises.length === 0 ? (
        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-8 sm:p-10 text-center space-y-4">
          <h2 className="type-h3 text-[#1F2937]">
            {onlyFavorites && favoriteExercises.length === 0
              ? 'Todavía no has marcado ejercicios favoritos'
              : 'No encontramos ejercicios con esta combinación de filtros'}
          </h2>
          <p className="type-body text-[#4B5563] max-w-xl mx-auto">
            {onlyFavorites && favoriteExercises.length === 0
              ? 'Explora el catálogo de 200 movimientos y pulsa el icono de corazón en los que quieras guardar en tu secuencia personal.'
              : `Prueba a seleccionar otra categoría, cambiar el objetivo o mostrar de nuevo los ${EXERCISES.length} ejercicios completos de la biblioteca.`}
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="min-h-[50px] px-6 py-3 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-btn transition-colors whitespace-nowrap cursor-pointer"
          >
            Ver los {EXERCISES.length} ejercicios
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {visibleExercises.map((exercise) => {
              const isOpen = expandedId === exercise.id;
              const isFavorite = favoriteSet.has(exercise.id);
              const inBuilder = builderSet.has(exercise.id);
              const isMetabolic =
                exercise.goal === 'metabolismo' ||
                exercise.category === 'cardioMetabolismo';
              const catMeta = CATEGORY_META_MAP[exercise.category];
              return (
                <article
                  key={exercise.id}
                  className={`bg-white border rounded-2xl overflow-hidden flex flex-col justify-between ${
                    inBuilder ? 'border-2 border-[#4D7C6F]' : 'border-[#E5E0D8]'
                  }`}
                >
                  <div className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5">
                    <div className="w-28 h-28 shrink-0 mx-auto sm:mx-0">
                      <ExerciseIllustration
                        svgPose={exercise.svgPose}
                        title={exercise.name}
                        paused={!svgAnimationEnabled}
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 type-meta text-[#4B5563] tabular-nums">
                          <span
                            className={`font-semibold ${
                              catMeta.accent === 'terracotta'
                                ? 'text-[#A34E36]'
                                : 'text-[#4D7C6F]'
                            }`}
                          >
                            {catMeta.shortLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              isMetabolic ? 'font-semibold text-[#A34E36]' : undefined
                            }
                          >
                            {GOAL_OPTIONS[exercise.goal].short}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Nivel {MOBILITY_OPTIONS[exercise.level].short}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatClock(exercise.durationSeconds)}</span>
                        </div>

                        <div className="flex items-center gap-1.5 -mt-1.5 -mr-1.5 shrink-0">
                          <button
                            type="button"
                            aria-pressed={inBuilder}
                            aria-label={
                              inBuilder
                                ? `Quitar ${exercise.name} de mi rutina personalizada`
                                : `Añadir ${exercise.name} a mi rutina personalizada`
                            }
                            title={
                              inBuilder
                                ? 'Quitar de mi rutina'
                                : 'Añadir a rutina propia (+)'
                            }
                            onClick={() => handleToggleBuilderExercise(exercise.id)}
                            className={`min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              inBuilder
                                ? 'bg-[#4D7C6F] border-[#4D7C6F] text-white'
                                : 'bg-[#FAF8F5] border-[#E5E0D8] text-[#4D7C6F] hover:bg-[#EEF4F1] hover:border-[#4D7C6F]'
                            }`}
                          >
                            {inBuilder ? (
                              <Check className="w-5 h-5" strokeWidth={2.6} />
                            ) : (
                              <Plus className="w-5 h-5" />
                            )}
                          </button>

                          <button
                            type="button"
                            aria-pressed={isFavorite}
                            aria-label={
                              isFavorite
                                ? `Quitar ${exercise.name} de favoritos`
                                : `Guardar ${exercise.name} en favoritos`
                            }
                            title={
                              isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'
                            }
                            onClick={() => onToggleFavorite(exercise.id)}
                            className={`min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              isFavorite
                                ? 'bg-[#FBF1ED] border-[#C26D53] text-[#C26D53]'
                                : 'bg-[#FAF8F5] border-[#E5E0D8] text-[#6B7280] hover:text-[#C26D53] hover:border-[#EBD5CC]'
                            }`}
                          >
                            <Heart
                              className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`}
                            />
                          </button>
                        </div>
                      </div>

                      <h2 className="type-h3 text-[#1F2937]">{exercise.name}</h2>
                      <p className="type-meta text-[#4B5563]">{exercise.benefit}</p>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pt-4 border-t border-[#E5E0D8] bg-[#FAF8F5] space-y-4">
                      <ol className="space-y-2 list-decimal list-inside type-meta text-[#1F2937]">
                        {exercise.steps.map((stepText, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {stepText}
                          </li>
                        ))}
                      </ol>
                      <div className="p-3.5 rounded-xl bg-[#EEF4F1] border border-[#C6D8D1] flex items-start gap-2.5">
                        <Wind className="w-5 h-5 text-[#4D7C6F] shrink-0 mt-0.5" />
                        <p className="type-meta text-[#1F2937]">
                          {exercise.breathCue}.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="px-5 sm:px-6 py-4 border-t border-[#E5E0D8] flex flex-wrap items-center justify-between gap-3 bg-white">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId((prev) =>
                          prev === exercise.id ? null : exercise.id
                        )
                      }
                      aria-expanded={isOpen}
                      className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#E5E0D8] hover:bg-[#FAF8F5] text-[#1F2937] font-semibold type-meta transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <span>{isOpen ? 'Ocultar pasos' : 'Ver pasos'}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onPracticeSingle(exercise)}
                      className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#EEF4F1] hover:bg-[#DFECE7] text-[#1F2937] font-semibold type-meta transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-4 h-4 text-[#4D7C6F] fill-current" />
                      <span>Practicar ejercicio</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Progressive Pagination ("Mostrar 24 más") */}
          {remainingCount > 0 && (
            <div className="pt-2 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="w-full sm:w-auto min-h-[54px] px-8 py-3.5 rounded-xl border-2 border-[#4D7C6F] bg-white hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-btn transition-colors inline-flex items-center justify-center gap-2.5 whitespace-nowrap cursor-pointer tabular-nums"
              >
                <Plus className="w-5 h-5 text-[#4D7C6F]" aria-hidden="true" />
                <span>
                  Mostrar {nextBatchSize} más ({remainingCount}{' '}
                  {remainingCount === 1 ? 'restante' : 'restantes'})
                </span>
              </button>
              <p className="type-meta text-[#4B5563] tabular-nums">
                Has visto {visibleExercises.length} de {filteredExercises.length}{' '}
                ejercicios
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
