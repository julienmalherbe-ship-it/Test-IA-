export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

// GET : détail complet d'un jeu (back-office, inclut les réponses)
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const game = await store.getGame(params.id);
  if (!game) return NextResponse.json({ error: "Jeu introuvable" }, { status: 404 });
  return NextResponse.json(game);
}

// DELETE : supprimer un jeu
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  await store.deleteGame(params.id);
  return NextResponse.json({ ok: true });
}
