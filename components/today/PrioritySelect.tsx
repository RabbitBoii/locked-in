"use client";

import type { Priority } from "@/lib/types";

const OPTIONS: Priority[] = ["low", "med", "high"];

export const PRIORITY_TEXT: Record<Priority, string> = {
  low: "text-sky-600 dark:text-sky-400",
  med: "text-amber-600 dark:text-amber-400",
  high: "text-rose-600 dark:text-rose-400",
};

export const PRIORITY_PILL: Record<Priority, string> = {
  low: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  med: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  high: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
};

interface PrioritySelectProps {
  value: Priority;
  onChange: (priority: Priority) => void;
}

/** Segmented low / med / high control. */
export function PrioritySelect({ value, onChange }: PrioritySelectProps) {
  return (
    <div className="flex rounded-lg border border-edge p-0.5">
      {OPTIONS.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
            value === option
              ? `bg-surface-hover ${PRIORITY_TEXT[option]}`
              : "text-muted hover:text-fg"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
