"use client";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLedger } from "@/store/ledger";

// Mirrors the real Supabase session into the store and loads that user's shop data.
export function StoreHydrator() {
  useEffect(() => {
    const supabase = createClient();
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      // Do not call Supabase inside this callback directly: defer to avoid an auth lock deadlock.
      setTimeout(() => {
        const s = useLedger.getState();
        if (!u) return s.clear();
        if (s.loadedFor !== u.id) void s.load(u.id, u.email ?? "");
      }, 0);
    });
    return () => sub.subscription.unsubscribe();
  }, []);
  return null;
}
