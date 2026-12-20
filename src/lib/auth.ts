import { createClient } from "@/lib/supabase/client";
import { useLedger } from "@/store/ledger";

export const isDemoEmail = (email?: string | null) => !!email && email.endsWith("@takaza-demo.app");

// A real throwaway account so the demo goes through the same login and security as everyone else.
export async function startDemo(): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = createClient();
  const id = crypto.randomUUID().slice(0, 12);
  const { error } = await supabase.auth.signUp({ email: `demo-${id}@takaza-demo.app`, password: crypto.randomUUID(), options: { data: { shop_name: "Demo Store" } } });
  if (error) return { ok: false, error: error.message };
  // Wait for the new workspace to load, then fill it with the sample shop.
  for (let i = 0; i < 50 && !useLedger.getState().workspaceId; i++) await new Promise((r) => setTimeout(r, 100));
  await useLedger.getState().resetDemo();
  return { ok: true };
}

// Only allow in-app paths, so a crafted ?next= cannot send people to another site.
export function safeNext(next: string | null, fallback: string) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

// Ends the session, wipes the in-memory shop data, and does a full page load so nothing stale survives.
export async function logout() {
  await createClient().auth.signOut();
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- intentional full reload on logout
  window.location.href = "/"; // drops all in-memory data
  useLedger.getState().clear();
}
