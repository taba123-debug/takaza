"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, BookOpen, Home, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/desk", label: "Desk", icon: Home },
  { href: "/register", label: "Register", icon: BookOpen },
  { href: "/agent", label: "Agent", icon: Bot },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppNav({ pending, variant }: { pending: number; variant: "top" | "bottom" }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className={cn(variant === "top" ? "hidden md:flex items-center gap-1" : "md:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-4 border-t-[1.5px] border-ink bg-cream")}>
      {items.map(({ href, label, icon: Icon }) => {
        const active = path === href || path.startsWith(href + "/");
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={cn("relative flex items-center justify-center gap-2 font-semibold text-sm min-h-12",
              variant === "top" ? "px-4 border-b-2 border-transparent" : "flex-col gap-0.5 text-xs",
              active ? "text-vermilion-deep border-vermilion" : "text-ink-soft hover:text-ink")}>
            <Icon className="size-4" aria-hidden />
            {label}
            {label === "Agent" && pending > 0 && (
              <span className="ml-1 rounded-full bg-vermilion px-1.5 text-[11px] leading-5 text-cream font-mono">{pending}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
