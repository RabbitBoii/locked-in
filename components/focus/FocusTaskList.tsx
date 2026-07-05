"use client";

import type { Task } from "@/lib/types";
import { PRIORITY_PILL } from "@/components/today/PrioritySelect";

interface FocusTaskListProps {
  tasks: Task[];
  focusTaskId: string | null;
  onSetFocus: (taskId: string | null) => void;
  onToggleDone: (task: Task) => void;
}

/** Today's open tasks beside the timer — pick one to lock in on. */
export function FocusTaskList({ tasks, focusTaskId, onSetFocus, onToggleDone }: FocusTaskListProps) {
  return (
    <div className="flex flex-col">
      <h2 className="mb-3 font-mono text-xs tracking-widest text-muted">
        up today ({tasks.length})
      </h2>

      {tasks.length === 0 ? (
        <p className="rounded-xl border border-dashed border-edge px-4 py-6 text-center text-sm text-muted">
          nothing open for today — add tasks in the Today tab
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {tasks.map((task) => {
            const isFocus = task.id === focusTaskId;
            return (
              <div
                key={task.id}
                className={`flex items-center gap-3 rounded-xl border bg-surface px-3 py-2.5 transition-colors ${
                  isFocus ? "border-accent/60 bg-accent-soft/50" : "border-edge"
                }`}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={task.done}
                  aria-label={`Mark "${task.title}" done`}
                  onClick={() => onToggleDone(task)}
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-edge transition-colors hover:border-accent"
                />
                <span className="flex-1 truncate text-sm">{task.title}</span>
                <span className={`rounded-md px-2 py-0.5 font-mono text-[11px] ${PRIORITY_PILL[task.priority]}`}>
                  {task.priority}
                </span>
                <button
                  type="button"
                  onClick={() => onSetFocus(isFocus ? null : task.id)}
                  className={`rounded-lg px-2.5 py-1 font-mono text-xs transition-colors ${
                    isFocus
                      ? "bg-accent text-white"
                      : "border border-edge text-muted hover:border-accent/40 hover:text-fg"
                  }`}
                >
                  {isFocus ? "focusing" : "focus"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
