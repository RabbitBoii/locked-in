"use client";

import { useEffect, useMemo, useState } from "react";
import type { Task } from "@/lib/types";
import { todayLocalISO } from "@/lib/date";
import { useTasks } from "@/hooks/useTasks";
import { TabHeader } from "@/components/TabHeader";
import { TaskComposer } from "@/components/today/TaskComposer";
import { TaskItem } from "@/components/today/TaskItem";
import { Scratchpad } from "@/components/today/Scratchpad";

const PRIORITY_RANK: Record<Task["priority"], number> = { high: 0, med: 1, low: 2 };

function sortTasks(list: Task[]): Task[] {
  return [...list].sort(
    (a, b) =>
      PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
      // dated before undated, earlier dates first
      (a.date ?? "9999-12-31").localeCompare(b.date ?? "9999-12-31") ||
      a.createdAt - b.createdAt
  );
}

export function TodayTab() {
  const { tasks, loading, add, update, remove } = useTasks();
  const [showCompleted, setShowCompleted] = useState(false);

  // Local (not UTC) calendar date, re-derived on mount so an overnight
  // tab doesn't go stale on first interaction the next morning.
  const [today, setToday] = useState(todayLocalISO);
  const [heading, setHeading] = useState("");
  useEffect(() => {
    setToday(todayLocalISO());
    setHeading(
      new Date().toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    );
  }, []);

  const { pending, todayTasks, completed } = useMemo(() => {
    const open = tasks.filter((t) => !t.done);
    return {
      // carried-over: strictly before today's local date
      pending: sortTasks(open.filter((t) => t.date !== null && t.date < today)),
      // today, undated, or future-dated (so nothing silently disappears)
      todayTasks: sortTasks(open.filter((t) => t.date === null || t.date >= today)),
      completed: sortTasks(tasks.filter((t) => t.done)),
    };
  }, [tasks, today]);

  return (
    <div className="flex h-full flex-col">
      <TabHeader path="today" title="Today" subtitle={heading || " "} />

      <TaskComposer onAdd={add} />

      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : (
        <div className="flex flex-col gap-8">
          {pending.length > 0 && (
            <section className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.04] p-4">
              <h2 className="mb-3 flex items-center gap-2 font-mono text-xs tracking-widest text-amber-600 dark:text-amber-400">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                pending · carried over
                <span className="text-muted">({pending.length})</span>
              </h2>
              <div className="flex flex-col gap-2">
                {pending.map((task) => (
                  <TaskItem key={task.id} task={task} overdue onUpdate={update} onDelete={remove} />
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="mb-3 font-mono text-xs tracking-widest text-muted">
              today <span>({todayTasks.length})</span>
            </h2>
            {todayTasks.length === 0 ? (
              <p className="rounded-xl border border-dashed border-edge px-4 py-6 text-center text-sm text-muted">
                nothing on the list — add something above ↑
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {todayTasks.map((task) => (
                  <TaskItem key={task.id} task={task} onUpdate={update} onDelete={remove} />
                ))}
              </div>
            )}
          </section>

          {completed.length > 0 && (
            <section>
              <button
                type="button"
                onClick={() => setShowCompleted((v) => !v)}
                className="mb-3 flex items-center gap-2 font-mono text-xs tracking-widest text-muted transition-colors hover:text-fg"
              >
                <svg
                  className={`h-3 w-3 transition-transform ${showCompleted ? "rotate-90" : ""}`}
                  viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                >
                  <path d="M9 18l6-6-6-6" />
                </svg>
                completed <span>({completed.length})</span>
              </button>
              {showCompleted && (
                <div className="flex flex-col gap-2">
                  {completed.map((task) => (
                    <TaskItem key={task.id} task={task} onUpdate={update} onDelete={remove} />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      <Scratchpad />
    </div>
  );
}
