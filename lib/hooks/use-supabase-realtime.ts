"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

type Event = "INSERT" | "UPDATE" | "DELETE" | "*";

type Handler<T> = (payload: {
  eventType: Event;
  new: T;
  old: T;
}) => void;

/**
 * Subscribe to realtime changes for a Supabase table.
 *
 * - When Supabase isn't configured (demo mode), this is a no-op.
 * - When configured, opens a channel and forwards INSERT/UPDATE/DELETE events.
 * - Cleans up the subscription on unmount.
 *
 * Each <Manager> component subscribes to its own tables. When another tab
 * (or another user) edits a row, the corresponding state slice is patched
 * locally — no full refetch needed.
 */
export function useSupabaseRealtime<T extends { id: string }>(
  table: string,
  onChange: Handler<T>,
  enabled = true
) {
  useEffect(() => {
    if (!enabled) return;

    // Lazy: if env vars aren't set, skip silently.
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return;

    let cleanedUp = false;
    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null = null;

    try {
      const supabase = createClient();
      channel = supabase
        .channel(`onemission-${table}`)
        .on(
          // @ts-expect-error — Supabase typings for `.on` are too narrow for the dynamic event payload here
          "postgres_changes",
          { event: "*", schema: "public", table },
          (payload: {
            eventType: Event;
            new: T;
            old: T;
          }) => {
            if (cleanedUp) return;
            onChange(payload);
          }
        )
        .subscribe();
    } catch {
      // network or client init issues — silent fail in demo
    }

    return () => {
      cleanedUp = true;
      if (channel) {
        try {
          const supabase = createClient();
          supabase.removeChannel(channel);
        } catch {
          /* ignore */
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, enabled]);
}
