import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED = ["/desk", "/register", "/agent", "/plans", "/settings", "/onboarding"];
const AUTH_PAGES = ["/login", "/signup"];
const hit = (path: string, list: string[]) => list.some((p) => path === p || path.startsWith(`${p}/`));

// Runs before every page. Refreshes the Supabase session cookie and gates routes by login state.
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.next(); // not configured yet: let the page render

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser(); // verified with the Supabase server, not just read from the cookie
  const path = request.nextUrl.pathname;

  if (!user && hit(path, PROTECTED)) {
    const to = request.nextUrl.clone();
    to.pathname = "/login";
    to.search = `?next=${encodeURIComponent(path)}`;
    return NextResponse.redirect(to);
  }
  if (user && hit(path, AUTH_PAGES)) {
    const to = request.nextUrl.clone();
    to.pathname = "/desk";
    to.search = "";
    return NextResponse.redirect(to);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
