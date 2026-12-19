import { SettingsForm } from "@/components/app/settings-form";

export default function SettingsPage() {
  return (
    <div className="max-w-xl">
      <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>
      <p className="mb-6 text-sm text-ink-soft">Agent behaviour and business details.</p>
      <SettingsForm />
    </div>
  );
}
