"use client";

import { useScratchpad } from "@/hooks/useScratchpad";

/** Persistent free-text daily notes, stored under the `todayNotes` kv key. */
export function Scratchpad() {
  const { value, onChange, loaded, saveState } = useScratchpad("todayNotes");

  return (
    <section className="mt-10">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="font-mono text-xs tracking-widest text-accent">
          ~/scratchpad
        </h2>
        <span className="font-mono text-[11px] text-muted">
          {saveState === "saving" ? "saving…" : saveState === "saved" ? "saved" : ""}
        </span>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={!loaded}
        placeholder="brain dump, reminders, whatever — it autosaves"
        rows={4}
        className="w-full resize-y rounded-2xl border border-edge bg-surface p-4 font-mono text-sm shadow-card outline-none transition-colors placeholder:text-muted focus:border-accent/40"
      />
    </section>
  );
}
