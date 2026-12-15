"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CircleCheck, MapPin } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { COMPANY, INDUSTRIES, WHY_CHOOSE } from "@/lib/company";
import collaboration from "@/public/images/hero/collaboration.png";

/** Homepage "Why choose ITS" and the industries we work with (ITS Company Profile 2026). */

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const revealItems = gsap.utils.toArray<HTMLElement>(
        "[data-about-reveal]",
        section
      );
      const trigger = {
        trigger: section,
        start: "top 82%",
        once: true,
      };

      gsap.fromTo(
        revealItems,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.12,
          clearProps: "transform,opacity",
          scrollTrigger: trigger,
        }
      );

      gsap.fromTo(
        "[data-about-image]",
        { opacity: 0, y: 24, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1.1,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: trigger,
        }
      );
    });

    return () => media.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative isolate overflow-hidden bg-surface-subtle py-16 text-foreground sm:py-24 lg:py-28"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-56 -z-10 size-[34rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--secondary)_12%,transparent),transparent)] blur-3xl"
      />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-20 lg:px-10">
        <div className="max-w-xl">
          <p
            data-about-reveal
            className="flex items-center gap-2.5 text-sm font-medium text-foreground/75"
          >
            <span aria-hidden className="size-2 rounded-full bg-secondary" />
            Why choose ITS
          </p>

          <h2
            id="about-heading"
            data-about-reveal
            className="mt-5 text-balance text-[2.65rem] font-semibold leading-[1.06] tracking-[-0.045em] sm:text-6xl lg:text-[4.15rem]"
          >
            One team for software,{" "}
            <span className="text-secondary">networks and security.</span>
          </h2>

          <ul data-about-reveal className="mt-7 grid gap-4 sm:grid-cols-2">
            {WHY_CHOOSE.map((item) => (
              <li key={item.title} className="flex gap-3">
                <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-secondary-ink" />
                <span>
                  <span className="block font-semibold text-foreground">{item.title}</span>
                  <span className="mt-0.5 block text-sm leading-6 text-foreground/70">{item.text}</span>
                </span>
              </li>
            ))}
          </ul>

          <div data-about-reveal className="mt-8">
            <Link
              href="/about"
              className="group inline-flex h-13 items-center gap-3 rounded-full border border-foreground/15 bg-card px-6 text-base font-semibold text-foreground shadow-[0_8px_24px_-20px_color-mix(in_oklab,var(--ink)_45%,transparent)] transition duration-300 hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-[0_16px_30px_-20px_color-mix(in_oklab,var(--ink)_40%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              About us
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>

        <div
          data-about-image
          className="relative mx-auto w-full max-w-[42rem] lg:ml-auto"
        >
          <div
            aria-hidden
            className="absolute -right-3 top-5 h-[78%] w-[79%] rounded-[2rem] bg-secondary/35 sm:-right-5 sm:top-7 sm:rounded-[2.5rem]"
          />
          <div
            aria-hidden
            className="absolute -left-3 bottom-7 h-[70%] w-[34%] rounded-[2rem] bg-muted sm:-left-5 sm:bottom-9 sm:rounded-[2.5rem]"
          />

          <div className="relative ml-auto aspect-[1.08/1] w-[92%] overflow-hidden rounded-[1.8rem] bg-muted shadow-[0_28px_70px_-35px_color-mix(in_oklab,var(--ink)_45%,transparent)] sm:rounded-[2.5rem]">
            <Image
              src={collaboration}
              alt="Technology professionals collaborating around a computer"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 42rem"
              className="object-cover object-[58%_center]"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent"
            />
            <div className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full border border-white/35 bg-ink/45 px-3.5 py-2 text-xs font-medium text-white shadow-lg backdrop-blur-md sm:bottom-6 sm:right-6 sm:px-4 sm:text-sm">
              <MapPin aria-hidden className="size-4 text-secondary" />
              {COMPANY.location}
            </div>
          </div>

          <div className="absolute -left-1 top-5 rounded-2xl border border-card/70 bg-card/90 px-4 py-3 shadow-[0_14px_35px_-22px_color-mix(in_oklab,var(--ink)_45%,transparent)] backdrop-blur-md sm:-left-2 sm:top-8">
            <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-foreground/45">
              Our focus
            </span>
            <span className="mt-1 block text-sm font-semibold text-foreground">
              Secure, useful technology
            </span>
          </div>
        </div>
      </div>

      {/* Industries (profile) */}
      <div className="mx-auto mt-16 max-w-7xl px-5 sm:mt-20 sm:px-8 lg:px-10">
        <h3 data-about-reveal className="text-center text-sm font-semibold uppercase tracking-[0.16em] text-foreground/55">
          Industries we work with
        </h3>
        <ul data-about-reveal className="mt-5 flex flex-wrap justify-center gap-2.5">
          {INDUSTRIES.map((industry) => (
            <li key={industry} className="rounded-full bg-card px-4 py-2 text-sm font-medium text-foreground ring-1 ring-foreground/10">
              {industry}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
