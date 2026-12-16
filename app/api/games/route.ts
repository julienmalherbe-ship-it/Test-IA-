export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";
import { QuizGame } from "@/lib/types";

// GET : liste des jeux de questions (sans les réponses, pour la page d'accueil)
export async function GET() {
  const games = await store.getGames();
  return NextResponse.json(
    games.map(({ questions, ...rest }) => ({
      ...rest,
      questionCount: questions.length,
    }))
  );
}

// POST : créer ou mettre à jour un jeu de questions complet
export async function POST(req: NextRequest) {
  const game = (await req.json()) as QuizGame;
  if (!game.id || !game.title || !Array.isArray(game.questions)) {
    return NextResponse.json({ error: "Jeu invalide" }, { status: 400 });
  }
  if (!game.createdAt) game.createdAt = Date.now();
  await store.saveGame(game);
  return NextResponse.json({ ok: true, id: game.id });
}
