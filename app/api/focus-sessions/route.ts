import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

/** GET /api/focus-sessions?date=yyyy-mm-dd → { count } for that local date. */
export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date");
  if (!date) {
    return NextResponse.json({ error: "date is required" }, { status: 400 });
  }
  const row = getDb()
    .prepare("SELECT COUNT(*) AS count FROM focus_sessions WHERE date = ?")
    .get(date) as { count: number };
  return NextResponse.json({ count: row.count });
}

/** POST { date, duration } → logs one completed work session. */
export async function POST(request: Request) {
  const body = (await request.json()) as { date?: string; duration?: number };
  if (!body.date || typeof body.duration !== "number") {
    return NextResponse.json(
      { error: "date and duration are required" },
      { status: 400 }
    );
  }

  getDb()
    .prepare(
      "INSERT INTO focus_sessions (id, date, duration, completed_at) VALUES (?, ?, ?, ?)"
    )
    .run(randomUUID(), body.date, Math.round(body.duration), Date.now());

  const row = getDb()
    .prepare("SELECT COUNT(*) AS count FROM focus_sessions WHERE date = ?")
    .get(body.date) as { count: number };
  return NextResponse.json({ count: row.count }, { status: 201 });
}
