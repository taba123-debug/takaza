"use client";
import { useEffect, useState } from "react";
import { KhataPage } from "./khata-hero";
import { AgentPage, DeskPage, RegisterPage } from "./app-pages";
import { useReducedMotion } from "./use-reduced-motion";

const labels = ["Paper khata", "Register", "Agent", "Desk"];
const seconds = [11, 6, 7, 7];
const FLIP_MS = 1100;

/**
 * A stitched notebook that turns its own pages, right to left, hinged at the spine.
 * Runs by itself from the paper khata to the app screens, then closes back to the start.
 * Pauses while the visitor hovers or focuses inside it.
 */
export function KhataPad() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const n = labels.length;

  useEffect(() => {
    if (reduced || paused) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % n), seconds[index] * 1000);
    return () => clearTimeout(t);
  }, [index, paused, reduced, n]);

  const pages = [
    <KhataPage key="k" />,
    <RegisterPage key="r" />,
    <AgentPage key="a" />,
    <DeskPage key="d" active={index === 3} />,
  ];

  return (
    <div
      className="ml-3"
      role="group"
      aria-roledescription="carousel"
      aria-label="A khata notebook turning into the Tagaza app"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative h-[660px] sm:h-[620px]" style={{ perspective: "2400px", perspectiveOrigin: "0% 50%" }}>
        {/* Pages already turned pile up on the left */}
        <div
          aria-hidden
          className="absolute inset-y-2 right-full rounded-l-md border-y border-l border-ink/40"
          style={{
            width: index * 3,
            transition: reduced ? "none" : `width ${FLIP_MS}ms ease`,
            backgroundImage: "repeating-linear-gradient(to right, var(--color-card) 0 2px, rgba(27,26,46,.35) 2px 3px)",
          }}
        />

        {/* Cover, spine and stitching */}
        <div aria-hidden className="absolute inset-0 rounded-2xl rounded-l-lg border-[1.5px] border-ink bg-ink shadow-[6px_6px_0_0_var(--color-vermilion)]">
          <div className="absolute inset-y-4 left-2.5 border-l-2 border-dashed border-cream/40" />
        </div>

        {pages.map((page, i) => {
          const flipped = i < index;
          const current = i === index;
          return (
            <div
              key={i}
              inert={!current}
              aria-hidden={!current}
              aria-label={`Page ${i + 1} of ${n}: ${labels[i]}`}
              className="absolute inset-y-2 left-5 right-2 origin-left overflow-hidden rounded-l-sm rounded-r-xl bg-card [backface-visibility:hidden]"
              style={{
                zIndex: n - i,
                transform: flipped ? "rotateY(-180deg)" : "rotateY(0deg)",
                transition: reduced ? "none" : `transform ${flipped ? FLIP_MS : 800}ms cubic-bezier(.55,0,.25,1) ${flipped ? 0 : (n - 1 - i) * 90}ms`,
                visibility: reduced && !current ? "hidden" : undefined,
              }}
            >
              <div className="h-full pt-5">{page}</div>
              {/* shadow that fades as the page above it lifts away */}
              {current && !reduced && index > 0 && <div key={index} aria-hidden className="lp-shade pointer-events-none absolute inset-0" />}
              {/* gutter shadow along the spine */}
              <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-ink/15 to-transparent" />
            </div>
          );
        })}
      </div>

      <p className="sr-only" aria-live="off">Page {index + 1} of {n}: {labels[index]}</p>
    </div>
  );
}
