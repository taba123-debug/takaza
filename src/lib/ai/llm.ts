// Server-only. Calls Google's Gemini REST API. The key never reaches the browser.
// Tried in order. A model Google has retired answers 404, so we move to the next one automatically.
const MODELS = [process.env.LLM_MODEL, "gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash"].filter((m): m is string => !!m);
let working: string | null = null; // remember the model that worked for this server instance
const endpoint = (m: string) => `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`;

export const llmConfigured = () => !!process.env.LLM_API_KEY;
export const llmModel = () => working ?? MODELS[0];

export type LlmResult<T> = { ok: true; data: T } | { ok: false; error: string };

/** Ask Gemini for JSON that matches `schema`. Never throws; callers fall back to rules on any failure. */
export async function llmJson<T>(prompt: string, schema: object, maxTokens = 700): Promise<LlmResult<T>> {
  const key = process.env.LLM_API_KEY;
  if (!key) return { ok: false, error: "LLM_API_KEY is not set" };

  const call = async (model: string, withThinkingOff: boolean) => {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      return await fetch(endpoint(model), {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json", responseSchema: schema, temperature: 0.5, maxOutputTokens: maxTokens,
            ...(withThinkingOff ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
          },
        }),
        signal: ctl.signal,
      });
    } finally { clearTimeout(timer); }
  };

  try {
    let res: Response | null = null;
    let lastError = "";
    for (const model of working ? [working] : MODELS) {
      let r = await call(model, true);
      if (r.status === 400) r = await call(model, false); // some models reject thinkingConfig
      if (r.ok) { res = r; working = model; break; }
      lastError = `Gemini ${r.status} (${model}): ${(await r.text()).slice(0, 160)}`;
      if (r.status !== 404) break; // only a retired or unknown model is worth trying the next one
      working = null;
    }
    if (!res) return { ok: false, error: lastError };
    const json = await res.json();
    const text: string | undefined = json.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("");
    if (!text) return { ok: false, error: "Empty response from the model" };
    return { ok: true, data: JSON.parse(text) as T };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "LLM call failed" };
  }
}
