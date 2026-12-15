"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Entry {
  participantId: string;
  email: string;
  name?: string;
  score: number;
  correctCount: number;
  totalAnswered: number;
  avgResponseTimeMs: number;
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [status, setStatus] = useState<string>("lobby");

  useEffect(() => {
    const load = async () => {
      const r = await fetch("/api/leaderboard");
      const data = await r.json();
      setEntries(data.leaderboard);
      setStatus(data.state.status);
    };
    load();
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
  }, []);

  const winner = entries[0];

  return (
    <main className="fade-in" style={{ maxWidth: 720, margin: "2rem auto", padding: "0 1rem" }}>
      <h1 className="center">Classement en direct</h1>
      <p className="center muted">
        {status === "running" && "Partie en cours…"}
        {status === "lobby" && "En attente du lancement"}
        {status === "finished" && "Partie terminée"}
      </p>

      {status === "finished" && winner && (
        <div className="panel center" style={{ margin: "1rem 0" }}>
          <h2>🏆 Gagnant</h2>
          <p className="winner" style={{ fontSize: "1.4rem" }}>
            {winner.name ?? winner.email} — {winner.score} pts
          </p>
        </div>
      )}

      <div className="panel">
        <table className="score">
          <thead>
            <tr>
              <th>#</th>
              <th>Participant</th>
              <th>Score</th>
              <th>Bonnes réponses</th>
              <th>Temps moyen</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e, i) => (
              <tr key={e.participantId}>
                <td>{i + 1}</td>
                <td className={i === 0 && status === "finished" ? "winner" : ""}>
                  {e.name ?? e.email}
                </td>
                <td>{e.score}</td>
                <td>{e.correctCount}/{e.totalAnswered}</td>
                <td>{(e.avgResponseTimeMs / 1000).toFixed(1)}s</td>
              </tr>
            ))}
            {entries.length === 0 && (
              <tr><td colSpan={5} className="muted center">Aucun participant pour le moment.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="center" style={{ marginTop: "1rem" }}>
        <Link className="btn secondary" href="/">Retour à l'accueil</Link>
      </p>
    </main>
  );
}
