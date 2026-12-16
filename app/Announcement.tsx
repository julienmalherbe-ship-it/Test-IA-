"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface GameInfo {
  state: {
    status: "lobby" | "running" | "finished";
    currentQuestionIndex: number;
  };
  game: {
    title: string;
    description: string;
    level: string;
    questionCount: number;
  } | null;
}

export default function Announcement({ qrDataUrl }: { qrDataUrl: string }) {
  const [info, setInfo] = useState<GameInfo | null>(null);

  useEffect(() => {
    const load = async () => {
      const r = await fetch("/api/game");
      setInfo(await r.json());
    };
    load();
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, []);

  const status = info?.state.status ?? "lobby";

  return (
    <main className="center fade-in" style={{ maxWidth: 640, margin: "3rem auto", padding: "0 1rem" }}>
      <h1>Quiz Astro</h1>
      <p className="muted" style={{ fontSize: "1.1rem" }}>
        Scannez le QR code avec votre smartphone pour participer au quiz astronomique !
      </p>

      <div className="qr" style={{ margin: "1.5rem 0" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qrDataUrl} alt="QR code pour rejoindre le quiz" />
      </div>

      <p>
        <Link className="btn" href="/play">Rejoindre le quiz</Link>
      </p>

      <div className="panel" style={{ marginTop: "1.5rem" }}>
        {info?.game ? (
          <>
            <h2>{info.game.title}</h2>
            <p className="muted">{info.game.description}</p>
            <p>
              <span className="badge">Niveau {info.game.level}</span>{" "}
              <span className="badge">{info.game.questionCount} questions</span>
            </p>
          </>
        ) : (
          <p className="muted">Aucun jeu lancé pour le moment.</p>
        )}
        <p style={{ marginTop: "1rem" }}>
          {status === "lobby" && <span className="badge">En attente de lancement</span>}
          {status === "running" && (
            <span className="badge" style={{ borderColor: "var(--success)", color: "var(--success)" }}>
              Question {Math.min((info?.state.currentQuestionIndex ?? 0) + 1, info?.game?.questionCount ?? 0)} en cours
            </span>
          )}
          {status === "finished" && <span className="badge">Partie terminée — voir le classement</span>}
        </p>
        <p style={{ marginTop: "1rem" }}>
          <Link className="btn secondary" href="/leaderboard">Classement en direct</Link>{" "}
          <Link className="btn secondary" href="/admin">Espace organisateur</Link>
        </p>
      </div>
    </main>
  );
}
