"use client";

import { useCollection } from "./useCollection";
import type { Task } from "@/lib/types";

export function useTasks() {
  const { items, ...rest } = useCollection<Task>("/api/tasks");
  return { tasks: items, ...rest };
}
