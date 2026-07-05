"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { todayLocalISO } from "@/lib/date";
import { useKvJson } from "./useKvJson";

export interface PomodoroSettings {
  workMin: number;
  breakMin: number;
}

export type PomoMode = "work" | "break";

/** Everything needed to resume a session after refresh — persisted to kv. */
export interface PomoSnapshot {
  mode: PomoMode;
  running: boolean;
  /** wall-clock ms when the phase ends (while running) */
  endsAt: number | null;
  /** ms left (while paused / idle) */
  remainingMs: number;
  focusTaskId: string | null;
}

const DEFAULT_SETTINGS: PomodoroSettings = { workMin: 25, breakMin: 5 };

function durationMs(mode: PomoMode, s: PomodoroSettings): number {
  return (mode === "work" ? s.workMin : s.breakMin) * 60_000;
}

/** Soft two-note chime via WebAudio — no asset needed. */
function chime() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const note = (freq: number, at: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + at);
      gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + at + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + 0.9);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + at);
      osc.stop(ctx.currentTime + at + 1);
    };
    note(880, 0); // A5
    note(1174.66, 0.18); // D6
    setTimeout(() => void ctx.close(), 1500);
  } catch {
    // audio blocked (e.g. no user gesture yet) — not worth breaking the timer
  }
}

export function usePomodoro() {
  const { value: settings, save: saveSettingsKv, loaded: settingsLoaded } =
    useKvJson<PomodoroSettings>("pomodoroSettings", DEFAULT_SETTINGS);
  const { value: snapshot, save: saveSnapshot, loaded: snapshotLoaded } =
    useKvJson<PomoSnapshot>("pomodoroSession", {
      mode: "work",
      running: false,
      endsAt: null,
      remainingMs: DEFAULT_SETTINGS.workMin * 60_000,
      focusTaskId: null,
    });

  const [now, setNow] = useState(() => Date.now());
  const [sessionsToday, setSessionsToday] = useState(0);
  const restored = useRef(false);
  // Guards against the restore effect and the live-completion effect both
  // resolving the same expired phase (double-logging the session).
  const resolvingExpiry = useRef(false);

  useEffect(() => {
    resolvingExpiry.current = false; // snapshot advanced — allow the next resolution
  }, [snapshot]);

  // --- sessions-completed-today counter ---
  useEffect(() => {
    fetch(`/api/focus-sessions?date=${todayLocalISO()}`)
      .then((res) => res.json())
      .then((data: { count: number }) => setSessionsToday(data.count))
      .catch(() => {});
  }, []);

  const logWorkSession = useCallback((durationSec: number) => {
    fetch("/api/focus-sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: todayLocalISO(), duration: durationSec }),
    })
      .then((res) => res.json())
      .then((data: { count: number }) => setSessionsToday(data.count))
      .catch(() => {});
  }, []);

  // --- phase completion (work → auto-start break; break → work, paused) ---
  const completePhase = useCallback(
    (snap: PomoSnapshot, opts: { silent?: boolean } = {}): PomoSnapshot => {
      if (!opts.silent) chime();
      if (snap.mode === "work") {
        logWorkSession(settings.workMin * 60);
        const breakMs = durationMs("break", settings);
        return {
          ...snap,
          mode: "break",
          running: !opts.silent, // auto-start break only for live completions
          endsAt: opts.silent ? null : Date.now() + breakMs,
          remainingMs: breakMs,
        };
      }
      // break over → back to work, waiting on you (prevents runaway cycles)
      return {
        ...snap,
        mode: "work",
        running: false,
        endsAt: null,
        remainingMs: durationMs("work", settings),
      };
    },
    [settings, logWorkSession]
  );

  // --- restore a persisted session once both kv reads land ---
  useEffect(() => {
    if (restored.current || !settingsLoaded || !snapshotLoaded) return;
    restored.current = true;
    if (snapshot.running && snapshot.endsAt !== null && snapshot.endsAt <= Date.now()) {
      // phase expired while the page was closed — resolve it quietly
      resolvingExpiry.current = true;
      saveSnapshot(completePhase(snapshot, { silent: true }));
    }
  }, [settingsLoaded, snapshotLoaded, snapshot, completePhase, saveSnapshot]);

  // --- tick: cheap interval, but time always derives from wall clock ---
  useEffect(() => {
    if (!snapshot.running) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    const onVisible = () => setNow(Date.now()); // instant catch-up after backgrounding
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [snapshot.running]);

  const remainingMs =
    snapshot.running && snapshot.endsAt !== null
      ? Math.max(0, snapshot.endsAt - now)
      : snapshot.remainingMs;

  // fire completion when a running phase hits zero
  useEffect(() => {
    if (!restored.current || resolvingExpiry.current) return;
    if (snapshot.running && remainingMs <= 0) {
      resolvingExpiry.current = true;
      saveSnapshot(completePhase(snapshot));
    }
  }, [remainingMs, snapshot, completePhase, saveSnapshot]);

  // --- controls ---
  const start = useCallback(() => {
    setNow(Date.now());
    saveSnapshot({
      ...snapshot,
      running: true,
      endsAt: Date.now() + snapshot.remainingMs,
    });
  }, [snapshot, saveSnapshot]);

  const pause = useCallback(() => {
    saveSnapshot({
      ...snapshot,
      running: false,
      endsAt: null,
      remainingMs:
        snapshot.endsAt !== null ? Math.max(0, snapshot.endsAt - Date.now()) : snapshot.remainingMs,
    });
  }, [snapshot, saveSnapshot]);

  const reset = useCallback(() => {
    saveSnapshot({
      ...snapshot,
      running: false,
      endsAt: null,
      remainingMs: durationMs(snapshot.mode, settings),
    });
  }, [snapshot, settings, saveSnapshot]);

  const setFocusTask = useCallback(
    (taskId: string | null) => saveSnapshot({ ...snapshot, focusTaskId: taskId }),
    [snapshot, saveSnapshot]
  );

  const saveSettings = useCallback(
    (next: PomodoroSettings) => {
      saveSettingsKv(next);
      if (!snapshot.running) {
        saveSnapshot({
          ...snapshot,
          endsAt: null,
          remainingMs: durationMs(snapshot.mode, next),
        });
      }
    },
    [snapshot, saveSettingsKv, saveSnapshot]
  );

  return {
    loaded: settingsLoaded && snapshotLoaded,
    settings,
    mode: snapshot.mode,
    running: snapshot.running,
    remainingMs,
    totalMs: durationMs(snapshot.mode, settings),
    focusTaskId: snapshot.focusTaskId,
    sessionsToday,
    start,
    pause,
    reset,
    setFocusTask,
    saveSettings,
  };
}
