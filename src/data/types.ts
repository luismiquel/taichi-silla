export type Category =
  | 'respiracion'
  | 'cuelloHombros'
  | 'brazosManos'
  | 'espaldaPostura'
  | 'coreCintura'
  | 'caderaPiernas'
  | 'piesCirculacion'
  | 'cardioMetabolismo';

export type ExerciseBodyCategory = Category;

export type ExerciseGoal = 'rigidez' | 'postura' | 'relajacion' | 'metabolismo';
export type Goal = ExerciseGoal;

export type MobilityLevel = 'suave' | 'intermedio' | 'activo';

export interface Exercise {
  id: string;
  name: string;
  category: Category;
  goal: ExerciseGoal;
  level: MobilityLevel;
  durationSeconds: number;
  breathCue: string;
  steps: [string, string, string];
  benefit: string;
  svgPose: string;
}
