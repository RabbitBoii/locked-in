"use client";

import { useNotes } from "@/hooks/useNotes";
import { EmptyState } from "@/components/EmptyState";
import { TabHeader } from "@/components/TabHeader";

export function NotesTab() {
  const { notes, loading } = useNotes();

  return (
    <div className="flex h-full flex-col">
      <TabHeader
        path="notes"
        title="Notes"
        subtitle="Quick thoughts, kept close"
      />

      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : notes.length === 0 ? (
        <EmptyState
          icon={
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10z" />
              <path d="M13 3v7h7" />
            </svg>
          }
          title="No notes yet"
          hint="Colorful, reorderable note cards land here next."
        />
      ) : (
        // Notes grid UI comes in the next iteration.
        <p className="text-sm text-muted">{notes.length} note(s) stored.</p>
      )}
    </div>
  );
}
