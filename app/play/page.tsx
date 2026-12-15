"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

type QuestionType = "single" | "multiple" | "ranking" | "word" | "fillblank" | "placement";

interface Question {
  id: string;
  type: QuestionType;
  text: string;
  imageUrl?: string;
  options?: string[];
  index: number;
  total: number;
}

interface Participant {
  id: string;
  email: string;
  name?: string;
}

export default function PlayPage() {
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"lobby" | "running" | "finished">("lobby");
  const [question, setQuestion] = useState<Question | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [wordAnswer, setWordAnswer] = useState("");
  const [blankAnswers, setBlankAnswers] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ correct: boolean; points: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const questionStartRef = useRef<number>(0);
  const answeredRef = useRef<string | null>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("quiz-astro-participant");
    if (saved) setParticipant(JSON.parse(saved));
  }, []);

  const poll = useCallback(async () => {
    const r = await fetch("/api/question");
    const data = await r.json();
    setStatus(data.state.status);
    const q: Question | null = data.question;
    if (q && q.id !== answeredRef.current) {
      setQuestion(q);
      setSelected([]);
      setWordAnswer("");
      setBlankAnswers([]);
      setFeedback(null);
      answeredRef.current = null;
      questionStartRef.current = Date.now();
    } else if (!q) {
      setQuestion(null);
    }
  }, []);

  useEffect(() => {
    poll();
    const t = setInterval(poll, 2000);
    return () => clearInterval(t);
  }, [poll]);

  async function register(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const r = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name }),
    });
    const data = await r.json();
    if (!r.ok) {
      setError(data.error ?? "Erreur");
      return;
    }
    localStorage.setItem("quiz-astro-participant", JSON.stringify(data.participant));
    setParticipant(data.participant);
  }

  function toggleOption(opt: string) {
    if (!question) return;
    if (question.type === "single" || question.type === "placement") {
      setSelected([opt]);
    } else {
      setSelected((s) => (s.includes(opt) ? s.filter((x) => x !== opt) : [...s, opt]));
    }
  }

  function moveOption(index: number, dir: -1 | 1) {
    setSelected((s) => {
      const next = [...s];
      const j = index + dir;
      if (j < 0 || j >= next.length) return s;
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });
  }

  async function submit() {
    if (!participant || !question || submitting || answeredRef.current === question.id) return;
    setSubmitting(true);
    let response: string[] = [];
    if (question.type === "word") response = [wordAnswer];
    else if (question.type === "fillblank") response = blankAnswers;
    else response = selected;

    const responseTimeMs = Date.now() - questionStartRef.current;
    const r = await fetch("/api/answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        participantId: participant.id,
        questionId: question.id,
        response,
        responseTimeMs,
      }),
    });
    const data = await r.json();
    if (r.ok) {
      setFeedback({ correct: data.correct, points: data.points });
      answeredRef.current = question.id;
    }
    setSubmitting(false);
  }

  if (!participant) {
    return (
      <main className="fade-in" style={{ maxWidth: 480, margin: "3rem auto", padding: "0 1rem" }}>
        <h1>Rejoindre le quiz</h1>
        <div className="panel">
          <form onSubmit={register}>
            <label htmlFor="email">Email (requis pour recevoir les réponses et les lots)</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@exemple.fr"
            />
            <label htmlFor="name">Nom ou pseudo (facultatif)</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ex. AstroFan42"
            />
            {error && <p style={{ color: "var(--danger)" }}>{error}</p>}
            <p className="muted" style={{ fontSize: "0.8rem" }}>
              Votre email sert uniquement à cet événement (envoi des réponses et des lots) et peut être
              supprimé sur demande.
            </p>
            <button className="btn" type="submit" style={{ marginTop: "1rem" }}>
              Valider
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="fade-in" style={{ maxWidth: 640, margin: "2rem auto", padding: "0 1rem" }}>
      <p className="muted center">
        Connecté en tant que <strong>{participant.email}</strong>
      </p>

      {status === "lobby" && (
        <div className="panel center">
          <h2>En attente…</h2>
          <p className="muted">L'organisateur va lancer le quiz dans un instant. ✨</p>
        </div>
      )}

      {status === "finished" && (
        <div className="panel center">
          <h2>Partie terminée !</h2>
          <p className="muted">Merci d'avoir participé. Le gagnant est désigné sur le classement.</p>
          <p><Link className="btn" href="/leaderboard">Voir le classement</Link></p>
        </div>
      )}

      {status === "running" && question && (
        <div className="panel">
          <p className="center">
            <span className="badge">Question {question.index + 1} / {question.total}</span>{" "}
            <span className="timer">
              {((now - questionStartRef.current) / 1000).toFixed(1)}s
            </span>
          </p>
          <h2 style={{ fontSize: "1.2rem" }}>{question.text}</h2>
          {question.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="qimage" src={question.imageUrl} alt="Illustration de la question" />
          )}

          {(question.type === "single" || question.type === "multiple" || question.type === "placement") &&
            question.options?.map((opt) => (
              <button
                key={opt}
                type="button"
                className={`option ${selected.includes(opt) ? "selected" : ""}`}
                onClick={() => toggleOption(opt)}
                disabled={!!feedback}
              >
                {opt}
              </button>
            ))}

          {question.type === "ranking" && (
            <>
              {selected.length === 0 && question.options?.map((opt) => (
                <button key={opt} type="button" className="option" onClick={() => toggleOption(opt)}>
                  + {opt}
                </button>
              ))}
              {selected.map((opt, i) => (
                <div key={opt} style={{ display: "flex", gap: "0.5rem", margin: "0.4rem 0" }}>
                  <button type="button" className="option selected" style={{ flex: 1 }} disabled>
                    {i + 1}. {opt}
                  </button>
                  <button type="button" className="btn secondary" onClick={() => moveOption(i, -1)}>↑</button>
                  <button type="button" className="btn secondary" onClick={() => moveOption(i, 1)}>↓</button>
                </div>
              ))}
            </>
          )}

          {question.type === "word" && (
            <input
              type="text"
              value={wordAnswer}
              onChange={(e) => setWordAnswer(e.target.value)}
              placeholder="Votre réponse…"
              disabled={!!feedback}
            />
          )}

          {question.type === "fillblank" && (
            <>
              {question.text.split(/____+/).map((part, i, arr) => (
                <span key={i}>
                  {part}
                  {i < arr.length - 1 && (
                    <input
                      type="text"
                      style={{ width: 140, display: "inline-block", margin: "0 0.3rem" }}
                      value={blankAnswers[i] ?? ""}
                      onChange={(e) =>
                        setBlankAnswers((b) => {
                          const n = [...b];
                          n[i] = e.target.value;
                          return n;
                        })
                      }
                      disabled={!!feedback}
                    />
                  )}
                </span>
              ))}
            </>
          )}

          {!feedback ? (
            <button className="btn" style={{ marginTop: "1rem", width: "100%" }} onClick={submit} disabled={submitting}>
              {submitting ? "Envoi…" : "Valider ma réponse"}
            </button>
          ) : (
            <p className="center" style={{ marginTop: "1rem", fontSize: "1.1rem" }}>
              {feedback.correct ? (
                <span style={{ color: "var(--success)" }}>✔ Bonne réponse ! +{feedback.points} pts</span>
              ) : (
                <span style={{ color: "var(--danger)" }}>✘ Mauvaise réponse</span>
              )}
            </p>
          )}
        </div>
      )}
    </main>
  );
}
