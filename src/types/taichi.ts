import {
  Category,
  Exercise,
  ExerciseBodyCategory,
  ExerciseGoal,
  Goal,
  MobilityLevel,
} from '../data/exercises';

export type {
  Category,
  Exercise,
  ExerciseBodyCategory,
  ExerciseGoal,
  Goal,
  MobilityLevel,
};

export type PreferredDuration = 5 | 10 | 15;

export type TextSizePreference = 'normal' | 'large' | 'xlarge';

export type VisualTheme = 'calido' | 'nocturno' | 'contraste';

export interface QuizAnswers {
  mobility: MobilityLevel;
  goal: ExerciseGoal;
  duration: PreferredDuration;
  preferredCategories?: Category[];
}

export interface PlannedExercise extends Exercise {
  plannedDurationSeconds: number;
}

export type ProgramType = 7 | 21;

export interface ProgramContext {
  program: ProgramType;
  day: number;
  dayTitle: string;
}

export interface ProgramProgress {
  activeProgram: ProgramType;
  completedDays: {
    7: number[];
    21: number[];
  };
  completedAt: {
    7?: string;
    21?: string;
  };
  userName: string;
}

export interface ZenAudioPreferences {
  bowlEnabled: boolean;
  ambientEnabled: boolean;
  ambientMode: 'drone' | 'rain' | 'stream' | 'bamboo';
}

export interface PersonalPlan {
  id: string;
  createdAt: string;
  answers: QuizAnswers;
  title: string;
  totalDurationSeconds: number;
  exercises: PlannedExercise[];
  programContext?: ProgramContext;
}

export interface CompletedSession {
  id: string;
  completedAt: string;
  planTitle: string;
  durationSeconds: number;
  exercisesCompleted: number;
  goal: ExerciseGoal;
  mobility: MobilityLevel;
}

export type ActiveTab = 'plan' | 'sesion' | 'biblioteca' | 'guia';

export type ExpressKitId =
  | 'cuello-hombros'
  | 'energia-matinal'
  | 'calmar-mente'
  | 'circulacion-piernas';

export type WellnessMood = 'tenso' | 'cansado' | 'bien';

export type StiffnessLevel = 1 | 2 | 3 | 4 | 5;

export interface WellnessSnapshot {
  mood: WellnessMood;
  stiffness: StiffnessLevel;
}

export interface WellnessCheckRecord {
  id: string;
  timestamp: string;
  planTitle: string;
  before?: WellnessSnapshot;
  after: WellnessSnapshot;
}

export interface CustomRoutine {
  id: string;
  name: string;
  exerciseIds: string[];
  createdAt: string;
}

export interface DailyReminderPreference {
  time: string; // HH:MM
  inAppEnabled: boolean;
}
