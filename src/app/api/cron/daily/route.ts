import { buildDrafts } from "@/lib/agent";
import { polishInputFor } from "@/lib/ai/inputs";
import { polishDrafts } from "@/lib/ai/polish";
import { llmConfigured } from "@/lib/ai/llm";
import { actionRow, toAction, toActivity, toEntry, toPayment, toPerson, toPromise } from "@/lib/mappers";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 60;
const MAX_AI_PER_RUN = 25; // stays inside free-tier request limits

// Runs once a day (see vercel.json). Drafts reminders for every shop. Never sends anything.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return Response.json({ error: "CRON_SECRET is not set" }, { status: 500 });
  if (req.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const db = createAdminClient();
  // Real shops only. Demo and test workspaces (is_demo, set by the database from the signup email) never get daily drafts.
  const { data: workspaces, error } = await db.from("workspaces").select("id,name,business_type").eq("is_demo", false).limit(500);
  if (error) return Response.json({ error: error.message.includes("is_demo") ? "Run supabase/migrations/003_demo_flag.sql first." : error.message }, { status: 500 });

  let drafted = 0, aiUsed = 0;
  for (const ws of workspaces ?? []) {
    const [pe, en, pa, ac, av, pr] = await Promise.all([
      db.from("people").select("*").eq("workspace_id", ws.id),
      db.from("entries").select("*").eq("workspace_id", ws.id),
      db.from("payments").select("*").eq("workspace_id", ws.id),
      db.from("agent_actions").select("*").eq("workspace_id", ws.id).eq("status", "pending"),
      db.from("activity").select("*").eq("workspace_id", ws.id),
      db.from("promises").select("*").eq("workspace_id", ws.id),
    ]);
    if ([pe, en, pa, ac, av, pr].some((r) => r.error)) continue;
    const people = (pe.data ?? []).map(toPerson), entries = (en.data ?? []).map(toEntry), payments = (pa.data ?? []).map(toPayment);
    const activity = (av.data ?? []).map(toActivity), promises = (pr.data ?? []).map(toPromise);
    const created = buildDrafts({ people, entries, payments, actions: (ac.data ?? []).map(toAction), activity, promises, newId: () => crypto.randomUUID() });

    for (const a of created) {
      const person = people.find((p) => p.id === a.personId)!;
      if (llmConfigured() && aiUsed < MAX_AI_PER_RUN) {
        aiUsed++;
        const r = await polishDrafts(polishInputFor(a, { person, business: ws.name, businessType: ws.business_type, entries, payments, activity, promises }));
        if (r.ok) { a.draft = r.data; a.source = "ai"; a.reasoning = [...a.reasoning, { step: "Wrote the message", detail: "Drafted in natural Roman Urdu by AI. Amount and tone checked." }]; }
      }
      const { error: insErr } = await db.from("agent_actions").insert(actionRow(ws.id, a));
      if (insErr && insErr.code !== "23505") continue; // 23505: a pending draft already exists, which is fine
      if (!insErr) {
        drafted++;
        await db.from("activity").insert({ workspace_id: ws.id, person_id: a.personId, kind: "draft", text: `Drafted a ${a.tone} reminder for ${person.name}`, chain: ["Drafted"] });
      }
    }
  }
  return Response.json({ ok: true, workspaces: workspaces?.length ?? 0, drafted, aiUsed });
}
