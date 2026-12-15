import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";
import { Participant } from "@/lib/types";

// POST : enregistrer un participant (email obligatoire, RGPD)
// body: { email, name? }
export async function POST(req: NextRequest) {
  const body = await req.json();
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "Email invalide" }, { status: 400 });
  }
  const existing = (await store.getParticipants()).find(
    (p) => p.email === email
  );
  const participant: Participant = existing ?? {
    id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    email,
    name: String(body.name ?? "").trim() || undefined,
    registeredAt: Date.now(),
  };
  if (!existing) await store.addParticipant(participant);
  return NextResponse.json({ participant });
}
