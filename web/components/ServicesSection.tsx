"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";

import NotchedCard from "@/components/services/NotchedCard";
import { SERVICE_CATEGORIES } from "@/lib/services";

/**
 * Homepage "What We Do" section. Content comes from lib/services.ts; each
 * card opens its category on the /services page. The first is featured.
 */
export default function ServicesSection() {
  const rootRef = useRef<HTMLElement>(null);
  useRevealOnScroll(rootRef);

  return (
    <section
      ref={rootRef}
      aria-labelledby="services-heading"
      className="bg-background py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Intro: heading on the left, short paragraph on the right */}
        <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
          <div>
            <p
              data-reveal
              className="flex items-center gap-2 text-sm font-medium text-foreground/70"
            >
              <span aria-hidden className="size-2 rounded-full bg-secondary" />
              What we do
            </p>
            <h2
              id="services-heading"
              data-reveal
              className="mt-4 text-balance text-[2.1rem] font-semibold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[3.4rem]"
            >
              Technology services for{" "}
              <span className="text-secondary-ink">
                your organization
              </span>
            </h2>
          </div>
          <p
            data-reveal
            className="max-w-xl text-base leading-7 text-foreground/70 sm:text-lg sm:leading-8 lg:pb-2"
          >
            We build software, protect your systems and help your organization
            grow with technology, in Somalia and the region.
          </p>
        </div>

        <ul className="mt-12 grid gap-5 sm:mt-16 sm:grid-cols-2 xl:grid-cols-4">
          {SERVICE_CATEGORIES.map((category, i) => (
            <li key={category.slug} data-card className="flex">
              <NotchedCard
                title={category.title}
                description={category.summary}
                icon={category.icon}
                href={`/services#${category.slug}`}
                featured={i === 0}
              />
            </li>
          ))}
        </ul>

        <div data-reveal className="mt-12 flex justify-center sm:mt-14">
          <Link
            href="/services"
            className="group inline-flex h-12 items-center gap-2.5 rounded-full border border-foreground/15 px-7 text-base font-semibold text-foreground transition hover:border-accent hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            Our services
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

/**
 * Intro and cards fade up as the section scrolls into view. The section is
 * below the fold at load, so hiding happens off-screen (no flash). Skipped
 * for users who prefer reduced motion.
 */
function useRevealOnScroll(rootRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root);
      const scrollTrigger = { trigger: root, start: "top 78%", once: true };

      gsap.fromTo(
        q("[data-reveal]"),
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "expo.out",
          stagger: 0.08,
          clearProps: "transform,opacity",
          scrollTrigger,
        }
      );
      gsap.fromTo(
        q("[data-card]"),
        { y: 60, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.1,
          delay: 0.2,
          clearProps: "transform,opacity",
          scrollTrigger,
        }
      );
    });

    return () => mm.revert();
  }, [rootRef]);
}
