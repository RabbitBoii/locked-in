import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getDb } from "@/lib/db";
import { toNote, type NoteRow } from "@/lib/rows";
import type { Note } from "@/lib/types";

// Live data — never pre-render at build time.
export const dynamic = "force-dynamic";

export async function GET() {
  const rows = getDb()
    .prepare('SELECT * FROM notes ORDER BY "order" ASC, created_at DESC')
    .all() as NoteRow[];
  return NextResponse.json(rows.map(toNote));
}

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<Note>;

  const maxOrder = getDb()
    .prepare('SELECT COALESCE(MAX("order"), -1) AS max FROM notes')
    .get() as { max: number };

  const note: Note = {
    id: randomUUID(),
    title: body.title ?? "",
    content: body.content ?? "",
    order: body.order ?? maxOrder.max + 1,
    color: body.color ?? "default",
    createdAt: Date.now(),
  };

  getDb().prepare(
    'INSERT INTO notes (id, title, content, "order", color, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(note.id, note.title, note.content, note.order, note.color, note.createdAt);

  return NextResponse.json(note, { status: 201 });
}
