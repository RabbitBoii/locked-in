import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { toTask, type TaskRow } from "@/lib/rows";
import type { Task } from "@/lib/types";

type Params = { params: { id: string } };

export async function PATCH(request: Request, { params }: Params) {
  const body = (await request.json()) as Partial<Task>;
  const row = getDb().prepare("SELECT * FROM tasks WHERE id = ?").get(params.id) as
    | TaskRow
    | undefined;

  if (!row) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const current = toTask(row);
  const updated: Task = {
    ...current,
    title: body.title?.trim() || current.title,
    priority: body.priority ?? current.priority,
    date: body.date !== undefined ? body.date : current.date,
    done: body.done ?? current.done,
  };

  getDb().prepare(
    "UPDATE tasks SET title = ?, priority = ?, date = ?, done = ? WHERE id = ?"
  ).run(updated.title, updated.priority, updated.date, updated.done ? 1 : 0, updated.id);

  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, { params }: Params) {
  const result = getDb().prepare("DELETE FROM tasks WHERE id = ?").run(params.id);
  if (result.changes === 0) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
