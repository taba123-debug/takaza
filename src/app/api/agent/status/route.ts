import { llmConfigured, llmModel } from "@/lib/ai/llm";

// Tells the UI whether AI drafting is switched on. Never reveals the key.
export async function GET() {
  return Response.json({ ai: llmConfigured(), model: llmConfigured() ? llmModel() : null });
}
