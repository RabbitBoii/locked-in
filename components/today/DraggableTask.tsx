"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import type { Task } from "@/lib/types";
import { TaskItem } from "./TaskItem";

interface DraggableTaskProps {
  task: Task;
  overdue?: boolean;
  onUpdate: (id: string, patch: Partial<Task>) => void;
  onDelete: (id: string) => void;
}

/** Wraps TaskItem so it can be dragged between sections. */
export function DraggableTask({ task, overdue, onUpdate, onDelete }: DraggableTaskProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: task.id });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{
        transform: CSS.Translate.toString(transform),
        zIndex: isDragging ? 40 : undefined,
        opacity: isDragging ? 0.85 : undefined,
      }}
      className={isDragging ? "relative cursor-grabbing" : "cursor-grab"}
    >
      <TaskItem task={task} overdue={overdue} onUpdate={onUpdate} onDelete={onDelete} />
    </div>
  );
}
