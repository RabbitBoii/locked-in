"use client";

import { useMemo } from "react";
import {
  DndContext,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy } from "@dnd-kit/sortable";
import { SmartPointerSensor } from "@/lib/dndSensors";
import { useNotes } from "@/hooks/useNotes";
import { TabHeader } from "@/components/TabHeader";
import { NoteCard } from "@/components/notes/NoteCard";

export function NotesTab() {
  const { notes, loading, add, update, remove } = useNotes();

  const ordered = useMemo(
    () => [...notes].sort((a, b) => a.order - b.order || a.createdAt - b.createdAt),
    [notes]
  );

  const sensors = useSensors(
    useSensor(SmartPointerSensor, { activationConstraint: { distance: 6 } })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = ordered.findIndex((n) => n.id === active.id);
    const newIndex = ordered.findIndex((n) => n.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    // Re-number the whole list; only persist notes whose order changed.
    arrayMove(ordered, oldIndex, newIndex).forEach((note, index) => {
      if (note.order !== index) update(note.id, { order: index });
    });
  }

  return (
    <div className="flex h-full flex-col">
      <TabHeader path="notes" title="Notes" subtitle="Quick thoughts, kept close" />

      <button
        type="button"
        onClick={() => add({ title: "", content: "" })}
        className="mb-8 flex w-fit items-center gap-2 rounded-xl bg-accent px-4 py-2 font-mono text-xs font-semibold text-white transition-opacity hover:opacity-90"
      >
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
        new note
      </button>

      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : ordered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-edge px-4 py-10 text-center text-sm text-muted">
          no notes yet — hit “new note” and brain-dump away
        </p>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={ordered.map((n) => n.id)} strategy={rectSortingStrategy}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ordered.map((note) => (
                <NoteCard key={note.id} note={note} onUpdate={update} onDelete={remove} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
