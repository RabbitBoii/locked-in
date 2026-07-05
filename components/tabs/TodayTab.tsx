"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SmartPointerSensor } from "@/lib/dndSensors";
import type { Task } from "@/lib/types";
import { addDaysISO, todayLocalISO } from "@/lib/date";
import { useTasks } from "@/hooks/useTasks";
import { TabHeader } from "@/components/TabHeader";
import { TaskComposer } from "@/components/today/TaskComposer";
import { TaskSection } from "@/components/today/TaskSection";
import { CompletedSection } from "@/components/today/CompletedSection";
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

  const { pending, todayTasks, soon, completed } = useMemo(() => {
    const open = tasks.filter((t) => !t.done);
    return {
      pending: sortTasks(open.filter((t) => t.date !== null && t.date < today)),
      todayTasks: sortTasks(open.filter((t) => t.date === null || t.date === today)),
      soon: sortTasks(open.filter((t) => t.date !== null && t.date > today)),
      completed: sortTasks(tasks.filter((t) => t.done)),
    };
  }, [tasks, today]);

  // Drag threshold keeps plain clicks working; SmartPointerSensor ignores
  // form elements so inline editing (spaces, text selection) is unaffected.
  const sensors = useSensors(
    useSensor(SmartPointerSensor, { activationConstraint: { distance: 6 } })
  );

  function handleDragEnd(event: DragEndEvent) {
    const taskId = String(event.active.id);
    const target = event.over?.id;
    const task = tasks.find((t) => t.id === taskId);
    if (!task || !target) return;

    if (target === "today" && (task.done || (task.date !== null && task.date !== today))) {
      update(taskId, { date: today, done: false });
    } else if (target === "soon" && (task.done || task.date === null || task.date <= today)) {
      // "soon" = future; default to tomorrow, keep an existing future date
      update(taskId, { date: addDaysISO(today, 1), done: false });
    } else if (target === "completed" && !task.done) {
      update(taskId, { done: true });
    }
  }

  return (
    <div className="flex h-full flex-col">
      <TabHeader path="today" title="Today" subtitle={heading || " "} />

      <TaskComposer onAdd={add} />

      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="flex flex-col gap-8">
            {pending.length > 0 && (
              <TaskSection
                id="pending"
                droppable={false}
                overdue
                className="border border-amber-500/30 bg-amber-500/[0.04] p-4"
                title={
                  <span className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    pending · carried over
                    <span className="text-muted">({pending.length})</span>
                  </span>
                }
                tasks={pending}
                onUpdate={update}
                onDelete={remove}
              />
            )}

            <TaskSection
              id="today"
              title={<>today ({todayTasks.length})</>}
              tasks={todayTasks}
              emptyHint="nothing on the list — add something above, or drag a task here"
              onUpdate={update}
              onDelete={remove}
            />

            <TaskSection
              id="soon"
              title={<>soon ({soon.length})</>}
              tasks={soon}
              emptyHint="nothing scheduled ahead — drag a task here to push it to tomorrow"
              onUpdate={update}
              onDelete={remove}
            />

            <CompletedSection
              tasks={completed}
              expanded={showCompleted}
              onToggle={() => setShowCompleted((v) => !v)}
              onUpdate={update}
              onDelete={remove}
            />
          </div>
        </DndContext>
      )}

      <Scratchpad />
    </div>
  );
}
