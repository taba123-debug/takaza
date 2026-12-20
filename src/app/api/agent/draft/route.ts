import { z } from "zod";
import { polishDrafts } from "@/lib/ai/polish";
import { llmConfigured } from "@/lib/ai/llm";
import { createClient } from "@/lib/supabase/server";

const item = z.object({
  actionId: z.string().uuid(),
  name: z.string().min(1).max(80),
  business: z.string().max(80),
  businessType: z.enum(["shop", "tutor", "academy", "other"]),
  amount: z.number().positive().max(100_000_000),
  daysLate: z.number().int().min(0).max(3650),
  remindersSent: z.number().int().min(0).max(100),
  lastReminderDaysAgo: z.number().int().min(0).max(3650).nullable(),
  promiseMissed: z.boolean(),
  partlyDisputed: z.boolean(),
  chosenTone: z.enum(["polite", "firm", "final"]),
});
const body = z.object({ items: z.array(item).min(1).max(8) });

// Signed-in users only, so the model key cannot be used as a free public proxy.
export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Sign in first." }, { status: 401 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  if (!llmConfigured()) return Response.json({ configured: false, results: {} });

  const results: Record<string, Record<string, string> | null> = {};
  const errors: string[] = [];
  await Promise.all(parsed.data.items.map(async ({ actionId, ...input }) => {
    const r = await polishDrafts(input);
    results[actionId] = r.ok ? r.data : null;
    if (!r.ok) errors.push(r.error);
  }));
  return Response.json({ configured: true, results, errors: errors.slice(0, 3) });
}
