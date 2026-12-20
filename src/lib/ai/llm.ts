// Server-only. Calls Google's Gemini REST API. The key never reaches the browser.
const MODEL = process.env.LLM_MODEL || "gemini-2.5-flash";
const endpoint = (m: string) => `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`;

export const llmConfigured = () => !!process.env.LLM_API_KEY;
export const llmModel = () => MODEL;

export type LlmResult<T> = { ok: true; data: T } | { ok: false; error: string };

/** Ask Gemini for JSON that matches `schema`. Never throws; callers fall back to rules on any failure. */
export async function llmJson<T>(prompt: string, schema: object, maxTokens = 700): Promise<LlmResult<T>> {
  const key = process.env.LLM_API_KEY;
  if (!key) return { ok: false, error: "LLM_API_KEY is not set" };

  const call = async (withThinkingOff: boolean) => {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      return await fetch(endpoint(MODEL), {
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
    let res = await call(true);
    if (res.status === 400) res = await call(false); // some models reject thinkingConfig
    if (!res.ok) {
      const body = await res.text();
      return { ok: false, error: `Gemini ${res.status}: ${body.slice(0, 200)}` };
    }
    const json = await res.json();
    const text: string | undefined = json.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("");
    if (!text) return { ok: false, error: "Empty response from the model" };
    return { ok: true, data: JSON.parse(text) as T };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "LLM call failed" };
  }
}
