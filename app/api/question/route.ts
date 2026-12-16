export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

// GET : question courante pour les participants (sans la réponse)
export async function GET() {
  const state = await store.getGameState();
  if (state.status !== "running" || !state.gameId) {
    return NextResponse.json({ state, question: null });
  }
  const game = await store.getGame(state.gameId);
  if (!game) return NextResponse.json({ state, question: null });
  const question = game.questions[state.currentQuestionIndex];
  if (!question) return NextResponse.json({ state, question: null });
  const { answer, ...safe } = question;
  return NextResponse.json({
    state,
    question: { ...safe, index: state.currentQuestionIndex, total: game.questions.length },
    questionStartedAt: state.startedAt,
  });
}
