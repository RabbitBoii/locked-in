import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getDb } from "@/lib/db";
import { toTask, type TaskRow } from "@/lib/rows";
import type { Task } from "@/lib/types";

// Live data — never pre-render at build time.
export const dynamic = "force-dynamic";

export async function GET() {
  const rows = getDb()
    .prepare("SELECT * FROM tasks ORDER BY created_at DESC")
    .all() as TaskRow[];
  return NextResponse.json(rows.map(toTask));
}

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<Task>;

  if (!body.title?.trim()) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }

  const task: Task = {
    id: randomUUID(),
    title: body.title.trim(),
    priority: body.priority ?? "med",
    date: body.date ?? null,
    done: false,
    createdAt: Date.now(),
  };

  getDb().prepare(
    "INSERT INTO tasks (id, title, priority, date, done, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(task.id, task.title, task.priority, task.date, 0, task.createdAt);

  return NextResponse.json(task, { status: 201 });
}
