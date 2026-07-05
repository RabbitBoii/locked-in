"use client";

import { useEffect, useRef, useState } from "react";
import type { PomodoroSettings, PomoMode } from "@/hooks/usePomodoro";

const RADIUS = 120;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function formatMs(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

interface PomodoroTimerProps {
  mode: PomoMode;
  running: boolean;
  remainingMs: number;
  totalMs: number;
  sessionsToday: number;
  settings: PomodoroSettings;
  focusTaskTitle: string | null;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSaveSettings: (s: PomodoroSettings) => void;
}

export function PomodoroTimer({
  mode,
  running,
  remainingMs,
  totalMs,
  sessionsToday,
  settings,
  focusTaskTitle,
  onStart,
  onPause,
  onReset,
  onSaveSettings,
}: PomodoroTimerProps) {
  const progress = totalMs > 0 ? remainingMs / totalMs : 0;
  const isWork = mode === "work";

  // --- settings popover ---
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [workMin, setWorkMin] = useState(settings.workMin);
  const [breakMin, setBreakMin] = useState(settings.breakMin);
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setWorkMin(settings.workMin);
    setBreakMin(settings.breakMin);
  }, [settings]);

  useEffect(() => {
    if (!settingsOpen) return;
    function onDocClick(e: MouseEvent) {
      if (!popRef.current?.contains(e.target as Node)) setSettingsOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [settingsOpen]);

  return (
    <div className="relative flex flex-col items-center rounded-2xl border border-edge bg-surface p-8 shadow-card">
      {/* settings gear */}
      <div ref={popRef} className="absolute right-4 top-4">
        <button
          type="button"
          onClick={() => setSettingsOpen((v) => !v)}
          aria-label="Timer settings"
          aria-expanded={settingsOpen}
          className="rounded-lg p-2 text-muted transition-colors hover:bg-surface-hover hover:text-fg"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </button>

        {settingsOpen && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSaveSettings({
                workMin: Math.min(180, Math.max(1, workMin || 25)),
                breakMin: Math.min(60, Math.max(1, breakMin || 5)),
              });
              setSettingsOpen(false);
            }}
            className="absolute right-0 top-full z-50 mt-2 w-52 rounded-2xl border border-edge bg-surface p-4 shadow-card"
          >
            <p className="mb-3 font-mono text-xs tracking-widest text-accent">~/settings</p>
            <label className="mb-2 flex items-center justify-between gap-2 text-sm">
              <span className="text-muted">work (min)</span>
              <input
                type="number"
                min={1}
                max={180}
                value={workMin}
                onChange={(e) => setWorkMin(Number(e.target.value))}
                className="w-16 rounded-lg border border-edge bg-transparent px-2 py-1 text-right font-mono text-xs outline-none focus:border-accent/40"
              />
            </label>
            <label className="mb-3 flex items-center justify-between gap-2 text-sm">
              <span className="text-muted">break (min)</span>
              <input
                type="number"
                min={1}
                max={60}
                value={breakMin}
                onChange={(e) => setBreakMin(Number(e.target.value))}
                className="w-16 rounded-lg border border-edge bg-transparent px-2 py-1 text-right font-mono text-xs outline-none focus:border-accent/40"
              />
            </label>
            <button
              type="submit"
              className="w-full rounded-lg bg-accent py-1.5 font-mono text-xs font-semibold text-white hover:opacity-90"
            >
              save
            </button>
          </form>
        )}
      </div>

      {/* mode pill */}
      <span
        className={`mb-4 rounded-full px-3 py-1 font-mono text-xs tracking-widest ${
          isWork
            ? "bg-accent-soft text-accent"
            : "bg-sky-500/10 text-sky-600 dark:text-sky-400"
        }`}
      >
        {isWork ? "work" : "break"}
      </span>

      {/* ring */}
      <div className="relative">
        <svg width="280" height="280" viewBox="0 0 280 280" className="-rotate-90">
          <circle
            cx="140" cy="140" r={RADIUS}
            fill="none" strokeWidth="10"
            className="stroke-edge"
          />
          <circle
            cx="140" cy="140" r={RADIUS}
            fill="none" strokeWidth="10" strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
            className={`transition-[stroke-dashoffset] duration-500 ease-linear ${
              isWork ? "stroke-accent" : "stroke-sky-400"
            }`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span data-testid="pomo-time" className="font-mono text-6xl font-semibold tabular-nums tracking-tight">
            {formatMs(remainingMs)}
          </span>
          <span className="mt-2 max-w-44 truncate font-mono text-xs text-muted">
            {focusTaskTitle ? `→ ${focusTaskTitle}` : isWork ? "focus session" : "breathe"}
          </span>
        </div>
      </div>

      {/* controls */}
      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={running ? onPause : onStart}
          className="rounded-xl bg-accent px-8 py-2.5 font-mono text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          {running ? "pause" : "start"}
        </button>
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset timer"
          className="rounded-xl border border-edge px-4 py-2.5 font-mono text-sm text-muted transition-colors hover:border-accent/40 hover:text-fg"
        >
          reset
        </button>
      </div>

      <p className="mt-6 font-mono text-xs text-muted">
        <span className="text-accent">{sessionsToday}</span> focus session{sessionsToday === 1 ? "" : "s"} completed today
      </p>
    </div>
  );
}
