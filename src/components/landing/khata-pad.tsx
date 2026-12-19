"use client";
import { useEffect, useState } from "react";
import { KhataPage } from "./khata-hero";
import { AgentPage, DeskPage, RegisterPage } from "./app-pages";
import { useReducedMotion } from "./use-reduced-motion";
import type { PageState } from "./use-typed";

/**
 * How pages turn:
 *  "side"      right to left, hinged at the left spine (a book)
 *  "top"       bottom edge lifts up and over a top binding (a steno pad)
 *  "alternate" side, top, side, top...
 */
const FLIP: "side" | "top" | "alternate" = "alternate";

const labels = ["Paper khata", "Register", "Agent", "Desk"];
const seconds = [5, 4.5, 5.5, 5];
const FLIP_MS = 900;

/** A small notepad that turns its own pages, from the paper khata to the app that replaces it. Pauses on hover or focus. */
export function KhataPad() {
  const [index, setIndex] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const n = labels.length;

  useEffect(() => {
    if (reduced || paused) return;
    const t = setTimeout(() => { setIndex((i) => (i + 1) % n); setFlipping(true); }, seconds[index] * 1000);
    return () => clearTimeout(t);
  }, [index, paused, reduced, n]);

  // Once the turned page has landed, it drops to the back of the stack, ready for the next lap.
  useEffect(() => {
    if (!flipping) return;
    const t = setTimeout(() => setFlipping(false), FLIP_MS + 60);
    return () => clearTimeout(t);
  }, [flipping, index]);

  const dirOf = (i: number): "side" | "top" => (FLIP === "alternate" ? (i % 2 === 0 ? "side" : "top") : FLIP);
  const prev = (index - 1 + n) % n;
  const distOf = (i: number) => (i - index + n) % n; // 0 = showing, 1 = next, ... n-1 = just turned
  const stateOf = (i: number): PageState => (i === index ? "current" : flipping && i === prev ? "past" : "ahead");

  const pages = [
    (s: PageState) => <KhataPage state={s} />,
    (s: PageState) => <RegisterPage state={s} />,
    (s: PageState) => <AgentPage state={s} />,
    (s: PageState) => <DeskPage state={s} />,
  ];

  const showRings = FLIP !== "side";
  const showSpine = FLIP !== "top";

  return (
    <div
      className="mx-auto w-full max-w-[400px] lg:rotate-[1.5deg]"
      role="group"
      aria-roledescription="carousel"
      aria-label="A khata notebook turning into the Tagaza app"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative h-[450px] sm:h-[440px]" style={{ perspective: "1800px" }}>
        {showRings && (
          <div aria-hidden className="pointer-events-none absolute -top-2.5 inset-x-4 z-[60] flex justify-evenly">
            {Array.from({ length: 9 }, (_, i) => <span key={i} className="h-5 w-2 rounded-full border-2 border-ink bg-paper" />)}
          </div>
        )}

        <div aria-hidden className="absolute inset-0 rounded-xl rounded-l-md border-[1.5px] border-ink bg-ink shadow-[5px_5px_0_0_var(--color-vermilion)]">
          {showSpine && <div className="absolute inset-y-3 left-2 border-l-2 border-dashed border-cream/40" />}
        </div>

        {pages.map((render, i) => {
          const s = stateOf(i);
          const flipped = s === "past";
          const current = s === "current";
          const dir = dirOf(i);
          const turning = flipped;
          return (
            <div
              key={i}
              inert={!current}
              aria-hidden={!current}
              aria-label={`Page ${i + 1} of ${n}: ${labels[i]}`}
              className="absolute bottom-1.5 left-4 right-1.5 top-4 overflow-hidden rounded-r-lg rounded-bl-md bg-card [backface-visibility:hidden]"
              style={{
                zIndex: turning ? n + 1 : n - distOf(i),
                transformOrigin: dir === "side" ? "left center" : "center top",
                transform: flipped ? (dir === "side" ? "rotateY(-180deg)" : "rotateX(-180deg)") : "none",
                transition: reduced || !flipped ? "none" : `transform ${FLIP_MS}ms cubic-bezier(.55,0,.25,1)`,
                visibility: reduced && !current ? "hidden" : undefined,
              }}
            >
              <div className="h-full pt-4">{render(s)}</div>
              {current && !reduced && flipping && (
                <div key={index} aria-hidden className={`lp-shade pointer-events-none absolute inset-0 ${dirOf(prev) === "side" ? "" : "lp-shade-top"}`} />
              )}
              <div aria-hidden className={dir === "side" ? "pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-ink/15 to-transparent" : "pointer-events-none absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-ink/15 to-transparent"} />
            </div>
          );
        })}
      </div>

      <p className="sr-only" aria-live="off">Page {index + 1} of {n}: {labels[index]}</p>
    </div>
  );
}
