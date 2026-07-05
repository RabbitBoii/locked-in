"use client";

import type { Tab } from "@/lib/types";
import { ThemeToggle } from "./ThemeToggle";

const NAV_ITEMS: { tab: Tab; label: string; icon: React.ReactNode }[] = [
  {
    tab: "today",
    label: "today",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="3" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </svg>
    ),
  },
  {
    tab: "focus",
    label: "focus",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
  {
    tab: "notes",
    label: "notes",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10z" />
        <path d="M13 3v7h7" />
      </svg>
    ),
  },
];

interface SidebarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-edge bg-surface px-3 py-6">
      <div className="mb-10 px-2">
        <span className="font-mono text-sm font-semibold tracking-tight">
          <span className="text-accent">~/</span>locked-in
          <span className="cursor-blink text-accent">_</span>
        </span>
      </div>

      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map(({ tab, label, icon }) => {
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onTabChange(tab)}
              className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 font-mono text-sm transition-colors ${active
                  ? "bg-accent-soft text-accent"
                  : "text-muted hover:bg-surface-hover hover:text-fg"
                }`}
            >
              <span
                className={`absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-accent transition-opacity ${active ? "opacity-100" : "opacity-0"
                  }`}
              />
              {icon}
              {label}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto flex items-center justify-between px-2">
        <span className="font-mono text-xs text-muted">Theme</span>
        <ThemeToggle />
      </div>
    </aside>
  );
}
