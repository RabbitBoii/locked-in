export type Priority = "low" | "med" | "high";

export interface Task {
  id: string;
  title: string;
  priority: Priority;
  /** ISO date (yyyy-mm-dd) the task is scheduled for, or null for someday */
  date: string | null;
  done: boolean;
  createdAt: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  order: number;
  color: string;
  createdAt: number;
}

export type Tab = "today" | "focus" | "notes";
