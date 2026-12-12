import { EXERCISES, EXERCISES_BY_CATEGORY } from '../data/exercises';
import {
  Category,
  Exercise,
  ExerciseGoal,
  MobilityLevel,
  PersonalPlan,
  PlannedExercise,
  ProgramType,
} from '../types/taichi';

export interface ProgramDayDefinition {
  day: number;
  title: string;
  subtitle: string;
  categories: Category[];
  goal: ExerciseGoal;
  level: MobilityLevel;
  exerciseCount: number; // total including opener & closer
}

export const SEVEN_DAY_CURRICULUM: ProgramDayDefinition[] = [
  {
    day: 1,
    title: 'Respiración y Enraizamiento',
    subtitle: 'Despierta la calma del Dantian y conecta los pies con el suelo.',
    categories: ['respiracion', 'piesCirculacion'],
    goal: 'relajacion',
    level: 'suave',
    exerciseCount: 5,
  },
  {
    day: 2,
    title: 'Soltura de Cuello y Hombros',
    subtitle: 'Libera la tensión acumulada en nuca, trapecios y clavículas.',
    categories: ['cuelloHombros', 'respiracion'],
    goal: 'rigidez',
    level: 'suave',
    exerciseCount: 5,
  },
  {
    day: 3,
    title: 'Manos de Seda y Brazos Fluidos',
    subtitle: 'Movilidad suave de dedos, muñecas, codos y coordinación bilateral.',
    categories: ['brazosManos', 'cuelloHombros'],
    goal: 'rigidez',
    level: 'suave',
    exerciseCount: 5,
  },
  {
    day: 4,
    title: 'Espalda Larga y Postura Serena',
    subtitle: 'Alineación vertical, gato-vaca sentado y apertura dorsal segura.',
    categories: ['espaldaPostura', 'coreCintura'],
    goal: 'postura',
    level: 'suave',
    exerciseCount: 5,
  },
  {
    day: 5,
    title: 'Cintura Flexible y Centro Firme',
    subtitle: 'Giros asistidos, círculos pélvicos y activación suave del core.',
    categories: ['coreCintura', 'caderaPiernas'],
    goal: 'postura',
    level: 'intermedio',
    exerciseCount: 6,
  },
  {
    day: 6,
    title: 'Piernas Activas y Circulación',
    subtitle: 'Fuerza segura de muslos, caderas sueltas y bombeo venoso.',
    categories: ['caderaPiernas', 'piesCirculacion'],
    goal: 'postura',
    level: 'intermedio',
    exerciseCount: 6,
  },
  {
    day: 7,
    title: 'Flujo Integral de Celebración',
    subtitle: 'Secuencia armónica de cuerpo completo con vitalidad suave.',
    categories: ['cardioMetabolismo', 'espaldaPostura', 'respiracion'],
    goal: 'metabolismo',
    level: 'intermedio',
    exerciseCount: 6,
  },
];

