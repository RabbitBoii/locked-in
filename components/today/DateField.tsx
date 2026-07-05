"use client";

import { useEffect, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { fromLocalISO, toLocalISO, todayLocalISO } from "@/lib/date";

interface DateFieldProps {
  value: string | null;
  onChange: (iso: string | null) => void;
}

/** Date picker: mono trigger button + react-day-picker in a popover. */
export function DateField({ value, onChange }: DateFieldProps) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Deterministic label (no toLocaleDateString): server and client must
  // produce identical text or hydration fails.
  const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  let label = "no date";
  if (value) {
    const [, m, d] = value.split("-").map(Number);
    label = `${MONTHS[m - 1]} ${d}`;
  }

  return (
    <div ref={wrapper} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Due date"
        aria-expanded={open}
        className={`flex items-center gap-1.5 rounded-lg border border-edge px-2.5 py-1.5 font-mono text-xs transition-colors hover:border-accent/40 ${
          value ? "text-fg" : "text-muted"
        }`}
      >
        <svg className="h-3.5 w-3.5 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="3" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        {label}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 rounded-2xl border border-edge bg-surface p-3 shadow-card">
          <DayPicker
            mode="single"
            selected={value ? fromLocalISO(value) : undefined}
            defaultMonth={value ? fromLocalISO(value) : new Date()}
            onSelect={(day) => {
              onChange(day ? toLocalISO(day) : null);
              setOpen(false);
            }}
            showOutsideDays
          />
          <div className="mt-1 flex justify-between border-t border-edge pt-2">
            <button
              type="button"
              onClick={() => {
                onChange(null);
                setOpen(false);
              }}
              className="rounded-md px-2 py-1 font-mono text-xs text-muted hover:bg-surface-hover hover:text-fg"
            >
              clear
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(todayLocalISO());
                setOpen(false);
              }}
              className="rounded-md px-2 py-1 font-mono text-xs text-accent hover:bg-accent-soft"
            >
              today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
