"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { safeNext, startDemo } from "@/lib/auth";

const schema = z.object({ email: z.string().email("Enter a valid email"), password: z.string().min(8, "At least 8 characters") });
type V = z.infer<typeof schema>;

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [formError, setFormError] = useState<string | null>(null);
  const [demoBusy, setDemoBusy] = useState(false);
  const [show, setShow] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<V>({ resolver: zodResolver(schema) });
  const isLogin = mode === "login";

  async function onSubmit(v: V) {
    setFormError(null);
    const supabase = createClient();
    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email: v.email, password: v.password });
      if (error) return setFormError(error.message === "Invalid login credentials" ? "Wrong email or password." : error.message);
      router.replace(safeNext(next, "/desk"));
    } else {
      const { data, error } = await supabase.auth.signUp({ email: v.email, password: v.password });
      if (error) return setFormError(error.message);
      if (!data.session) return setFormError("Account created. Check your email to confirm, then log in.");
      router.replace("/onboarding/type");
    }
    router.refresh();
  }
  async function demo() {
    setDemoBusy(true); setFormError(null);
    const r = await startDemo();
    if (!r.ok) { setDemoBusy(false); return setFormError(r.error); }
    router.replace("/desk"); router.refresh();
  }

  return (
    <div className="tz-rise">
      <p className="font-mono text-xs uppercase tracking-widest text-vermilion-deep">{isLogin ? "Welcome back" : "Free to start"}</p>
      <h1 className="mt-2 text-4xl font-extrabold leading-tight tracking-tight">{isLogin ? "Open your register." : "Start your register."}</h1>
      <p className="mt-2 text-ink-soft">{isLogin ? "Your dues are waiting where you left them." : "Add your first udhaar in under a minute."}</p>

      <Button type="button" variant="outline" onClick={demo} disabled={demoBusy} className="mt-6 h-12 w-full justify-center gap-2 border-[1.5px] border-ink bg-card font-bold"><Sparkles className="size-4 text-vermilion" aria-hidden /> {demoBusy ? "Opening demo..." : "Try the demo account"}</Button>
      <div className="my-5 flex items-center gap-3 text-xs text-ink-soft"><span className="h-px flex-1 bg-rule" />or with email<span className="h-px flex-1 bg-rule" /></div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" placeholder="you@shop.pk" className="h-12 bg-card" aria-invalid={!!errors.email} {...register("email")} />{errors.email && <p role="alert" className="text-sm text-vermilion-deep">{errors.email.message}</p>}</div>
        <div className="space-y-1.5">
          <Label htmlFor="pw">Password</Label>
          <div className="relative">
            <Input id="pw" type={show ? "text" : "password"} autoComplete={isLogin ? "current-password" : "new-password"} placeholder="At least 8 characters" className="h-12 bg-card pr-12" aria-invalid={!!errors.password} {...register("password")} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-ink-soft hover:text-ink">{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
          </div>
          {errors.password && <p role="alert" className="text-sm text-vermilion-deep">{errors.password.message}</p>}
        </div>
        {formError && <p role="alert" className="text-sm text-vermilion-deep">{formError}</p>}
        <Button type="submit" className="h-12 w-full text-base font-bold" disabled={isSubmitting}>{isLogin ? "Log in" : "Create account"}</Button>
      </form>
      <p className="mt-5 text-sm text-ink-soft">{isLogin ? <>New to Tagaza? <Link className="font-bold text-ink underline" href="/signup">Create an account</Link></> : <>Already have an account? <Link className="font-bold text-ink underline" href="/login">Log in</Link></>}</p>
    </div>
  );
}
