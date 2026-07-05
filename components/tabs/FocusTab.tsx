"use client";

import { EmptyState } from "@/components/EmptyState";
import { TabHeader } from "@/components/TabHeader";

export function FocusTab() {
  return (
    <div className="flex h-full flex-col">
      <TabHeader
        path="focus"
        title="Focus"
        subtitle="Deep work, one session at a time"
      />

      <EmptyState
        icon={
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
        }
        title="Focus timer coming soon"
        hint="A Pomodoro-style session timer will live here."
      />
    </div>
  );
}
