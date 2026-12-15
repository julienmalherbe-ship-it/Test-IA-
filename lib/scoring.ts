import { AnswerRecord, LeaderboardEntry, Participant, Question } from "./types";

const SPEED_BONUS_MAX = 1000; // bonus max pour une réponse instantanée
const SPEED_WINDOW_MS = 30000; // fenêtre de 30 s pour le bonus de rapidité

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}

export function isCorrect(question: Question, response: string[]): boolean {
  const given = response.map(normalize).filter(Boolean).sort();
  const expected = question.answer.map(normalize).sort();
  if (given.length !== expected.length) return false;
  return given.every((v, i) => v === expected[i]);
}

export function computePoints(
  question: Question,
  correct: boolean,
  responseTimeMs: number
): number {
  if (!correct) return 0;
  const clamped = Math.min(Math.max(responseTimeMs, 0), SPEED_WINDOW_MS);
  const bonus = Math.round(
    SPEED_BONUS_MAX * (1 - clamped / SPEED_WINDOW_MS)
  );
  return question.points + bonus;
}

export function buildLeaderboard(
  participants: Participant[],
  answers: AnswerRecord[]
): LeaderboardEntry[] {
  const byParticipant = new Map<string, AnswerRecord[]>();
  for (const a of answers) {
    const list = byParticipant.get(a.participantId) ?? [];
    list.push(a);
    byParticipant.set(a.participantId, list);
  }
  return participants
    .map((p) => {
      const list = byParticipant.get(p.id) ?? [];
      const score = list.reduce((s, a) => s + a.points, 0);
      const correctCount = list.filter((a) => a.correct).length;
      const avg =
        list.length > 0
          ? Math.round(list.reduce((s, a) => s + a.responseTimeMs, 0) / list.length)
          : 0;
      return {
        participantId: p.id,
        email: p.email,
        name: p.name,
        score,
        correctCount,
        totalAnswered: list.length,
        avgResponseTimeMs: avg,
      };
    })
    .sort((a, b) => b.score - a.score || a.avgResponseTimeMs - b.avgResponseTimeMs);
}
