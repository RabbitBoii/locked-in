"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Generic storage hook backed by the SQLite API routes.
 * Handles fetch-on-mount plus optimistic add / update / remove,
 * rolling back to server state if a request fails.
 */
export function useCollection<T extends { id: string }>(endpoint: string) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error(`GET ${endpoint} failed (${res.status})`);
      setItems((await res.json()) as T[]);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = useCallback(
    async (data: Partial<T>) => {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        await refresh();
        return null;
      }
      const created = (await res.json()) as T;
      setItems((prev) => [created, ...prev]);
      return created;
    },
    [endpoint, refresh]
  );

  const update = useCallback(
    async (id: string, patch: Partial<T>) => {
      // Optimistic: apply locally, roll back via refresh on failure.
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
      );
      const res = await fetch(`${endpoint}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) await refresh();
    },
    [endpoint, refresh]
  );

  const remove = useCallback(
    async (id: string) => {
      setItems((prev) => prev.filter((item) => item.id !== id));
      const res = await fetch(`${endpoint}/${id}`, { method: "DELETE" });
      if (!res.ok) await refresh();
    },
    [endpoint, refresh]
  );

  return { items, loading, error, add, update, remove, refresh };
}
