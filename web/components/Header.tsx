"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import {
  MobileServicesMenu,
  ServicesMegaMenu,
} from "@/components/ServicesMegaMenu";
import { MobileProductsMenu, ProductsMenu } from "@/components/ProductsMenu";
import BrandLogo from "@/components/brand/BrandLogo";
import ThemeToggle, { ThemeToggleButton } from "@/components/theme/ThemeToggle";
import { CONSULTATION_CTA } from "@/lib/brand";

/** Scroll distance (px) before the bar is allowed to contract. */
const CONTRACT_AFTER = 120;
/** Nav height in the separated (J-Tech style) layout. Keep in sync with h-[…] below. */
const NAV_HEIGHT = 92;
/** Minimum scroll movement (px) in one direction before the bar reacts. */
const SCROLL_TOLERANCE = 8;

/**
 * Contracts the navbar into a floating pill while scrolling down and
 * expands it back to a full-width bar when scrolling up (or near the top).
 */
function useContractingNav(
  barRef: React.RefObject<HTMLDivElement | null>,
  navRef: React.RefObject<HTMLElement | null>
) {
  useEffect(() => {
    const bar = barRef.current;
    const nav = navRef.current;
    if (!bar || !nav) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add(
      {
        // Every width must match at least one condition, or GSAP skips setup.
        desktop: "(min-width: 1024px)",
        tablet: "(min-width: 768px) and (max-width: 1023.98px)",
        mobile: "(max-width: 767.98px)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { desktop, mobile, reduce } = context.conditions as Record<
          string,
          boolean
        >;

        const duration = reduce ? 0 : 0.5;
        const ease = "power3.out";
        const wordmark = nav.querySelector<HTMLElement>("[data-logo-text]");
        const linksPill = nav.querySelector<HTMLElement>("[data-links-pill]");
        // Surfaces are animated as opacity variables; CSS (globals.css:
        // .header-bar, .header-links-pill) mixes them with the theme's card
        // and primary colours, so light and dark mode both work, even mid-scroll.
        const pillLook = linksPill
          ? { "--pill-bg": 1, boxShadow: getComputedStyle(linksPill).boxShadow }
          : null;
        const barProps = "width,marginTop,borderRadius,--bar-bg,--bar-border,boxShadow";
        // Shadows share one shape so GSAP can tween between them smoothly.
        const NO_SHADOW = "0 0px 0px 0px rgba(14,27,61,0), 0 0px 0px 0px rgba(14,27,61,0)";
        const PILL_SHADOW =
          "0 18px 40px -18px rgba(14,27,61,0.35), 0 1px 2px 0px rgba(14,27,61,0.06)";

        /**
         * Separated layout (J-Tech style). At the very top it's fully
         * transparent; mid-page it gets a light frosted strip so the logo
         * stays readable over photos and dark sections.
         */
        const separatedBar = (atTop: boolean) => ({
          marginTop: 0,
          borderRadius: 0,
          "--bar-border": 0,
          "--bar-bg": atTop ? 0 : 0.78,
          boxShadow: atTop
            ? NO_SHADOW
            : "0 8px 24px -16px rgba(14,27,61,0.25), 0 1px 0px 0px rgba(14,27,61,0.06)",
        });

        /** Width of the visible nav items, optionally without the wordmark. */
        const contentWidth = (withoutWordmark: boolean) => {
          const items = [...nav.children].filter((el) => {
            const style = getComputedStyle(el);
            return style.display !== "none" && style.position !== "absolute";
          });
          let width = items.reduce((s, el) => s + el.getBoundingClientRect().width, 0);
          if (withoutWordmark && wordmark) width -= wordmark.scrollWidth + 12;
          const gaps = (items.length - 1) * (desktop ? 56 : 28);
          return { width: width + gaps + 2 * (desktop ? 32 : 22), count: items.length };
        };

        /**
         * The pill hugs its contents, so the contraction is clearly visible
         * at every size and nothing can overflow. Where space is tight, the
         * wordmark slides away (the "I" badge stays) so the pill can still
         * shrink noticeably. Phones keep a near-full-width bar for the menu.
         */
        const plan = () => {
          const max = window.innerWidth - (mobile ? 24 : 32);
          if (mobile) return { width: max, hideWordmark: false };
          const full = contentWidth(false).width;
          const hideWordmark = full > window.innerWidth * 0.82;
          const width = hideWordmark ? contentWidth(true).width : full;
          return { width: Math.min(max, Math.ceil(width)), hideWordmark };
        };

        const contract = () => {
          const { width, hideWordmark } = plan();
          gsap.to(bar, {
            width,
            marginTop: 10,
            borderRadius: desktop ? 999 : 22,
            "--bar-bg": 0.8,
            "--bar-border": 0.12,
            boxShadow: PILL_SHADOW,
            duration,
            ease,
            overwrite: "auto",
          });
          gsap.to(nav, { height: desktop ? 64 : 60, duration, ease, overwrite: "auto" });
          // The links' own white pill melts into the single merged pill.
          if (linksPill) {
            gsap.to(linksPill, {
              "--pill-bg": 0,
              boxShadow: NO_SHADOW,
              duration,
              ease,
              overwrite: "auto",
            });
          }
          if (wordmark && hideWordmark) {
            gsap.to(wordmark, {
              width: 0,
              opacity: 0,
              marginLeft: -12,
              duration,
              ease,
              overwrite: "auto",
            });
          }
        };

        const expand = (atTop: boolean) => {
          gsap.to(bar, {
            ...separatedBar(atTop),
            width: bar.parentElement?.clientWidth ?? window.innerWidth,
            duration,
            ease,
            overwrite: "auto",
            // Hand size back to CSS once full width, so resizing works.
            onComplete: () => gsap.set(bar, { clearProps: "width,marginTop,borderRadius" }),
          });
          gsap.to(nav, {
            height: NAV_HEIGHT,
            duration,
            ease,
            overwrite: "auto",
            onComplete: () => gsap.set(nav, { clearProps: "height" }),
          });
          if (linksPill && pillLook) {
            gsap.to(linksPill, {
              ...pillLook,
              duration,
              ease,
              overwrite: "auto",
              onComplete: () =>
                gsap.set(linksPill, { clearProps: "--pill-bg,boxShadow" }),
            });
          }
          if (wordmark) {
            gsap.to(wordmark, {
              width: wordmark.scrollWidth,
              opacity: 1,
              marginLeft: 0,
              duration,
              ease,
              overwrite: "auto",
              onComplete: () =>
                gsap.set(wordmark, { clearProps: "width,opacity,marginLeft" }),
            });
          }
        };

        // Track ScrollTrigger's recalculation (documented refresh events).
        let refreshing = false;
        const onRefreshInit = () => {
          refreshing = true;
        };
        const onRefresh = () => {
          refreshing = false;
        };
        ScrollTrigger.addEventListener("refreshInit", onRefreshInit);
        ScrollTrigger.addEventListener("refresh", onRefresh);

        // Only react once the page has moved a few pixels in one direction,
        // so trackpad jitter can't flip the bar back and forth.
        let lastY = window.scrollY;
        let contracted = false;
        let atTop = true;
        const setContracted = (next: boolean) => {
          if (next === contracted) return;
          contracted = next;
          if (next) contract();
          else expand(atTop);
        };
        /** While separated, fade the frosted strip in (mid-page) or out (top). */
        const setAtTop = (next: boolean) => {
          if (next === atTop) return;
          atTop = next;
          if (!contracted) {
            gsap.to(bar, { ...separatedBar(next), duration, ease, overwrite: "auto" });
          }
        };

        const trigger = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            // While ScrollTrigger recalculates (e.g. on resize) it briefly
            // reports scroll 0; ignore that so the pill doesn't pop open.
            if (refreshing) return;
            const y = self.scroll();
            // Order matters: settle the top/mid-page state first, so an
            // expand triggered right after uses the right background.
            setAtTop(y < 24);
            if (y < CONTRACT_AFTER) {
              lastY = y;
              setContracted(false);
              return;
            }
            const delta = y - lastY;
            if (Math.abs(delta) < SCROLL_TOLERANCE) return;
            lastY = y;
            setContracted(delta > 0);
          },
        });

        // Window resized while contracted: re-measure the pill.
        const onResize = () => {
          if (contracted) contract();
        };
        window.addEventListener("resize", onResize);

        return () => {
          window.removeEventListener("resize", onResize);
          ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          trigger.kill();
          gsap.killTweensOf([bar, nav, wordmark, linksPill]);
          gsap.set(bar, { clearProps: barProps });
          gsap.set(nav, { clearProps: "height" });
          if (linksPill) gsap.set(linksPill, { clearProps: "--pill-bg,boxShadow" });
          if (wordmark) gsap.set(wordmark, { clearProps: "width,opacity,marginLeft" });
        };
      }
    );

    return () => mm.revert();
  }, [barRef, navRef]);
}

