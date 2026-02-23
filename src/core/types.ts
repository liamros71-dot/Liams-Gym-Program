export type UUID = string;

export type SetEntry = {
  id: UUID;
  weightKg: number | null;
  reps: number | null;
  rpe: number | null;
  vbtMs?: number | null; // optional per set
  note?: string;
};

export type ExerciseTemplate = {
  id: UUID;
  name: string;
  allowVbt: boolean; // toggle per exercise
  defaultSets: number; // used when creating a workout from template
};

export type SessionTemplate = {
  id: UUID;
  name: string;
  exercises: ExerciseTemplate[];
  createdAt: number;
  updatedAt: number;
};

export type ExerciseLog = {
  id: UUID;
  templateExerciseId: UUID;
  name: string;
  allowVbt: boolean;
  sets: SetEntry[];
};

export type WorkoutLog = {
  id: UUID;
  templateSessionId: UUID | null;
  sessionName: string;
  startedAt: number;
  completedAt: number | null;
  notes?: string;
  exercises: ExerciseLog[];
};

export type AppData = {
  version: number;
  templates: SessionTemplate[];
  workouts: WorkoutLog[];
};
