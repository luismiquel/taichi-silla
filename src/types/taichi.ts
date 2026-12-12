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
  ambientMode: 'drone' | 'rain';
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
