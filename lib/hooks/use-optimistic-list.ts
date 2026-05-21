"use client";

import { useState, useCallback } from "react";

/**
 * Manage a list of records with optimistic updates.
 *
 *   const { items, patch, replace, add, remove } = useOptimisticList(initial);
 *
 *   patch(id, fields)  → merge fields into a single row, no network call
 *   replace(id, full)  → swap an entire row (used by realtime updates)
 *   add(record)        → append
 *   remove(id)         → drop by id
 */
export function useOptimisticList<T extends { id: string }>(
  initial: T[]
): {
  items: T[];
  setAll: (next: T[]) => void;
  patch: (id: string, fields: Partial<T>) => void;
  replace: (id: string, next: T) => void;
  add: (record: T) => void;
  remove: (id: string) => void;
} {
  const [items, setItems] = useState<T[]>(initial);

  const patch = useCallback((id: string, fields: Partial<T>) => {
    setItems((prev) => prev.map((r) => (r.id === id ? { ...r, ...fields } : r)));
  }, []);

  const replace = useCallback((id: string, next: T) => {
    setItems((prev) => {
      const i = prev.findIndex((r) => r.id === id);
      if (i < 0) return [...prev, next];
      const out = prev.slice();
      out[i] = next;
      return out;
    });
  }, []);

  const add = useCallback((record: T) => {
    setItems((prev) => (prev.some((r) => r.id === record.id) ? prev : [record, ...prev]));
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return { items, setAll: setItems, patch, replace, add, remove };
}
