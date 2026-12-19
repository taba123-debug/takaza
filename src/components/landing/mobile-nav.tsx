import { Menu } from "lucide-react";

export const navLinks = [
  ["How it works", "#how"],
  ["Demo", "#demo"],
  ["Features", "#features"],
  ["Pricing", "#pricing"],
  ["FAQ", "#faq"],
] as const;

/** CSS-only disclosure menu for < md screens (no client JS needed). */
export function MobileNav() {
  return (
    <details className="group relative md:hidden">
      <summary
        aria-label="Menu"
        className="flex size-10 cursor-pointer list-none items-center justify-center border-[1.5px] border-ink bg-card [&::-webkit-details-marker]:hidden"
      >
        <Menu className="size-5" aria-hidden />
      </summary>
      <nav
        aria-label="Mobile"
        className="absolute right-0 top-12 z-40 w-56 border-[1.5px] border-ink bg-card p-2 shadow-[4px_4px_0_0_var(--color-ink)]"
      >
        {navLinks.map(([label, href]) => (
          <a key={href} href={href} className="block px-3 py-2.5 text-sm font-semibold hover:bg-paper">
            {label}
          </a>
        ))}
      </nav>
    </details>
  );
}
