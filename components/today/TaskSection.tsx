"use client";

import { useDroppable } from "@dnd-kit/core";
import type { Task } from "@/lib/types";
import { DraggableTask } from "./DraggableTask";

interface TaskSectionProps {
  id: string;
  title: React.ReactNode;
  tasks: Task[];
  overdue?: boolean;
  droppable?: boolean;
  emptyHint?: string;
  className?: string;
  onUpdate: (id: string, patch: Partial<Task>) => void;
  onDelete: (id: string) => void;
}

/** A drop-target section holding a list of draggable tasks. */
export function TaskSection({
  id,
  title,
  tasks,
  overdue = false,
  droppable = true,
  emptyHint,
  className = "",
  onUpdate,
  onDelete,
}: TaskSectionProps) {
  const { setNodeRef, isOver } = useDroppable({ id, disabled: !droppable });

  return (
    <section
      ref={setNodeRef}
      className={`rounded-2xl transition-shadow ${
        isOver && droppable ? "ring-2 ring-accent/50" : ""
      } ${className}`}
    >
      <h2 className="mb-3 flex items-center gap-2 font-mono text-xs tracking-widest text-muted">
        {title}
      </h2>
      {tasks.length === 0 ? (
        emptyHint ? (
          <p className="rounded-xl border border-dashed border-edge px-4 py-6 text-center text-sm text-muted">
            {emptyHint}
          </p>
        ) : null
      ) : (
        <div className="flex flex-col gap-2">
          {tasks.map((task) => (
            <DraggableTask
              key={task.id}
              task={task}
              overdue={overdue}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
}
