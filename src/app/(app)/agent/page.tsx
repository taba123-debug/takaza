import { AgentTabs } from "@/components/app/agent-tabs";

export default function AgentPage() {
  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight">Agent</h1>
      <p className="mb-5 text-sm text-ink-soft">It drafts, listens for replies and follows up. You approve what goes out.</p>
      <AgentTabs />
    </div>
  );
}
