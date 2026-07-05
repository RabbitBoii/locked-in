"use client";

import { useState } from "react";
import type { Priority, Task } from "@/lib/types";
import { todayLocalISO } from "@/lib/date";
import { PrioritySelect } from "./PrioritySelect";
import { DateField } from "./DateField";

interface TaskComposerProps {
  onAdd: (data: Partial<Task>) => Promise<unknown>;
}

export function TaskComposer({ onAdd }: TaskComposerProps) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("med");
  const [date, setDate] = useState<string | null>(todayLocalISO());

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await onAdd({ title: title.trim(), priority, date });
    setTitle("");
    // priority and date stick around — likely adding similar tasks in a row
  }

  return (
    <form
      onSubmit={submit}
      className="mb-8 flex flex-wrap items-center gap-2 rounded-2xl border border-edge bg-surface p-2 shadow-card"
    >
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What needs doing?"
        aria-label="Task title"
        className="min-w-40 flex-1 bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted"
      />
      <PrioritySelect value={priority} onChange={setPriority} />
      <DateField value={date} onChange={setDate} />
      <button
        type="submit"
        disabled={!title.trim()}
        className="rounded-lg bg-accent px-3.5 py-1.5 font-mono text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
      >
        add
      </button>
    </form>
  );
}
