import { EXERCISES } from '../data/exercises';
import {
  Category,
  ExerciseGoal,
  MobilityLevel,
  PersonalPlan,
  PlannedExercise,
  PreferredDuration,
  QuizAnswers,
} from '../types/taichi';
import { CATEGORY_LIST, CATEGORY_META_MAP } from './categoriesMeta';

export const BODY_CATEGORY_LABELS: Record<Category, string> = CATEGORY_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item.shortLabel;
    return acc;
  },
  {} as Record<Category, string>
);

export const MOBILITY_OPTIONS: Record<
  MobilityLevel,
  { title: string; short: string; description: string }
> = {
  suave: {
    title: 'Suave',
    short: 'Suave',
    description:
      'Movimientos muy lentos y seguros, sin exigir amplitud excesiva ni esfuerzo en las piernas.',
  },
  intermedio: {
    title: 'Intermedio',
    short: 'Intermedio',
    description:
      'Mayor apertura de brazos, movilidad fluida de hombros y coordinación suave de cintura.',
  },
  activo: {
    title: 'Activo',
    short: 'Activo',
    description:
      'Secuencias amplias y fluidas con activación ligera de tronco, espalda y estabilidad sentado.',
  },
};

export const GOAL_OPTIONS: Record<
  ExerciseGoal,
  { title: string; short: string; description: string }
> = {
  rigidez: {
    title: 'Rigidez articular',
    short: 'Rigidez articular',
    description:
      'Enfoque suave en hombros, pecho, espalda y muñecas para recuperar soltura sin dolor.',
  },
  postura: {
    title: 'Equilibrio y postura',
    short: 'Equilibrio y postura',
    description:
      'Alineación de la espalda, estabilidad del centro y coordinación consciente sentado.',
  },
  relajacion: {
    title: 'Relajación',
    short: 'Relajación',
    description:
      'Ritmo muy pausado con respiración abdominal profunda para calmar la mente y soltar tensiones.',
  },
  metabolismo: {
    title: 'Activar el metabolismo y quemar calorías',
    short: 'Metabolismo activo',
    description:
      'Movimientos fluidos continuos de mayor amplitud y ritmo constante, sin impacto.',
  },
};

export const DURATION_OPTIONS: Record<
  PreferredDuration,
  { title: string; count: number; description: string }
> = {
  5: {
    title: '5 minutos',
    count: 4,
    description: '4 ejercicios esenciales para empezar con suavidad.',
  },
  10: {
    title: '10 minutos',
    count: 6,
    description: '6 movimientos equilibrados con apertura, flujo y cierre.',
  },
  15: {
    title: '15 minutos',
    count: 8,
    description: '8 ejercicios completos para una práctica profunda y serena.',
  },
};

const PLAN_TITLES: Record<ExerciseGoal, string> = {
  rigidez: 'Rutina Personal para Rigidez Articular',
  postura: 'Rutina Personal de Equilibrio y Postura',
  relajacion: 'Rutina Personal de Relajación y Calma',
  metabolismo: 'Rutina Activa de Metabolismo y Energía',
};

const LEVEL_RANK: Record<MobilityLevel, number> = {
  suave: 1,
  intermedio: 2,
  activo: 3,
};

const GOAL_DEFAULT_CATEGORY_ORDER: Record<ExerciseGoal, Category[]> = {
  rigidez: [
    'cuelloHombros',
    'brazosManos',
    'espaldaPostura',
    'caderaPiernas',
    'piesCirculacion',
    'coreCintura',
    'respiracion',
    'cardioMetabolismo',
  ],
  postura: [
    'espaldaPostura',
    'coreCintura',
    'caderaPiernas',
    'piesCirculacion',
    'cuelloHombros',
    'brazosManos',
    'respiracion',
    'cardioMetabolismo',
  ],
  relajacion: [
    'respiracion',
    'cuelloHombros',
    'espaldaPostura',
    'piesCirculacion',
    'brazosManos',
    'coreCintura',
    'caderaPiernas',
    'cardioMetabolismo',
  ],
  metabolismo: [
    'cardioMetabolismo',
    'caderaPiernas',
    'coreCintura',
    'brazosManos',
    'espaldaPostura',
    'piesCirculacion',
    'cuelloHombros',
    'respiracion',
  ],
};

