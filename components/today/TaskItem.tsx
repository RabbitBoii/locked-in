"use client";

import { useState } from "react";
import type { Priority, Task } from "@/lib/types";
import { PrioritySelect, PRIORITY_PILL } from "./PrioritySelect";

interface TaskItemProps {
  task: Task;
  overdue?: boolean;
  onUpdate: (id: string, patch: Partial<Task>) => void;
  onDelete: (id: string) => void;
}

export function TaskItem({ task, overdue = false, onUpdate, onDelete }: TaskItemProps) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [date, setDate] = useState(task.date ?? "");

  function startEdit() {
    setTitle(task.title);
    setPriority(task.priority);
    setDate(task.date ?? "");
    setEditing(true);
  }

  function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onUpdate(task.id, { title: title.trim(), priority, date: date || null });
    setEditing(false);
  }

  if (editing) {
    return (
      <form
        onSubmit={saveEdit}
        className="flex flex-wrap items-center gap-2 rounded-xl border border-accent/40 bg-surface px-3 py-2"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Edit task title"
          autoFocus
          className="min-w-32 flex-1 bg-transparent py-1 text-sm outline-none"
        />
        <PrioritySelect value={priority} onChange={setPriority} />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Edit due date"
          className="rounded-lg border border-edge bg-transparent px-2 py-1 font-mono text-xs text-muted outline-none [color-scheme:light] dark:[color-scheme:dark]"
        />
        <button
          type="submit"
          className="rounded-lg bg-accent px-3 py-1 font-mono text-xs font-semibold text-white hover:opacity-90"
        >
          save
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="rounded-lg px-2 py-1 font-mono text-xs text-muted hover:text-fg"
        >
          cancel
        </button>
      </form>
    );
  }

  return (
    <div className="group flex items-center gap-3 rounded-xl border border-edge bg-surface px-3 py-2.5 transition-colors hover:border-accent/30">
      <button
        type="button"
        role="checkbox"
        aria-checked={task.done}
        aria-label={`Mark "${task.title}" ${task.done ? "not done" : "done"}`}
        onClick={() => onUpdate(task.id, { done: !task.done })}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
          task.done
            ? "border-accent bg-accent text-white"
            : "border-edge hover:border-accent"
        }`}
      >
        {task.done && (
          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        )}
      </button>

      <span
        className={`flex-1 text-sm ${
          task.done ? "text-muted line-through" : ""
        }`}
      >
        {task.title}
      </span>

      <span className={`rounded-md px-2 py-0.5 font-mono text-[11px] ${PRIORITY_PILL[task.priority]}`}>
        {task.priority}
      </span>

      {task.date && (
        <span
          className={`font-mono text-[11px] ${
            overdue ? "text-rose-600 dark:text-rose-400" : "text-muted"
          }`}
        >
          {task.date}
        </span>
      )}

      <div className="flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          onClick={startEdit}
          aria-label={`Edit "${task.title}"`}
          className="rounded-md p-1.5 text-muted hover:bg-surface-hover hover:text-fg"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete "${task.title}"`}
          className="rounded-md p-1.5 text-muted hover:bg-rose-500/10 hover:text-rose-500"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
