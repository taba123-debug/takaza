"use client";
import { useEffect, useState } from "react";
import { useReducedMotion } from "./use-reduced-motion";

export type PageState = "ahead" | "current" | "past";

/** Types `text` out while its page is the current one. Shows all of it once the page has been turned. */
export function useTyped(text: string, state: PageState, delay = 900, step = 3, tick = 35) {
  const reduced = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (reduced) return;
    if (state === "ahead") {
      const t = setTimeout(() => setN(0), 0);
      return () => clearTimeout(t);
    }
    if (state !== "current") return;
    let id: ReturnType<typeof setInterval>;
    const start = setTimeout(() => {
      setN(0);
      id = setInterval(() => setN((v) => { if (v >= text.length) { clearInterval(id); return v; } return v + step; }), tick);
    }, delay);
    return () => { clearTimeout(start); clearInterval(id); };
  }, [state, reduced, text, delay, step, tick]);

  if (reduced || state === "past") return text;
  if (state === "ahead") return "";
  return text.slice(0, n);
}
