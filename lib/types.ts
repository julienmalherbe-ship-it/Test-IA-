export type QuestionType =
  | "single" // réponse unique (QCM)
  | "multiple" // réponses multiples
  | "ranking" // classement (ordonnancement)
  | "word" // mot (réponse libre courte)
  | "fillblank" // phrase à trou
  | "placement"; // placement sur une image

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  imageUrl?: string; // illustration de la question
  options?: string[]; // single / multiple / ranking (à ordonner)
  blanks?: string[]; // fillblank : parties masquées, ex. ["Vénus", "Mars"]
  answer: string[]; // réponses attendues (plusieurs pour multiple/ranking/fillblank)
  points: number; // points de base si bonne réponse
}

export interface QuizGame {
  id: string;
  title: string;
  description: string;
  level: string; // ex. "Débutant", "Confirmé", "Expert"
  questions: Question[];
  createdAt: number;
}

export interface Participant {
  id: string;
  email: string;
  name?: string;
  registeredAt: number;
}

export interface AnswerRecord {
  participantId: string;
  questionId: string;
  correct: boolean;
  responseTimeMs: number; // temps de réponse mesuré
  answeredAt: number;
  points: number;
}

export type GameStatus = "lobby" | "running" | "finished";

export interface GameState {
  status: GameStatus;
  gameId: string | null; // jeu de questions lancé
  currentQuestionIndex: number;
  startedAt: number | null;
  finishedAt: number | null;
}

export interface LeaderboardEntry {
  participantId: string;
  email: string;
  name?: string;
  score: number;
  correctCount: number;
  totalAnswered: number;
  avgResponseTimeMs: number;
}
