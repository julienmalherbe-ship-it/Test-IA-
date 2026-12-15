"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type QuestionType = "single" | "multiple" | "ranking" | "word" | "fillblank" | "placement";

interface Question {
  id: string;
  type: QuestionType;
  text: string;
  imageUrl?: string;
  options?: string[];
  blanks?: string[];
  answer: string[];
  points: number;
}

interface Game {
  id: string;
  title: string;
  description: string;
  level: string;
  questionCount?: number;
  questions?: Question[];
  createdAt: number;
}

const TYPE_LABELS: Record<QuestionType, string> = {
  single: "Réponse unique",
  multiple: "Réponses multiples",
  ranking: "Classement",
  word: "Mot",
  fillblank: "Phrase à trou",
  placement: "Placement",
};

const emptyQuestion = (i: number): Question => ({
  id: `q-${Date.now()}-${i}`,
  type: "single",
  text: "",
  options: ["", "", "", ""],
  answer: [],
  points: 1000,
});

export default function AdminPage() {
  const [tab, setTab] = useState<"partie" | "jeux">("partie");
  const [games, setGames] = useState<Game[]>([]);
  const [state, setState] = useState<any>(null);
  const [editing, setEditing] = useState<Game | null>(null);
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    const [g, s] = await Promise.all([
      fetch("/api/games").then((r) => r.json()),
      fetch("/api/game").then((r) => r.json()),
    ]);
    setGames(g);
    setState(s);
  }, []);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 3000);
    return () => clearInterval(t);
  }, [refresh]);

  async function control(action: string, gameId?: string) {
    await fetch("/api/game", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, gameId }),
    });
    refresh();
  }

  async function saveGame() {
    if (!editing) return;
    setMessage("");
    const r = await fetch("/api/games", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    if (r.ok) {
      setMessage("Jeu enregistré ✔");
      setEditing(null);
      refresh();
    } else {
      setMessage("Erreur lors de l'enregistrement");
    }
  }

  async function loadGame(id: string) {
    const g = await fetch(`/api/games/${id}`).then((r) => r.json());
    setEditing(g);
    setTab("jeux");
  }

  async function deleteGame(id: string) {
    if (!confirm("Supprimer ce jeu de questions ?")) return;
    await fetch(`/api/games/${id}`, { method: "DELETE" });
    refresh();
  }

  function updateQuestion(i: number, patch: Partial<Question>) {
    if (!editing) return;
    const questions = [...(editing.questions ?? [])];
    questions[i] = { ...questions[i], ...patch };
    setEditing({ ...editing, questions });
  }

  function onImageUpload(i: number, file: File) {
    const reader = new FileReader();
    reader.onload = () => updateQuestion(i, { imageUrl: String(reader.result) });
    reader.readAsDataURL(file);
  }

  return (
    <main style={{ maxWidth: 860, margin: "2rem auto", padding: "0 1rem" }}>
      <h1 className="center">Espace organisateur</h1>
      <p className="center">
        <Link className="btn secondary" href="/">Page d'annonce</Link>{" "}
        <Link className="btn secondary" href="/leaderboard">Classement</Link>{" "}
        <a className="btn secondary" href="/api/export">⬇ Export CSV</a>
      </p>

      <p className="center" style={{ margin: "1rem 0" }}>
        <button className={`btn ${tab === "partie" ? "" : "secondary"}`} onClick={() => setTab("partie")}>🎮 Partie</button>{" "}
        <button className={`btn ${tab === "jeux" ? "" : "secondary"}`} onClick={() => setTab("jeux")}>🛰️ Jeux de questions</button>
      </p>

      {tab === "partie" && (
        <div className="panel">
          <h2>Contrôle de la partie</h2>
          <p className="muted">
            État actuel : <strong>{state?.state.status}</strong>
            {state?.game && <> — jeu « {state.game.title} », question {state.state.currentQuestionIndex + 1}/{state.game.questionCount}</>}
          </p>
          <h3>Lancer un jeu</h3>
          {games.map((g) => (
            <p key={g.id}>
              <button className="btn" onClick={() => control("start", g.id)}>
                Lancer « {g.title} » ({g.questionCount} q.)
              </button>
            </p>
          ))}
          <h3>Déroulement</h3>
          <p>
            <button className="btn" onClick={() => control("next")}>Question suivante</button>{" "}
            <button className="btn danger" onClick={() => control("finish")}>Terminer la partie</button>{" "}
            <button className="btn secondary" onClick={() => control("reset")}>Réinitialiser (lobby)</button>
          </p>
        </div>
      )}

      {tab === "jeux" && !editing && (
        <div className="panel">
          <h2>Jeux de questions</h2>
          <button
            className="btn"
            onClick={() =>
              setEditing({
                id: `game-${Date.now()}`,
                title: "",
                description: "",
                level: "Débutant",
                questions: [],
                createdAt: Date.now(),
              })
            }
          >
            + Nouveau jeu
          </button>
          {games.map((g) => (
            <div key={g.id} className="panel" style={{ marginTop: "1rem" }}>
              <strong>{g.title}</strong> <span className="badge">{g.level}</span>{" "}
              <span className="muted">{g.questionCount} questions</span>
              <p className="muted">{g.description}</p>
              <button className="btn secondary" onClick={() => loadGame(g.id)}>Modifier</button>{" "}
              <button className="btn danger" onClick={() => deleteGame(g.id)}>Supprimer</button>
            </div>
          ))}
        </div>
      )}

      {tab === "jeux" && editing && (
        <div className="panel">
          <h2>{editing.title || "Nouveau jeu"}</h2>
          <label>Titre</label>
          <input type="text" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
          <label>Description</label>
          <textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          <label>Niveau</label>
          <select value={editing.level} onChange={(e) => setEditing({ ...editing, level: e.target.value })}>
            <option>Débutant</option>
            <option>Confirmé</option>
            <option>Expert</option>
          </select>

          <h3>Questions ({(editing.questions ?? []).length})</h3>
          {(editing.questions ?? []).map((q, i) => (
            <div key={q.id} className="panel" style={{ margin: "1rem 0", borderColor: "rgba(34,211,238,.4)" }}>
              <p>
                <strong>Q{i + 1}</strong>{" "}
                <select
                  value={q.type}
                  onChange={(e) => updateQuestion(i, { type: e.target.value as QuestionType })}
                >
                  {Object.entries(TYPE_LABELS).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>{" "}
                <label style={{ display: "inline-block", margin: 0 }}>
                  Points{" "}
                  <input
                    type="number"
                    style={{ width: 90, display: "inline-block" }}
                    value={q.points}
                    onChange={(e) => updateQuestion(i, { points: Number(e.target.value) })}
                  />
                </label>
                <button className="btn danger" style={{ float: "right" }} onClick={() =>
                  setEditing({ ...editing, questions: editing.questions!.filter((_, j) => j !== i) })
                }>✕</button>
              </p>
              <label>Énoncé</label>
              <textarea value={q.text} onChange={(e) => updateQuestion(i, { text: e.target.value })} />
              <label>Illustration (URL ou fichier image)</label>
              <input
                type="text"
                placeholder="https://…"
                value={q.imageUrl?.startsWith("data:") ? "" : q.imageUrl ?? ""}
                onChange={(e) => updateQuestion(i, { imageUrl: e.target.value || undefined })}
              />
              <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && onImageUpload(i, e.target.files[0])} />
              {q.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="qimage" src={q.imageUrl} alt="aperçu" />
              )}
              {q.type !== "word" && q.type !== "fillblank" && (
                <>
                  <label>Options (une par ligne) — pour le classement : ordre correct</label>
                  <textarea
                    value={(q.options ?? []).join("\n")}
                    onChange={(e) =>
                      updateQuestion(i, {
                        options: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                        answer: q.type === "ranking" ? e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) : q.answer,
                      })
                    }
                  />
                  {q.type !== "ranking" && (
                    <>
                      <label>Bonne(s) réponse(s) — séparer par des virgules</label>
                      <input
                        type="text"
                        value={q.answer.join(", ")}
                        onChange={(e) =>
                          updateQuestion(i, { answer: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })
                        }
                      />
                    </>
                  )}
                </>
              )}
              {q.type === "word" && (
                <>
                  <label>Réponse attendue (variantes acceptées, séparées par des virgules)</label>
                  <input
                    type="text"
                    value={q.answer.join(", ")}
                    onChange={(e) =>
                      updateQuestion(i, { answer: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })
                    }
                  />
                </>
              )}
              {q.type === "fillblank" && (
                <>
                  <label>Réponses des trous (séparées par des virgules, dans l'ordre)</label>
                  <input
                    type="text"
                    value={q.answer.join(", ")}
                    onChange={(e) =>
                      updateQuestion(i, { answer: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })
                    }
                  />
                  <p className="muted" style={{ fontSize: "0.8rem" }}>
                    Utilisez « ____ » dans l'énoncé pour chaque trou.
                  </p>
                </>
              )}
            </div>
          ))}
          <button className="btn secondary" onClick={() => setEditing({ ...editing, questions: [...(editing.questions ?? []), emptyQuestion((editing.questions ?? []).length)] })}>
            + Ajouter une question
          </button>
          <p style={{ marginTop: "1rem" }}>
            <button className="btn" onClick={saveGame}>Enregistrer le jeu</button>{" "}
            <button className="btn secondary" onClick={() => setEditing(null)}>Annuler</button>
          </p>
          {message && <p>{message}</p>}
        </div>
      )}
    </main>
  );
}