const resourceLinks = [
  { label: "Blog", href: "/blog" },
  { label: "Help Center", href: "/help-center" },
  { label: "FAQs", href: "/faqs" },
  { label: "About", href: "/about" },
];

const navigationLinks = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Products", href: "/products" },
];

/**
 * Letter-roll hover: each letter slides up and out while a copy rolls in
 * from below, staggered letter by letter. Screen readers get the plain text.
 * Needs `group/roll` on the hovered element.
 */
function RollingLabel({ text }: { text: string }) {
  const letter =
    "block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/roll:-translate-y-full group-focus-visible/roll:-translate-y-full motion-reduce:transition-none";
  return (
    <span className="relative inline-flex overflow-hidden">
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex">
        {[...text].map((char, i) => {
          const glyph = char === " " ? " " : char;
          const delay = { transitionDelay: `${i * 22}ms` };
          return (
            <span key={i} className="relative inline-block">
              <span className={letter} style={delay}>
                {glyph}
              </span>
              <span className={`${letter} absolute left-0 top-full`} style={delay}>
                {glyph}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

// 16px links like J-Tech's; a touch smaller on mid-size screens so they fit.
const linkStyle =
  "rounded-full px-3.5 py-2.5 font-sans text-[0.95rem] font-medium text-foreground transition hover:bg-primary/5 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:px-5 lg:text-base";

export default function Header() {
  const [isResourcesOpen, setIsResourcesOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const resourcesTimer = useRef<number | null>(null);
  useContractingNav(barRef, navRef);

  function closeMenus() {
    setIsResourcesOpen(false);
    setIsMobileMenuOpen(false);
  }

  return (
    // Fixed height = the expanded bar, so contracting never shifts the page
    // (a shifting layout makes the browser nudge the scroll and the bar shakes).
    <header className="sticky top-0 z-50 h-[94px]">
      {/* Transparent at the top (J-Tech style: logo, floating links pill,
          button). GSAP merges everything into one pill on scroll down. */}
      <div
        ref={barRef}
        className="header-bar mx-auto w-full border backdrop-blur-xl backdrop-saturate-[0.3]"
      >
      <nav
        ref={navRef}
        aria-label="Main navigation"
        className="relative mx-auto flex h-[92px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10"
      >
        <Link
          href="/"
          onClick={closeMenus}
          className="flex items-center gap-3 rounded-lg font-display focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          {/* Wordmark can slide away inside the contracted pill when space is tight. */}
          <BrandLogo size="lg" wordmarkProps={{ "data-logo-text": true }} />
        </Link>

        {/* Links in their own floating white pill, like J-Tech's */}
        <div
          data-links-pill
          className="hidden items-center gap-1 header-links-pill rounded-full p-1.5 shadow-[0_14px_34px_-14px_color-mix(in_oklab,var(--ink)_22%,transparent),0_0_0_1px_color-mix(in_oklab,var(--ink)_5%,transparent)] md:flex lg:px-3 lg:py-2"
        >
          {navigationLinks.map((link) =>
            link.href === "/services" ? (
              <ServicesMegaMenu
                key={link.href}
                linkClassName={linkStyle}
                label={<RollingLabel text={link.label} />}
              />
            ) : link.href === "/products" ? (
              <ProductsMenu
                key={link.href}
                linkClassName={linkStyle}
                label={<RollingLabel text={link.label} />}
              />
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className={`${linkStyle} group/roll`}
              >
                <RollingLabel text={link.label} />
              </Link>
            )
          )}

          <div
            className="relative"
            onMouseEnter={() => {
              if (resourcesTimer.current) window.clearTimeout(resourcesTimer.current);
              setIsResourcesOpen(true);
            }}
            // Short delay so the menu doesn't vanish if the cursor slips.
            onMouseLeave={() => {
              resourcesTimer.current = window.setTimeout(
                () => setIsResourcesOpen(false),
                160
              );
            }}
            onFocus={() => setIsResourcesOpen(true)}
            onBlur={(event) => {
              const nextTarget = event.relatedTarget;
              if (
                !(nextTarget instanceof Node) ||
                !event.currentTarget.contains(nextTarget)
              ) {
                setIsResourcesOpen(false);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") setIsResourcesOpen(false);
            }}
          >
            <button
              type="button"
              aria-expanded={isResourcesOpen}
              aria-controls="desktop-resources-menu"
              onClick={() => setIsResourcesOpen(true)}
              className={`${linkStyle} group/roll flex items-center gap-2 ${
                isResourcesOpen ? "bg-primary/5" : ""
              }`}
            >
              <RollingLabel text="Resources" />
              <svg
                aria-hidden="true"
                className={`h-4 w-4 transition-transform ${
                  isResourcesOpen ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 20 20"
              >
                <path
                  d="m5 7.5 5 5 5-5"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                />
              </svg>
            </button>
            {/* pt-4 (padding, not margin) bridges the gap to the dropdown so
                the cursor never "leaves" on its way down. */}
            <div
              hidden={!isResourcesOpen}
              className="absolute left-0 top-full pt-4"
            >
            <ul
              id="desktop-resources-menu"
              className="w-60 rounded-2xl border border-foreground/6 bg-card p-2 shadow-xl shadow-stone-900/10"
            >
              {resourceLinks.map((resource) => (
                <li key={resource.href}>
                  <Link
                    href={resource.href}
                    onClick={closeMenus}
                    className="block rounded-xl px-4 py-3 font-sans text-[0.95rem] font-medium text-foreground transition hover:bg-secondary/20 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    {resource.label}
                  </Link>
                </li>
              ))}
            </ul>
            </div>
          </div>
        </div>

        {/* One wrapper, so the contracting pill still measures a single item here. */}
        <div className="hidden items-center gap-2.5 md:flex">
          <ThemeToggleButton />
        <Link
          href={CONSULTATION_CTA.href}
          className="group/roll hidden rounded-full bg-secondary px-5 py-3 text-[0.95rem] font-semibold text-white shadow-sm transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:inline-flex lg:px-7 lg:text-base"
        >
          <RollingLabel text={CONSULTATION_CTA.label} />
        </Link>
        </div>

        <button
          type="button"
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => {
            setIsMobileMenuOpen((isOpen) => !isOpen);
            setIsResourcesOpen(false);
          }}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-border text-primary transition hover:border-secondary hover:bg-secondary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:hidden"
        >
          <svg
            aria-hidden="true"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            {isMobileMenuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 6l12 12M18 6 6 18"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 7h16M4 12h16M4 17h16"
              />
            )}
          </svg>
        </button>

        {isMobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="absolute inset-x-0 top-full border-b border-border bg-card p-4 shadow-xl md:hidden"
          >
            <div className="flex flex-col gap-1">
              {navigationLinks.map((link) =>
                link.href === "/services" ? (
                  <MobileServicesMenu
                    key={link.href}
                    linkClassName={linkStyle}
                    onNavigate={closeMenus}
                  />
                ) : link.href === "/products" ? (
                  <MobileProductsMenu
                    key={link.href}
                    linkClassName={linkStyle}
                    onNavigate={closeMenus}
                  />
                ) : (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenus}
                    className={linkStyle}
                  >
                    {link.label}
                  </Link>
                )
              )}
              <button
                type="button"
                aria-expanded={isResourcesOpen}
                aria-controls="mobile-resources-menu"
                onClick={() => setIsResourcesOpen((isOpen) => !isOpen)}
                className={`${linkStyle} flex items-center justify-between text-left`}
              >
                Resources
                <svg
                  aria-hidden="true"
                  className={`h-4 w-4 transition-transform ${
                    isResourcesOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 20 20"
                >
                  <path
                    d="m5 7.5 5 5 5-5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                  />
                </svg>
              </button>
              <ul
                id="mobile-resources-menu"
                hidden={!isResourcesOpen}
                className="ml-3 border-l-2 border-secondary pl-3"
              >
                {resourceLinks.map((resource) => (
                  <li key={resource.href}>
                    <Link
                      href={resource.href}
                      onClick={closeMenus}
                      className="block rounded-lg px-4 py-2.5 font-sans text-sm font-medium text-foreground transition hover:bg-secondary/20 hover:text-primary"
                    >
                      {resource.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex items-center justify-between gap-3 rounded-xl px-3.5 py-2">
                <span className="text-[0.95rem] font-medium text-foreground">Theme</span>
                <ThemeToggle />
              </div>
              <Link
                href={CONSULTATION_CTA.href}
                onClick={closeMenus}
                className="mt-2 inline-flex justify-center rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                {CONSULTATION_CTA.label}
              </Link>
            </div>
          </div>
        )}
      </nav>
      </div>
    </header>
  );
}
