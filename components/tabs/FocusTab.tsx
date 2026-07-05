"use client";

import { useEffect, useState } from "react";
import type { Task } from "@/lib/types";
import { todayLocalISO } from "@/lib/date";
import { useTasks } from "@/hooks/useTasks";
import { usePomodoro } from "@/hooks/usePomodoro";
import { TabHeader } from "@/components/TabHeader";
import { PomodoroTimer } from "@/components/focus/PomodoroTimer";
import { FocusTaskList } from "@/components/focus/FocusTaskList";

export function FocusTab() {
  const { tasks, update } = useTasks();
  const pomo = usePomodoro();

  const [today, setToday] = useState(todayLocalISO);
  useEffect(() => setToday(todayLocalISO()), []);

  // today's actionable list: open tasks due today, overdue, or undated
  const openToday = tasks.filter(
    (t) => !t.done && (t.date === null || t.date <= today)
  );

  const focusTask = tasks.find((t) => t.id === pomo.focusTaskId) ?? null;

  function toggleDone(task: Task) {
    update(task.id, { done: true });
    if (task.id === pomo.focusTaskId) pomo.setFocusTask(null);
  }

  return (
    <div className="flex h-full flex-col">
      <TabHeader
        path="focus"
        title="Focus"
        subtitle="Deep work, one session at a time"
      />

      {!pomo.loaded ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <PomodoroTimer
            mode={pomo.mode}
            running={pomo.running}
            remainingMs={pomo.remainingMs}
            totalMs={pomo.totalMs}
            sessionsToday={pomo.sessionsToday}
            settings={pomo.settings}
            focusTaskTitle={focusTask?.title ?? null}
            onStart={pomo.start}
            onPause={pomo.pause}
            onReset={pomo.reset}
            onSaveSettings={pomo.saveSettings}
          />
          <FocusTaskList
            tasks={openToday}
            focusTaskId={pomo.focusTaskId}
            onSetFocus={pomo.setFocusTask}
            onToggleDone={toggleDone}
          />
        </div>
      )}
    </div>
  );
}
