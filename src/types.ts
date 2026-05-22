export interface User {
  username: string;
  name: string;
  targetExam: string;
}

export type PlannerEventType = "exam" | "simulated" | "review" | "rest" | "taf" | "essay" | "appointment";
export type PriorityType = "low" | "medium" | "high";

export interface PlannerEvent {
  id: string;
  date: string;
  title: string;
  type: PlannerEventType;
  completed: boolean;
  priority: PriorityType;
}

export interface StudyLog {
  id: string;
  date: string;
  subject: string;
  topic: string;
  durationMinutes: number;
  difficulty: "easy" | "medium" | "hard";
  productivity: number; // 1 to 5
  notes?: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  subject: string;
  difficultyRating: "easy" | "medium" | "hard" | "unrated";
  reviewsCount: number;
}

export interface Doubt {
  id: string;
  subject: string;
  question: string;
  answer?: string;
  resolved: boolean;
  priority: PriorityType;
  date: string;
}

export interface EssayFeedbackDetail {
  competence: string;
  score: number;
  feedback: string;
}

export interface EssayFeedback {
  score: number;
  comment: string;
  details: EssayFeedbackDetail[];
}

export interface Essay {
  id: string;
  title: string;
  theme: string;
  content: string;
  wordsCount: number;
  timeSpentSeconds: number;
  date: string;
  feedback?: EssayFeedback;
}

export type PhysicalExerciseType = "pushups" | "running" | "situps" | "pullups";

export interface TafLog {
  id: string;
  date: string;
  exercise: PhysicalExerciseType;
  count: number;
  runningDistanceKm?: number;
  durationSeconds?: number;
  notes?: string;
}

export interface TafGoals {
  pushups: number;
  situps: number;
  runningKm: number;
  runningTimeSeconds: number;
  pullups: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlockedAt?: string; // ISO String of unlock hour
}

export interface CadetProgress {
  planner: PlannerEvent[];
  studyLogs: StudyLog[];
  flashcards: Flashcard[];
  doubts: Doubt[];
  essays: Essay[];
  taf: TafLog[];
  tafGoals: TafGoals;
  achievements: Achievement[];
}
