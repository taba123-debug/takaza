import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Server client for server components, server actions and route handlers. Reads the user's session cookie.
export async function createClient() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* called from a server component: the proxy refreshes the session instead */ }
      },
    },
  });
}
