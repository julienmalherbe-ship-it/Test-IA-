export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

// GET : état courant du jeu (page d'annonce + quiz)
export async function GET() {
  const state = await store.getGameState();
  const game = state.gameId ? await store.getGame(state.gameId) : null;
  return NextResponse.json({
    state,
    game: game
      ? {
          id: game.id,
          title: game.title,
          description: game.description,
          level: game.level,
          questionCount: game.questions.length,
        }
      : null,
  });
}

// POST : lancer / arrêter / réinitialiser une partie
// body: { action: "start", gameId } | { action: "finish" } | { action: "reset" }
export async function POST(req: NextRequest) {
  const body = await req.json();
  const current = await store.getGameState();

  if (body.action === "start") {
    const game = await store.getGame(body.gameId);
    if (!game) return NextResponse.json({ error: "Jeu introuvable" }, { status: 404 });
    await store.setGameState({
      status: "running",
      gameId: game.id,
      currentQuestionIndex: 0,
      startedAt: Date.now(),
      finishedAt: null,
    });
  } else if (body.action === "next") {
    const game = current.gameId ? await store.getGame(current.gameId) : null;
    const nextIndex = current.currentQuestionIndex + 1;
    if (game && nextIndex >= game.questions.length) {
      await store.setGameState({ ...current, status: "finished", finishedAt: Date.now(), currentQuestionIndex: nextIndex });
    } else {
      await store.setGameState({ ...current, currentQuestionIndex: nextIndex });
    }
  } else if (body.action === "finish") {
    await store.setGameState({ ...current, status: "finished", finishedAt: Date.now() });
  } else if (body.action === "reset") {
    await store.setGameState({
      status: "lobby",
      gameId: null,
      currentQuestionIndex: 0,
      startedAt: null,
      finishedAt: null,
    });
  } else {
    return NextResponse.json({ error: "Action inconnue" }, { status: 400 });
  }

  return GET();
}
