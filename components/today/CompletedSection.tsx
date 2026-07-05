"use client";

import { useDroppable } from "@dnd-kit/core";
import type { Task } from "@/lib/types";
import { DraggableTask } from "./DraggableTask";

interface CompletedSectionProps {
  tasks: Task[];
  expanded: boolean;
  onToggle: () => void;
  onUpdate: (id: string, patch: Partial<Task>) => void;
  onDelete: (id: string) => void;
}

/** Collapsible done-list; the whole section (header included) accepts drops. */
export function CompletedSection({
  tasks,
  expanded,
  onToggle,
  onUpdate,
  onDelete,
}: CompletedSectionProps) {
  const { setNodeRef, isOver } = useDroppable({ id: "completed" });

  return (
    <section
      ref={setNodeRef}
      className={`rounded-2xl transition-shadow ${isOver ? "ring-2 ring-accent/50" : ""}`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-2 rounded-xl py-1 font-mono text-xs tracking-widest text-muted transition-colors hover:text-fg"
      >
        <svg
          className={`h-3 w-3 transition-transform ${expanded ? "rotate-90" : ""}`}
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        >
          <path d="M9 18l6-6-6-6" />
        </svg>
        completed ({tasks.length})
        {isOver && <span className="ml-2 text-accent">drop to finish ✓</span>}
      </button>

      {expanded && tasks.length > 0 && (
        <div className="mt-3 flex flex-col gap-2">
          {tasks.map((task) => (
            <DraggableTask key={task.id} task={task} onUpdate={onUpdate} onDelete={onDelete} />
          ))}
        </div>
      )}
      {expanded && tasks.length === 0 && (
        <p className="mt-3 rounded-xl border border-dashed border-edge px-4 py-6 text-center text-sm text-muted">
          nothing finished yet — it&apos;ll feel good, promise
        </p>
      )}
    </section>
  );
}
