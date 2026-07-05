import type { Task, Note } from "./types";

// SQLite row shapes (snake_case, integers for booleans) <-> app types.

export interface TaskRow {
  id: string;
  title: string;
  priority: Task["priority"];
  date: string | null;
  done: number;
  created_at: number;
}

export interface NoteRow {
  id: string;
  title: string;
  content: string;
  order: number;
  color: string;
  created_at: number;
}

export function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    priority: row.priority,
    date: row.date,
    done: row.done === 1,
    createdAt: row.created_at,
  };
}

export function toNote(row: NoteRow): Note {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    order: row.order,
    color: row.color,
    createdAt: row.created_at,
  };
}
