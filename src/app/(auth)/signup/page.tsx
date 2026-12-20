import { Suspense } from "react";
import { AuthForm } from "@/components/app/auth-form";

export default function Page() {
  return <Suspense><AuthForm mode="signup" /></Suspense>;
}
