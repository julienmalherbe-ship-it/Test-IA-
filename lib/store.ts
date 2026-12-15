import { promises as fs } from "fs";
import path from "path";
import {
  AnswerRecord,
  GameState,
  Participant,
  QuizGame,
} from "./types";
import { seedGames } from "./seed";

interface StoreData {
  games: QuizGame[];
  participants: Participant[];
  answers: AnswerRecord[];
  gameState: GameState;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

function emptyData(): StoreData {
  return {
    games: seedGames(),
    participants: [],
    answers: [],
    gameState: {
      status: "lobby",
      gameId: null,
      currentQuestionIndex: 0,
      startedAt: null,
      finishedAt: null,
    },
  };
}

async function load(): Promise<StoreData> {
  const g = globalThis as unknown as { __quizStore?: StoreData };
  if (g.__quizStore) return g.__quizStore;
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    g.__quizStore = JSON.parse(raw) as StoreData;
  } catch {
    g.__quizStore = emptyData();
    await persist(g.__quizStore);
  }
  return g.__quizStore as StoreData;
}

async function persist(data: StoreData): Promise<void> {
  if (process.env.VERCEL) return; // serverless : persistance à brancher sur KV/Supabase
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

async function mutate(fn: (data: StoreData) => void): Promise<StoreData> {
  const data = await load();
  fn(data);
  const g = globalThis as unknown as { __quizStore?: StoreData };
  g.__quizStore = data;
  await persist(data);
  return data;
}

export const store = {
  getGames: async () => (await load()).games,
  getGame: async (id: string) => (await load()).games.find((g) => g.id === id),
  saveGame: async (game: QuizGame) =>
    mutate((d) => {
      const i = d.games.findIndex((g) => g.id === game.id);
      if (i >= 0) d.games[i] = game;
      else d.games.push(game);
    }).then(() => undefined),
  deleteGame: async (id: string) =>
    mutate((d) => {
      d.games = d.games.filter((g) => g.id !== id);
    }).then(() => undefined),

  getGameState: async () => (await load()).gameState,
  setGameState: async (state: GameState) =>
    mutate((d) => {
      d.gameState = state;
    }).then(() => undefined),

  addParticipant: async (p: Participant) =>
    mutate((d) => {
      if (!d.participants.some((x) => x.email.toLowerCase() === p.email.toLowerCase())) {
        d.participants.push(p);
      }
    }).then(async () => {
      const d = await load();
      return d.participants.find(
        (x) => x.email.toLowerCase() === p.email.toLowerCase()
      )!;
    }),
  getParticipants: async () => (await load()).participants,
  getParticipant: async (id: string) =>
    (await load()).participants.find((p) => p.id === id),

  addAnswer: async (a: AnswerRecord) =>
    mutate((d) => {
      d.answers.push(a);
    }).then(() => undefined),
  getAnswers: async () => (await load()).answers,
};
