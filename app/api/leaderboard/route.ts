export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { buildLeaderboard } from "@/lib/scoring";

// GET : classement en direct (polling côté écran de projection)
export async function GET() {
  const [participants, answers, state] = await Promise.all([
    store.getParticipants(),
    store.getAnswers(),
    store.getGameState(),
  ]);
  return NextResponse.json({
    state,
    leaderboard: buildLeaderboard(participants, answers),
  });
}
