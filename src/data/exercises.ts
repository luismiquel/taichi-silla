import { RESPIRACION_EXERCISES } from './categories/respiracion';
import { CUELLO_HOMBROS_EXERCISES } from './categories/cuelloHombros';
import { BRAZOS_MANOS_EXERCISES } from './categories/brazosManos';
import { ESPALDA_POSTURA_EXERCISES } from './categories/espaldaPostura';
import { CORE_CINTURA_EXERCISES } from './categories/coreCintura';
import { CADERA_PIERNAS_EXERCISES } from './categories/caderaPiernas';
import { PIES_CIRCULACION_EXERCISES } from './categories/piesCirculacion';
import { CARDIO_METABOLISMO_EXERCISES } from './categories/cardioMetabolismo';
import { Category, Exercise } from './types';

export type {
  Category,
  Exercise,
  ExerciseBodyCategory,
  ExerciseGoal,
  Goal,
  MobilityLevel,
} from './types';

export const EXERCISES_BY_CATEGORY: Record<Category, Exercise[]> = {
  respiracion: RESPIRACION_EXERCISES,
  cuelloHombros: CUELLO_HOMBROS_EXERCISES,
  brazosManos: BRAZOS_MANOS_EXERCISES,
  espaldaPostura: ESPALDA_POSTURA_EXERCISES,
  coreCintura: CORE_CINTURA_EXERCISES,
  caderaPiernas: CADERA_PIERNAS_EXERCISES,
  piesCirculacion: PIES_CIRCULACION_EXERCISES,
  cardioMetabolismo: CARDIO_METABOLISMO_EXERCISES,
};

/**
 * Catálogo unificado modular de Tai Chi y Qi Gong en silla.
 * Escala de forma limpia hasta 200 ejercicios (25 por cada una de las 8 categorías).
 */
export const EXERCISES: Exercise[] = [
  ...RESPIRACION_EXERCISES,
  ...CUELLO_HOMBROS_EXERCISES,
  ...BRAZOS_MANOS_EXERCISES,
  ...ESPALDA_POSTURA_EXERCISES,
  ...CORE_CINTURA_EXERCISES,
  ...CADERA_PIERNAS_EXERCISES,
  ...PIES_CIRCULACION_EXERCISES,
  ...CARDIO_METABOLISMO_EXERCISES,
];