export const TWENTY_ONE_DAY_CURRICULUM: ProgramDayDefinition[] = [
  // Semana 1: Despertar y Movilidad Suave
  {
    day: 1,
    title: 'Raíces y Respiración del Dantian',
    subtitle: 'Primera toma de contacto serena con la postura sentada.',
    categories: ['respiracion', 'piesCirculacion'],
    goal: 'relajacion',
    level: 'suave',
    exerciseCount: 5,
  },
  {
    day: 2,
    title: 'Alivio Cervical y Hombros Libres',
    subtitle: 'Movimientos delicados para soltar la nuca y abrir el pecho.',
    categories: ['cuelloHombros'],
    goal: 'rigidez',
    level: 'suave',
    exerciseCount: 5,
  },
  {
    day: 3,
    title: 'Hilo de Seda en Manos y Muñecas',
    subtitle: 'Despierta la agilidad de dedos, muñecas y antebrazos.',
    categories: ['brazosManos'],
    goal: 'rigidez',
    level: 'suave',
    exerciseCount: 5,
  },
  {
    day: 4,
    title: 'Columna Viva y Apertura Dorsal',
    subtitle: 'Elongación axial y movilidad amable vértebra a vértebra.',
    categories: ['espaldaPostura'],
    goal: 'postura',
    level: 'suave',
    exerciseCount: 5,
  },
  {
    day: 5,
    title: 'El Centro de la Cintura',
    subtitle: 'Giros suaves y círculos pélvicos para lubricar la zona media.',
    categories: ['coreCintura'],
    goal: 'rigidez',
    level: 'suave',
    exerciseCount: 5,
  },
  {
    day: 6,
    title: 'Caderas Libres y Muslos Seguros',
    subtitle: 'Aperturas de cadera y extensiones suaves de rodilla.',
    categories: ['caderaPiernas'],
    goal: 'postura',
    level: 'suave',
    exerciseCount: 5,
  },
  {
    day: 7,
    title: 'Descanso Activo y Sonidos Curativos',
    subtitle: 'Cierre de la primera semana integrando respiración y circulación.',
    categories: ['respiracion', 'piesCirculacion'],
    goal: 'relajacion',
    level: 'suave',
    exerciseCount: 6,
  },
  // Semana 2: Coordinación, Postura y Fuerza Suave
  {
    day: 8,
    title: 'Bomba Circulatoria de Pies y Piernas',
    subtitle: 'Talones, puntas y masaje plantar para activar el retorno venoso.',
    categories: ['piesCirculacion', 'caderaPiernas'],
    goal: 'postura',
    level: 'suave',
    exerciseCount: 6,
  },
  {
    day: 9,
    title: 'Alas Abiertas: Hombros y Espalda',
    subtitle: 'Fortalecimiento interescapular y expansión torácica.',
    categories: ['cuelloHombros', 'espaldaPostura'],
    goal: 'postura',
    level: 'intermedio',
    exerciseCount: 6,
  },
  {
    day: 10,
    title: 'Coordinación Bilateral de Brazos',
    subtitle: 'Empujes alternos y espirales fluidas para mente y manos.',
    categories: ['brazosManos', 'coreCintura'],
    goal: 'postura',
    level: 'intermedio',
    exerciseCount: 6,
  },
  {
    day: 11,
    title: 'Primer Despertar Metabólico Suave',
    subtitle: 'Marcha fluida sentado y braceo continuo sin impacto.',
    categories: ['cardioMetabolismo', 'piesCirculacion'],
    goal: 'metabolismo',
    level: 'suave',
    exerciseCount: 6,
  },
  {
    day: 12,
    title: 'Torsiones Seguras y Core Estable',
    subtitle: 'Estabilidad del tronco y oblicuos en silla.',
    categories: ['coreCintura', 'espaldaPostura'],
    goal: 'postura',
    level: 'intermedio',
    exerciseCount: 6,
  },
  {
    day: 13,
    title: 'Fuerza de Piernas para el Día a Día',
    subtitle: 'Cuádriceps activos, paso del gato y equilibrio sentado.',
    categories: ['caderaPiernas', 'coreCintura'],
    goal: 'postura',
    level: 'intermedio',
    exerciseCount: 6,
  },
  {
    day: 14,
    title: 'Armonía y Calma de Mitad de Reto',
    subtitle: 'Visualización de energía, respiración profunda y soltura.',
    categories: ['respiracion', 'cuelloHombros'],
    goal: 'relajacion',
    level: 'suave',
    exerciseCount: 6,
  },
  // Semana 3: Fluidez Completa, Vitalidad y Maestría
  {
    day: 15,
    title: 'Ritmo y Energía: Boxeo de Sombras',
    subtitle: 'Secuencias continuas de tren superior y cintura activa.',
    categories: ['cardioMetabolismo', 'brazosManos'],
    goal: 'metabolismo',
    level: 'intermedio',
    exerciseCount: 7,
  },
  {
    day: 16,
    title: 'Espalda Fuerte y Postura Maestra',
    subtitle: 'Elongación profunda, bisagra de cadera y control dorsal.',
    categories: ['espaldaPostura', 'cuelloHombros'],
    goal: 'postura',
    level: 'intermedio',
    exerciseCount: 7,
  },
  {
    day: 17,
    title: 'Agilidad de Cadera y Patadas Bajas',
    subtitle: 'Control de piernas, abducciones y enraizamiento firme.',
    categories: ['caderaPiernas', 'piesCirculacion'],
    goal: 'postura',
    level: 'activo',
    exerciseCount: 7,
  },
  {
    day: 18,
    title: 'Cardio Fluido de Cuerpo Completo',
    subtitle: 'Remos dobles, pasos laterales y respiración rítmica continua.',
    categories: ['cardioMetabolismo', 'caderaPiernas'],
    goal: 'metabolismo',
    level: 'intermedio',
    exerciseCount: 7,
  },
  {
    day: 19,
    title: 'Manos como Nubes y Cintura Libre',
    subtitle: 'Integración clásica de brazos, tronco y mirada serena.',
    categories: ['coreCintura', 'brazosManos', 'respiracion'],
    goal: 'rigidez',
    level: 'intermedio',
    exerciseCount: 7,
  },
  {
    day: 20,
    title: 'Vitalidad Total sin Impacto',
    subtitle: 'Secuencia encadenada combinando energía, postura y piernas.',
    categories: ['cardioMetabolismo', 'espaldaPostura', 'coreCintura'],
    goal: 'metabolismo',
    level: 'activo',
    exerciseCount: 7,
  },
  {
    day: 21,
    title: 'Gran Cierre de los 21 Días',
    subtitle: 'Celebración serena integrando respiración, flujo y gratitud.',
    categories: ['respiracion', 'cuelloHombros', 'espaldaPostura', 'cardioMetabolismo'],
    goal: 'relajacion',
    level: 'intermedio',
    exerciseCount: 7,
  },
];

