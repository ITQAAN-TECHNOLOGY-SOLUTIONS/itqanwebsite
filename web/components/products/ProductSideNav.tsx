"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

export type SideNavSection = { id: string; label: string };

/**
 * Vertical "On this page" rail fixed to the right edge on large screens
 * (xl and up). Highlights the section in view (scrollspy), fills a progress
 * line in the product's colour, and fades out when `hideWhenVisibleId`
 * (the closing call to action) scrolls into view so it never covers the
 * footer. Smaller screens use the horizontal product bar instead.
 */
export default function ProductSideNav({
  name,
  icon,
  accent,
  accentForeground,
  sections,
  hideWhenVisibleId,
}: {
  name: string;
  icon: ReactNode;
  accent: string;
  accentForeground: string;
  sections: SideNavSection[];
  hideWhenVisibleId: string;
}) {
  const [active, setActive] = useState(sections[0]?.id);
  const [hidden, setHidden] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const [top, setTop] = useState<number | null>(null);

  // Centre the card vertically, but never let it slide under the site
  // navbar: keep it at least 24px below the navbar (which is taller at the
  // top of the page and shrinks into a pill once you scroll).
  useEffect(() => {
    let frame = 0;
    let settle = 0;
    const place = () => {
      const card = cardRef.current;
      if (!card) return;
      const navBottom = document.querySelector("header nav")?.getBoundingClientRect().bottom ?? 0;
      const centred = (window.innerHeight - card.offsetHeight) / 2;
      setTop(Math.round(Math.max(navBottom + 24, centred)));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
      // Run again once the navbar has finished its shrink animation.
      window.clearTimeout(settle);
      settle = window.setTimeout(place, 450);
    };
    place();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  // Scrollspy: the section crossing the middle band of the window is active.
  useEffect(() => {
    const els = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  // Hide once the closing call to action reaches the rail.
  useEffect(() => {
    const end = document.getElementById(hideWhenVisibleId);
    if (!end) return;
    // Only counts once it rises into the lower third, where the rail sits,
    // so the rail stays while the FAQ is still being read.
    const observer = new IntersectionObserver(([entry]) => setHidden(entry.isIntersecting), {
      rootMargin: "0px 0px -30% 0px",
    });
    observer.observe(end);
    return () => observer.disconnect();
  }, [hideWhenVisibleId]);

  const index = Math.max(0, sections.findIndex((s) => s.id === active));
  const progress = sections.length > 1 ? (index / (sections.length - 1)) * 100 : 100;

  return (
    <aside
      aria-label={`${name} sections`}
      ref={cardRef}
      style={{ "--product-accent": accent, "--product-accent-foreground": accentForeground, top: top ?? undefined } as CSSProperties}
      className={cn(
        // Until measured (first paint), fall back to sitting below the tall header.
        "fixed right-6 z-30 hidden w-56 transition-[opacity,translate,top] duration-300 motion-reduce:transition-none xl:block",
        top === null && "top-[174px]",
        hidden && "pointer-events-none translate-x-4 opacity-0"
      )}
    >
      <div className="rounded-[1.5rem] bg-card/90 p-5 shadow-[0_24px_60px_-28px_color-mix(in_oklab,var(--ink)_40%,transparent)] ring-1 ring-foreground/8 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--product-accent)] text-[var(--product-accent-foreground)]">
            {icon}
          </span>
          <span className="text-sm font-semibold leading-5 text-foreground">{name}</span>
        </div>

        <p className="mt-5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-foreground/45">
          On this page
        </p>

        <nav className="relative mt-3">
          {/* Track and progress fill */}
          <span aria-hidden className="absolute bottom-3 left-[5px] top-3 w-0.5 rounded-full bg-foreground/10" />
          <span
            aria-hidden
            className="absolute left-[5px] top-3 w-0.5 rounded-full bg-[var(--product-accent)] transition-[height] duration-500 ease-out motion-reduce:transition-none"
            style={{ height: `calc((100% - 1.5rem) * ${progress / 100})` }}
          />
          <ul className="space-y-1">
            {sections.map((section, i) => {
              const isActive = section.id === active;
              const passed = i <= index;
              return (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "group/side relative flex items-center gap-3 rounded-lg py-1.5 pr-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-primary",
                      isActive ? "font-semibold text-foreground" : "text-foreground/55 hover:text-foreground"
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "relative z-10 size-3 shrink-0 rounded-full border-2 bg-card transition-all duration-300",
                        passed ? "border-[var(--product-accent)]" : "border-foreground/20 group-hover/side:border-foreground/40",
                        isActive && "scale-125 bg-[var(--product-accent)] shadow-[0_0_0_4px_color-mix(in_oklab,var(--product-accent)_20%,transparent)]"
                      )}
                    />
                    {section.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <Link
          href="/contact?need=demo"
          className="group/demo mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold text-white transition hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Request a demo
          <ArrowRight aria-hidden className="size-4 transition-transform group-hover/demo:translate-x-0.5" />
        </Link>
      </div>
    </aside>
  );
}
