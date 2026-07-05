import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

// Simple key-value store for app state like the daily scratchpad.

type Params = { params: { key: string } };

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: Params) {
  const row = getDb()
    .prepare("SELECT value FROM kv WHERE key = ?")
    .get(params.key) as { value: string } | undefined;
  return NextResponse.json({ value: row?.value ?? "" });
}

export async function PUT(request: Request, { params }: Params) {
  const body = (await request.json()) as { value?: string };
  const value = typeof body.value === "string" ? body.value : "";

  getDb()
    .prepare(
      "INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
    )
    .run(params.key, value);

  return NextResponse.json({ value });
}
