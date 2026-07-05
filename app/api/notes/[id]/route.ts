import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { toNote, type NoteRow } from "@/lib/rows";
import type { Note } from "@/lib/types";

type Params = { params: { id: string } };

export async function PATCH(request: Request, { params }: Params) {
  const body = (await request.json()) as Partial<Note>;
  const row = getDb().prepare("SELECT * FROM notes WHERE id = ?").get(params.id) as
    | NoteRow
    | undefined;

  if (!row) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const current = toNote(row);
  const updated: Note = {
    ...current,
    title: body.title ?? current.title,
    content: body.content ?? current.content,
    order: body.order ?? current.order,
    color: body.color ?? current.color,
  };

  getDb().prepare(
    'UPDATE notes SET title = ?, content = ?, "order" = ?, color = ? WHERE id = ?'
  ).run(updated.title, updated.content, updated.order, updated.color, updated.id);

  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, { params }: Params) {
  const result = getDb().prepare("DELETE FROM notes WHERE id = ?").run(params.id);
  if (result.changes === 0) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