export function getProgramCurriculum(program: ProgramType): ProgramDayDefinition[] {
  return program === 21 ? TWENTY_ONE_DAY_CURRICULUM : SEVEN_DAY_CURRICULUM;
}

/**
 * Deterministically builds a progressive PersonalPlan for a specific program day,
 * rotating across the 200-exercise catalog so every day offers fresh movements.
 */
export function buildProgramDayPlan(
  program: ProgramType,
  dayNumber: number
): PersonalPlan {
  const curriculum = getProgramCurriculum(program);
  const def =
    curriculum.find((d) => d.day === dayNumber) ?? curriculum[0];

  const opener =
    EXERCISES.find((ex) => ex.id === 'respiracion-dantian') ?? EXERCISES[0];
  const closer =
    EXERCISES.find((ex) => ex.id === 'cierre-armonizacion-dantian') ??
    EXERCISES[EXERCISES.length - 1];

  const middleSlots = Math.max(2, def.exerciseCount - 2);
  const chosen: Exercise[] = [];
  const chosenIds = new Set<string>([opener.id, closer.id]);

  // Pull distinct exercises per day using day-based stride across the 25 exercises in each category
  let round = 0;
  while (chosen.length < middleSlots && round < 12) {
    for (let cIdx = 0; cIdx < def.categories.length; cIdx++) {
      if (chosen.length >= middleSlots) break;
      const cat = def.categories[cIdx];
      const pool = EXERCISES_BY_CATEGORY[cat].filter(
        (ex) => !chosenIds.has(ex.id)
      );
      if (pool.length === 0) continue;

      // Prefer exercises compatible with the day's gentleness when level === 'suave'
      const gentlePool =
        def.level === 'suave'
          ? pool.filter((ex) => ex.level !== 'activo')
          : pool;
      const source = gentlePool.length > 0 ? gentlePool : pool;

      const offset = (def.day * 3 + round * 5 + cIdx * 2) % source.length;
      const picked = source[offset];
      if (picked && !chosenIds.has(picked.id)) {
        chosen.push(picked);
        chosenIds.add(picked.id);
      }
    }
    round += 1;
  }

  const sequence = [opener, ...chosen, closer];
  const plannedExercises: PlannedExercise[] = sequence.map((ex, idx) => ({
    ...ex,
    plannedDurationSeconds:
      idx === 0 || idx === sequence.length - 1
        ? 55
        : Math.max(65, Math.min(95, ex.durationSeconds)),
  }));

  const totalDurationSeconds = plannedExercises.reduce(
    (sum, ex) => sum + ex.plannedDurationSeconds,
    0
  );

  return {
    id: `program-${program}-day-${def.day}`,
    createdAt: new Date().toISOString(),
    answers: {
      mobility: def.level,
      goal: def.goal,
      duration: program === 21 && def.day >= 15 ? 10 : 5,
      preferredCategories: def.categories,
    },
    title: `Reto ${program} Días · Día ${def.day}: ${def.title}`,
    totalDurationSeconds,
    exercises: plannedExercises,
    programContext: {
      program,
      day: def.day,
      dayTitle: def.title,
    },
  };
}
