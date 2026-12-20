import { createBrowserClient } from "@supabase/ssr";

// Browser client. Uses only the public anon key; row level security protects the data.
export function createClient() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}
