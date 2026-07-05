"use client";

import { useEffect, useRef, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Note } from "@/lib/types";

export const NOTE_COLORS: Record<string, { card: string; dot: string }> = {
  default: { card: "border-edge bg-surface", dot: "bg-surface-hover ring-1 ring-edge" },
  violet: { card: "border-violet-500/30 bg-violet-500/10", dot: "bg-violet-400" },
  sky: { card: "border-sky-500/30 bg-sky-500/10", dot: "bg-sky-400" },
  emerald: { card: "border-emerald-500/30 bg-emerald-500/10", dot: "bg-emerald-400" },
  amber: { card: "border-amber-500/30 bg-amber-500/10", dot: "bg-amber-400" },
  rose: { card: "border-rose-500/30 bg-rose-500/10", dot: "bg-rose-400" },
};

interface NoteCardProps {
  note: Note;
  onUpdate: (id: string, patch: Partial<Note>) => void;
  onDelete: (id: string) => void;
}

export function NoteCard({ note, onUpdate, onDelete }: NoteCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: note.id });

  // Local draft state so typing is instant; autosave debounced per field.
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  function queueSave(patch: Partial<Note>) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onUpdate(note.id, patch), 500);
  }

  const colors = NOTE_COLORS[note.color] ?? NOTE_COLORS.default;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 40 : undefined,
      }}
      className={`group relative flex flex-col rounded-2xl border p-4 shadow-card transition-colors ${colors.card} ${
        isDragging ? "cursor-grabbing opacity-90 ring-2 ring-accent/40" : "cursor-grab"
      }`}
    >
      <div className="mb-2 flex items-center gap-2">
        <input
          type="text"
          value={title}
          placeholder="untitled"
          aria-label="Note title"
          onChange={(e) => {
            setTitle(e.target.value);
            queueSave({ title: e.target.value, content });
          }}
          className="min-w-0 flex-1 cursor-text bg-transparent text-sm font-semibold outline-none placeholder:text-muted"
        />
        <button
          type="button"
          onClick={() => onDelete(note.id)}
          aria-label="Delete note"
          className="rounded-md p-1 text-muted opacity-0 transition-opacity hover:bg-rose-500/10 hover:text-rose-500 group-hover:opacity-100"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
          </svg>
        </button>
      </div>

      <textarea
        value={content}
        placeholder="write something…"
        aria-label="Note content"
        rows={5}
        onChange={(e) => {
          setContent(e.target.value);
          queueSave({ title, content: e.target.value });
        }}
        className="flex-1 cursor-text resize-none bg-transparent text-sm leading-relaxed outline-none placeholder:text-muted"
      />

      <div className="mt-3 flex items-center gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
        {Object.entries(NOTE_COLORS).map(([name, c]) => (
          <button
            key={name}
            type="button"
            onClick={() => onUpdate(note.id, { color: name })}
            aria-label={`Color ${name}`}
            className={`h-4 w-4 rounded-full transition-transform hover:scale-125 ${c.dot} ${
              note.color === name ? "ring-2 ring-accent ring-offset-1 ring-offset-surface" : ""
            }`}
          />
        ))}
      </div>
    </div>
  );
}
