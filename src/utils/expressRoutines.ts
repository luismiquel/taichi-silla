import { EXERCISES } from '../data/exercises';
import {
  Exercise,
  ExerciseGoal,
  ExpressKitId,
  MobilityLevel,
  PersonalPlan,
  PlannedExercise,
} from '../types/taichi';

export interface ExpressKitOption {
  id: ExpressKitId;
  title: string;
  subtitle: string;
  categorySummary: string;
  goal: ExerciseGoal;
  mobility: MobilityLevel;
}

export const EXPRESS_KIT_OPTIONS: ExpressKitOption[] = [
  {
    id: 'cuello-hombros',
    title: 'Alivio de cuello y hombros',
    subtitle: 'Suelta la tensión cervical y despeja los trapecios en 3 minutos.',
    categorySummary: 'Cuello y Hombros',
    goal: 'rigidez',
    mobility: 'suave',
  },
  {
    id: 'energia-matinal',
    title: 'Activar energía matinal',
    subtitle: 'Despierta la respiración y activa el cuerpo con ritmo suave.',
    categorySummary: 'Respiración · Cardio Suave',
    goal: 'metabolismo',
    mobility: 'intermedio',
  },
  {
    id: 'calmar-mente',
    title: 'Calmar la mente antes de dormir',
    subtitle: 'Respira despacio y aquieta el sistema nervioso sentado.',
    categorySummary: 'Respiración Suave',
    goal: 'relajacion',
    mobility: 'suave',
  },
  {
    id: 'circulacion-piernas',
    title: 'Circulación en piernas y pies',
    subtitle: 'Activa tobillos, pantorrillas y caderas para piernas ligeras.',
    categorySummary: 'Pies · Cadera y Piernas',
    goal: 'postura',
    mobility: 'suave',
  },
];

function pickDistinct(pool: Exercise[], count: number, excludeIds: Set<string>): Exercise[] {
  const picked: Exercise[] = [];
  for (const ex of pool) {
    if (picked.length >= count) break;
    if (excludeIds.has(ex.id)) continue;
    excludeIds.add(ex.id);
    picked.push(ex);
  }
  return picked;
}

/**
 * Builds an instant 3-minute (3 exercises x 60s) Chair Tai Chi express session
 * strictly filtered from the 200-exercise catalog.
 */
export function buildExpressRoutinePlan(kitId: ExpressKitId): PersonalPlan {
  const meta =
    EXPRESS_KIT_OPTIONS.find((item) => item.id === kitId) ?? EXPRESS_KIT_OPTIONS[0];
  const usedIds = new Set<string>();
  let selected: Exercise[] = [];

  if (kitId === 'cuello-hombros') {
    const pool = EXERCISES.filter((ex) => ex.category === 'cuelloHombros');
    selected = pickDistinct(pool, 3, usedIds);
  } else if (kitId === 'energia-matinal') {
    const respPool = EXERCISES.filter((ex) => ex.category === 'respiracion');
    const cardioPool = EXERCISES.filter(
      (ex) => ex.category === 'cardioMetabolismo'
    );
    selected = [
      ...pickDistinct(respPool, 1, usedIds),
      ...pickDistinct(cardioPool, 2, usedIds),
    ];
  } else if (kitId === 'calmar-mente') {
    const gentleRespPool = EXERCISES.filter(
      (ex) => ex.category === 'respiracion' && ex.level === 'suave'
    );
    selected = pickDistinct(gentleRespPool, 3, usedIds);
    if (selected.length < 3) {
      const fallbackResp = EXERCISES.filter((ex) => ex.category === 'respiracion');
      selected = [...selected, ...pickDistinct(fallbackResp, 3 - selected.length, usedIds)];
    }
  } else {
    const feetPool = EXERCISES.filter((ex) => ex.category === 'piesCirculacion');
    const legsPool = EXERCISES.filter((ex) => ex.category === 'caderaPiernas');
    selected = [
      ...pickDistinct(feetPool, 2, usedIds),
      ...pickDistinct(legsPool, 1, usedIds),
    ];
  }

  const plannedExercises: PlannedExercise[] = selected.slice(0, 3).map((ex) => ({
    ...ex,
    plannedDurationSeconds: 60,
  }));

  return {
    id: `express-${kitId}-${Date.now()}`,
    createdAt: new Date().toISOString(),
    answers: {
      mobility: meta.mobility,
      goal: meta.goal,
      duration: 5,
    },
    title: `Exprés 3 min · ${meta.title}`,
    totalDurationSeconds: plannedExercises.length * 60,
    exercises: plannedExercises,
  };
}
