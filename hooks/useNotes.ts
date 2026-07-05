"use client";

import { useCollection } from "./useCollection";
import type { Note } from "@/lib/types";

export function useNotes() {
  const { items, ...rest } = useCollection<Note>("/api/notes");
  return { notes: items, ...rest };
}
