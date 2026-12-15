import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";
import { computePoints, isCorrect } from "@/lib/scoring";

// POST : enregistrer une réponse avec son temps de réponse
// body: { participantId, questionId, response: string[], responseTimeMs }
export async function POST(req: NextRequest) {
  const body = await req.json();
  const state = await store.getGameState();
  if (state.status !== "running" || !state.gameId) {
    return NextResponse.json({ error: "Partie non en cours" }, { status: 409 });
  }
  const game = await store.getGame(state.gameId);
  const question = game?.questions.find((q) => q.id === body.questionId);
  if (!question) return NextResponse.json({ error: "Question introuvable" }, { status: 404 });

  const participant = await store.getParticipant(body.participantId);
  if (!participant) return NextResponse.json({ error: "Participant introuvable" }, { status: 404 });

  const response: string[] = Array.isArray(body.response) ? body.response : [String(body.response ?? "")];
  const responseTimeMs = Math.max(0, Number(body.responseTimeMs) || 0);
  const correct = isCorrect(question, response);
  const points = computePoints(question, correct, responseTimeMs);

  await store.addAnswer({
    participantId: participant.id,
    questionId: question.id,
    correct,
    responseTimeMs,
    answeredAt: Date.now(),
    points,
  });

  return NextResponse.json({ correct, points, responseTimeMs });
}