function createEmptyCategoryCounts(): Record<Category, number> {
  return {
    respiracion: 0,
    cuelloHombros: 0,
    brazosManos: 0,
    espaldaPostura: 0,
    coreCintura: 0,
    caderaPiernas: 0,
    piesCirculacion: 0,
    cardioMetabolismo: 0,
  };
}

export function generatePersonalPlan(answers: QuizAnswers): PersonalPlan {
  const targetCount = DURATION_OPTIONS[answers.duration].count; // 4, 6, or 8
  const targetSeconds = answers.duration * 60;

  const selectedZones: Category[] = (answers.preferredCategories ?? []).filter(
    (cat): cat is Category => Boolean(CATEGORY_META_MAP[cat])
  );
  const selectedZoneSet = new Set<Category>(selectedZones);

  // Always begin with Dantian centering and end with Closing harmonization
  const opener =
    EXERCISES.find((ex) => ex.id === 'respiracion-dantian') ?? EXERCISES[0];
  const closer =
    EXERCISES.find((ex) => ex.id === 'cierre-armonizacion-dantian') ??
    EXERCISES[EXERCISES.length - 1];
  const middlePool = EXERCISES.filter(
    (ex) => ex.id !== opener.id && ex.id !== closer.id
  );

  const scored = middlePool
    .map((ex, idx) => {
      let score = 0;
      const exRank = LEVEL_RANK[ex.level];

      if (answers.mobility === 'suave') {
        if (exRank === 1) score += 48;
        else if (exRank === 2) score += 14;
        else score -= 45;
      } else if (answers.mobility === 'intermedio') {
        if (exRank === 2) score += 45;
        else if (exRank === 1) score += 32;
        else score += 12;
      } else {
        if (exRank === 3) score += 48;
        else if (exRank === 2) score += 36;
        else score += 18;
      }

      // Strongly boost user-selected preferred categories so their chosen zones combine
      if (selectedZoneSet.size > 0 && selectedZoneSet.has(ex.category)) {
        score += 65;
      }

      if (answers.goal === 'metabolismo') {
        if (ex.goal === 'metabolismo' || ex.category === 'cardioMetabolismo') {
          score += 70;
        } else if (
          ex.category === 'caderaPiernas' ||
          ex.category === 'coreCintura'
        ) {
          score += 16;
        }
      } else if (ex.goal === answers.goal) {
        score += 48;
      } else if (
        answers.goal === 'rigidez' &&
        (ex.category === 'cuelloHombros' ||
          ex.category === 'brazosManos' ||
          ex.category === 'espaldaPostura' ||
          ex.category === 'caderaPiernas')
      ) {
        score += 18;
      } else if (
        answers.goal === 'postura' &&
        (ex.category === 'espaldaPostura' ||
          ex.category === 'coreCintura' ||
          ex.category === 'caderaPiernas' ||
          ex.category === 'piesCirculacion')
      ) {
        score += 20;
      } else if (
        answers.goal === 'relajacion' &&
        (ex.category === 'respiracion' ||
          ex.category === 'cuelloHombros' ||
          ex.category === 'piesCirculacion')
      ) {
        score += 18;
      }

      // Deterministic gentle tie-breaker across all exercises
      score += (EXERCISES.length - idx) * 0.05;

      return { ex, score, originalIdx: idx };
    })
    .sort((a, b) => b.score - a.score);

  const slotsNeeded = targetCount - 2;
  const chosen: typeof scored = [];
  const categoryCount = createEmptyCategoryCounts();

  const defaultOrder = GOAL_DEFAULT_CATEGORY_ORDER[answers.goal];
  const preferredOrder: Category[] =
    selectedZones.length > 0
      ? [
          ...selectedZones,
          ...defaultOrder.filter((cat) => !selectedZoneSet.has(cat)),
        ]
      : defaultOrder;

  const isAllowedForMobility = (exLevel: MobilityLevel) =>
    answers.mobility !== 'suave' || exLevel !== 'activo';

  // Pass 1: Guarantee representation across preferred zones (or diverse goal categories)
  if (selectedZones.length > 0) {
    // Cycle through user-selected categories round-robin first so chosen zones truly blend
    let addedInRound = true;
    while (chosen.length < slotsNeeded && addedInRound) {
      addedInRound = false;
      for (const cat of selectedZones) {
        if (chosen.length >= slotsNeeded) break;
        const match = scored.find(
          (item) =>
            item.ex.category === cat &&
            !chosen.some((c) => c.ex.id === item.ex.id) &&
            isAllowedForMobility(item.ex.level)
        );
        if (match) {
          chosen.push(match);
          categoryCount[cat] += 1;
          addedInRound = true;
        }
      }
    }
  } else {
    // No specific zones selected: pick 1 top-scoring exercise per distinct category first
    for (const cat of preferredOrder) {
      if (chosen.length >= slotsNeeded) break;
      const match = scored.find(
        (item) =>
          item.ex.category === cat &&
          !chosen.some((c) => c.ex.id === item.ex.id) &&
          isAllowedForMobility(item.ex.level)
      );
      if (match) {
        chosen.push(match);
        categoryCount[cat] += 1;
      }
    }
  }

  // Pass 2: Fill remaining slots by highest score while avoiding over-concentrating a single category
  const maxPerCategory =
    answers.goal === 'metabolismo' ? 4 : selectedZones.length === 1 ? 6 : 2;

  for (const item of scored) {
    if (chosen.length >= slotsNeeded) break;
    if (chosen.some((c) => c.ex.id === item.ex.id)) continue;
    if (!isAllowedForMobility(item.ex.level)) continue;
    if (categoryCount[item.ex.category] >= maxPerCategory) continue;
    chosen.push(item);
    categoryCount[item.ex.category] += 1;
  }

  // Pass 3: Relaxed fallback if still short (e.g., strict suave filter on active-only categories)
  for (const item of scored) {
    if (chosen.length >= slotsNeeded) break;
    if (chosen.some((c) => c.ex.id === item.ex.id)) continue;
    chosen.push(item);
  }

  // Order smoothly from top-down Tai Chi flow (or continuous cardio rhythm for metabolismo)
  const flowOrder: Record<Category, number> =
    answers.goal === 'metabolismo'
      ? {
          respiracion: 1,
          cuelloHombros: 2,
          brazosManos: 3,
          cardioMetabolismo: 4,
          coreCintura: 5,
          caderaPiernas: 6,
          espaldaPostura: 7,
          piesCirculacion: 8,
        }
      : {
          respiracion: 1,
          cuelloHombros: 2,
          brazosManos: 3,
          espaldaPostura: 4,
          coreCintura: 5,
          caderaPiernas: 6,
          piesCirculacion: 7,
          cardioMetabolismo: 8,
        };

  const middleSelected = chosen
    .sort(
      (a, b) =>
        flowOrder[a.ex.category] - flowOrder[b.ex.category] ||
        a.originalIdx - b.originalIdx
    )
    .map((item) => item.ex);

  const sequence = [opener, ...middleSelected, closer];

  // For metabolismo, keep warm-up and cool-down concise so more time goes to continuous active flow
  const plannedExercises: PlannedExercise[] = (() => {
    if (answers.goal === 'metabolismo') {
      const bookendSeconds = answers.duration === 5 ? 45 : 55;
      const activeBudget = Math.max(120, targetSeconds - bookendSeconds * 2);
      const rawMiddleTotal = middleSelected.reduce(
        (sum, ex) => sum + ex.durationSeconds,
        0
      );
      const middleRatio = rawMiddleTotal > 0 ? activeBudget / rawMiddleTotal : 1;

      return sequence.map((ex, idx) => {
        if (idx === 0 || idx === sequence.length - 1) {
          return { ...ex, plannedDurationSeconds: bookendSeconds };
        }
        return {
          ...ex,
          plannedDurationSeconds: Math.max(
            50,
            Math.round((ex.durationSeconds * middleRatio) / 5) * 5
          ),
        };
      });
    }

    const rawTotal = sequence.reduce((sum, ex) => sum + ex.durationSeconds, 0);
    const ratio = targetSeconds / rawTotal;
    return sequence.map((ex) => ({
      ...ex,
      plannedDurationSeconds: Math.max(
        45,
        Math.round((ex.durationSeconds * ratio) / 5) * 5
      ),
    }));
  })();

  const totalDurationSeconds = plannedExercises.reduce(
    (sum, ex) => sum + ex.plannedDurationSeconds,
    0
  );

  return {
    id: `plan-${Date.now()}`,
    createdAt: new Date().toISOString(),
    answers: {
      ...answers,
      preferredCategories: selectedZones,
    },
    title: PLAN_TITLES[answers.goal],
    totalDurationSeconds,
    exercises: plannedExercises,
  };
}

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatMinutes(seconds: number): string {
  return `${Math.max(1, Math.round(seconds / 60))} min`;
}
