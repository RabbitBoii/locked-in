"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * JSON value persisted in the SQLite kv table.
 * Reads once on mount; `save` writes immediately (no debounce).
 */
export function useKvJson<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/kv/${key}`)
      .then((res) => res.json())
      .then((data: { value: string }) => {
        if (cancelled) return;
        if (data.value) {
          try {
            setValue(JSON.parse(data.value) as T);
          } catch {
            // corrupt value — keep fallback
          }
        }
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const save = useCallback(
    (next: T) => {
      setValue(next);
      void fetch(`/api/kv/${key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: JSON.stringify(next) }),
      });
    },
    [key]
  );

  return { value, save, loaded };
}
