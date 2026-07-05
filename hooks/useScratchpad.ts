"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type SaveState = "idle" | "saving" | "saved";

/** Free-text value persisted to the SQLite kv table, autosaved with a debounce. */
export function useScratchpad(key: string, debounceMs = 600) {
  const [value, setValue] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/kv/${key}`)
      .then((res) => res.json())
      .then((data: { value: string }) => {
        if (!cancelled) {
          setValue(data.value);
          setLoaded(true);
        }
      })
      .catch(() => setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, [key]);

  const onChange = useCallback(
    (next: string) => {
      setValue(next);
      setSaveState("saving");
      clearTimeout(timer.current);
      timer.current = setTimeout(async () => {
        try {
          await fetch(`/api/kv/${key}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ value: next }),
          });
          setSaveState("saved");
        } catch {
          setSaveState("idle");
        }
      }, debounceMs);
    },
    [key, debounceMs]
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  return { value, onChange, loaded, saveState };
}
