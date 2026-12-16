export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { buildLeaderboard } from "@/lib/scoring";

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// GET : export CSV des participants, réponses, temps et scores (envoi des lots)
export async function GET() {
  const [participants, answers, games, state] = await Promise.all([
    store.getParticipants(),
    store.getAnswers(),
    store.getGames(),
    store.getGameState(),
  ]);
  const leaderboard = buildLeaderboard(participants, answers);
  const game = state.gameId ? games.find((g) => g.id === state.gameId) : null;

  const lines: string[] = [];
  lines.push("email;nom;score;bonnes_reponses;temps_moyen_ms");
  for (const e of leaderboard) {
    lines.push(
      [csvCell(e.email), csvCell(e.name ?? ""), e.score, e.correctCount, e.avgResponseTimeMs].join(";")
    );
  }
  lines.push("");
  lines.push("# Détail des réponses");
  lines.push("email;question_id;correct;temps_reponse_ms;points;date_reponse");
  const byId = new Map(participants.map((p) => [p.id, p]));
  for (const a of answers.sort((x, y) => x.answeredAt - y.answeredAt)) {
    const p = byId.get(a.participantId);
    lines.push(
      [
        csvCell(p?.email ?? ""),
        csvCell(a.questionId),
        a.correct ? "oui" : "non",
        a.responseTimeMs,
        a.points,
        new Date(a.answeredAt).toISOString(),
      ].join(";")
    );
  }
  lines.push("");
  lines.push(`# Jeu: ${game ? game.title : "aucun"} — niveau ${game?.level ?? "-"}`);

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="quiz-astro-resultats.csv"',
    },
  });
}
