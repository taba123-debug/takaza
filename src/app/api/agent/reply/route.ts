import { z } from "zod";
import { readReply } from "@/lib/ai/read-reply";
import { createClient } from "@/lib/supabase/server";

const body = z.object({ text: z.string().min(1).max(500), customer: z.string().min(1).max(80), owed: z.number().min(0).max(100_000_000) });

// Reads a pasted customer reply. Does NOT write anything: the app shows the reading and the owner confirms.
export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Sign in first." }, { status: 401 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  return Response.json({ reading: await readReply(parsed.data) });
}
