"use client";

import {
  Fragment,
  useEffect,
  useRef,
  useCallback,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Cloud,
  Clock,
  CloudLightning,
  CloudOff,
  CloudRain,
  CloudSnow,
  CloudSun,
  LoaderCircle,
  LayoutGrid,
  Moon,
  RefreshCw,
  Sun,
  Sunrise,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useSiteDarkMode } from "@/components/theme/useSiteDarkMode";
import { BRAND, CONSULTATION_CTA } from "@/lib/brand";
import { cn } from "@/lib/utils";
import clientMeeting from "@/public/images/hero/client-meeting.png";
import collaboration from "@/public/images/hero/collaboration.png";
import userTraining from "@/public/images/hero/user-training.png";
import type { HeroWeather, WeatherCondition } from "@/app/api/weather/route";

/* ---------- Edit hero content here ---------- */
// Content from the ITS Company Profile 2026 (docs/ITS - Website Pages and Content).
const PRIMARY_CTA = CONSULTATION_CTA;
const SECONDARY_CTA = { label: "Our services", href: "/services" };

const SHOWCASE_SLIDES = [
  {
    src: collaboration,
    alt: "The ITQAN team working together around a laptop in the office",
  },
  {
    src: clientMeeting,
    alt: "ITQAN team members meeting a client to discuss software, cloud and IT security services",
  },
  {
    src: userTraining,
    alt: "An ITQAN trainer showing users the dashboard of a school management system",
  },
] as const;
/* -------------------------------------------- */

// The hero paints its own sky (day, dawn, night) in every site theme, so its
// dark text uses the fixed navy ink rather than the theme foreground.
const NAVY = "text-ink";

/**
 * Elements GSAP reveals on load start hidden, but this CSS safety net
 * (tw-animate-css) fades them in by itself after 2.5s, so the content can
 * never stay invisible if JavaScript is slow or fails. GSAP cancels it as
 * soon as it takes over. Reduced-motion users get no hiding at all.
 */
// Animation-only timing on purpose: Tailwind's `duration-*`/`delay-*` would
// also delay CSS transitions, which holds back GSAP's inline style changes.
const REVEAL =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:fill-mode-both motion-safe:[animation-duration:500ms] motion-safe:[animation-delay:2500ms]";

/** Headline, one array per visual line, split into words for the reveal. */
const HEADLINE = [
  ["Building", "Digital", "Solutions."],
  ["Securing", "the", "Future."],
];

/** Starting tilt of the photo; GSAP flattens it as the page scrolls. */
const PHOTO_TILT = { rotateX: 14, scale: 0.9, yPercent: -2 };

/* ---------- Atmospheres (all in ITQAAN colours) ---------- */
type Atmosphere = "day" | "dawn" | "night";
/** "auto" follows the visitor's real local time; the rest are manual picks. */
type AtmosphereMode = "auto" | Atmosphere;
const MODES: { id: AtmosphereMode; label: string; icon: LucideIcon }[] = [
  { id: "auto", label: "Auto", icon: Clock },
  { id: "day", label: "Day", icon: Sun },
  { id: "dawn", label: "Dawn", icon: Sunrise },
  { id: "night", label: "Night", icon: Moon },
];
const LABELS: Record<Atmosphere, string> = {
  day: "Day",
  dawn: "Dawn",
  night: "Night",
};

/**
 * Sky for the visitor's local time. Dusk reuses the dawn palette.
 * Uses only the device clock: no location, no permission, nothing sent.
 */
function atmosphereAt(date: Date): Atmosphere {
  const t = date.getHours() + date.getMinutes() / 60;
  if (t >= 5 && t < 7.5) return "dawn";
  if (t >= 7.5 && t < 17.5) return "day";
  if (t >= 17.5 && t < 19) return "dawn";
  return "night";
}

/** Re-checks the clock every minute so the sky turns while the page is open. */
function subscribeToClock(onTick: () => void) {
  const id = window.setInterval(onTick, 60_000);
  return () => window.clearInterval(id);
}

function useLocalTimeAtmosphere(): Atmosphere {
  return useSyncExternalStore(
    subscribeToClock,
    () => atmosphereAt(new Date()),
    // The server can't know the visitor's time, so it renders "day"; the
    // browser then crossfades to the real sky during the entrance animation.
    () => "day"
  );
}

/** Text that turns white on the vivid day sky and the dark night sky. */
const LIGHT_TEXT =
  "transition-colors duration-700 group-data-[tone=light]/sky:text-white group-data-[tone=light]/sky:[text-shadow:0_1px_14px_rgba(1,50,120,0.28)]";

/**
 * Star dots, placed with a fixed-seed generator so the server and the
 * browser render identical positions (no hydration mismatch).
 */
const STARS = (() => {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: 46 }, () => ({
    left: `${(rand() * 100).toFixed(2)}%`,
    top: `${(rand() * 62).toFixed(2)}%`,
    size: rand() > 0.85 ? 3 : 2,
  }));
})();

/**
 * Film grain, generated by an inline SVG noise filter (no image file),
 * the same effect as the noise PNG Fluxbase lays over its sky.
 */
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

/** Rain streaks and snowflakes as tiny inline SVG tiles (no image files). */
const RAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='90'%3E%3Cg stroke='white' stroke-linecap='round' stroke-width='1.2'%3E%3Cline x1='12' y1='4' x2='9' y2='20' stroke-opacity='.6'/%3E%3Cline x1='48' y1='30' x2='45' y2='46' stroke-opacity='.45'/%3E%3Cline x1='78' y1='10' x2='75' y2='26' stroke-opacity='.55'/%3E%3Cline x1='30' y1='60' x2='27' y2='76' stroke-opacity='.5'/%3E%3Cline x1='66' y1='58' x2='63' y2='74' stroke-opacity='.4'/%3E%3C/g%3E%3C/svg%3E")`;
const SNOW = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cg fill='white'%3E%3Ccircle cx='14' cy='18' r='2' fill-opacity='.85'/%3E%3Ccircle cx='70' cy='8' r='1.5' fill-opacity='.7'/%3E%3Ccircle cx='100' cy='46' r='2.5' fill-opacity='.8'/%3E%3Ccircle cx='40' cy='64' r='1.6' fill-opacity='.7'/%3E%3Ccircle cx='86' cy='96' r='2' fill-opacity='.85'/%3E%3Ccircle cx='22' cy='104' r='1.4' fill-opacity='.6'/%3E%3C/g%3E%3C/svg%3E")`;

/** Stars and shooting stars hide behind clouds, rain and snow. */
const HIDE_IN_BAD_WEATHER =
  "transition-opacity duration-1000 group-data-[weather=cloudy]/sky:opacity-0 group-data-[weather=rain]/sky:opacity-0 group-data-[weather=storm]/sky:opacity-0 group-data-[weather=snow]/sky:opacity-0";

/** Shooting-star lanes; the last three only appear at night. */
const SHOOTING_STARS = [
  { left: "8%", top: "6%", night: false },
  { left: "38%", top: "2%", night: false },
  { left: "64%", top: "12%", night: false },
  { left: "20%", top: "26%", night: true },
  { left: "52%", top: "20%", night: true },
  { left: "78%", top: "4%", night: true },
];

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<AtmosphereMode>("auto");
  const localTime = useLocalTimeAtmosphere();
  const weather = useVisitorWeather();
  const live = weather.status === "on" ? weather.data : null;

  const siteDark = useSiteDarkMode();

  // Auto follows the clock; with live weather on, the real day/night wins.
  // In the site's dark mode, Auto always shows the night sky (D17).
  let auto: Atmosphere = localTime;
  if (live) auto = live.isDay ? (localTime === "night" ? "day" : localTime) : "night";
  if (siteDark) auto = "night";
  const atmosphere: Atmosphere = mode === "auto" ? auto : mode;
  const condition = live?.condition ?? "none";
  const stormy = condition === "rain" || condition === "storm";
  useHeroMotion(rootRef);

  return (
    <section
      ref={rootRef}
      aria-labelledby="hero-heading"
      data-atmosphere={atmosphere}
      // Lets CSS show the night sky from the very first paint in dark mode.
      data-hero-mode={mode}
      data-weather={condition}
      // Day and night skies are dark enough for white text; dawn is not,
      // unless rain clouds have darkened it.
      data-tone={atmosphere === "dawn" && !stormy ? "dark" : "light"}
      className="group/sky relative isolate overflow-hidden"
    >
      <SkyBackground />

      <div className="mx-auto max-w-7xl px-5 pb-16 pt-16 text-center sm:px-8 sm:pb-24 sm:pt-24 lg:px-10 lg:pt-28">
        <div className="mx-auto max-w-5xl">
          <div
            data-reveal="badge"
            className={cn(
              "flex flex-wrap items-center justify-center gap-2",
              REVEAL
            )}
          >
            <p
              className={cn(
                "inline-flex items-center gap-2 rounded-full bg-white/55 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] ring-1 ring-white/70 backdrop-blur group-data-[tone=light]/sky:bg-[#0a2a6b]/25 group-data-[tone=light]/sky:ring-white/25 sm:text-[0.8rem]",
                NAVY,
                LIGHT_TEXT
              )}
            >
              <span aria-hidden className="size-2 rounded-full bg-secondary" />
              {BRAND.fullName}
            </p>
            <AtmosphereSwitch
              mode={mode}
              atmosphere={atmosphere}
              onChange={setMode}
            />
            <WeatherButton weather={weather} />
          </div>

          <h1
            id="hero-heading"
            data-reveal="headline"
            className={cn(
              "mt-6 text-[2.5rem] font-semibold leading-[1.06] tracking-[-0.035em] sm:text-[3.4rem] lg:text-[4.1rem] xl:text-[4.6rem]",
              NAVY,
              LIGHT_TEXT,
              REVEAL
            )}
          >
            {HEADLINE.map((line, li) => (
              <span key={li} className="block">
                {line.map((word, wi) => (
                  <Fragment key={word}>
                    {/* Mask: the word slides up from behind this edge. The
                        padding/negative margin keep descenders unclipped. */}
                    <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
                      <span data-word className="inline-block will-change-transform">
                        {word}
                      </span>
                    </span>
                    {wi < line.length - 1 && " "}
                  </Fragment>
                ))}
                {li < HEADLINE.length - 1 && " "}
              </span>
            ))}
          </h1>

          <p
            data-reveal="text"
            className={cn(
              "mx-auto mt-6 max-w-2xl text-base leading-7 text-ink/75 transition-colors duration-700 group-data-[tone=light]/sky:text-white/90 group-data-[tone=light]/sky:[text-shadow:0_1px_14px_rgba(1,50,120,0.35)] sm:text-xl sm:leading-8",
              REVEAL
            )}
          >
            We build software, protect your systems and help your organization
            grow with technology.
          </p>

          <div
            data-reveal="cta"
            className={cn(
              "mt-9 flex flex-wrap items-center justify-center gap-3",
              REVEAL
            )}
          >
            {/* GSAP moves these plain wrappers, not the buttons themselves,
                so the buttons' own hover transitions can't drag the motion. */}
            <span data-cta-item className="inline-flex">
            <Button
              render={<Link href={PRIMARY_CTA.href} />}
              nativeButton={false}
              className="group h-12 gap-2.5 rounded-full bg-accent px-7 text-base font-semibold text-white shadow-lg shadow-ink/20 duration-500 hover:bg-primary focus-visible:ring-primary/50 group-data-[tone=light]/sky:bg-white group-data-[tone=light]/sky:text-ink group-data-[tone=light]/sky:hover:bg-secondary sm:h-14 sm:px-8 sm:text-lg"
            >
              {PRIMARY_CTA.label}
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform group-hover:translate-x-1 sm:size-5"
              />
            </Button>
            </span>

            <span data-cta-item className="inline-flex">
            <Button
              render={<Link href={SECONDARY_CTA.href} />}
              nativeButton={false}
              variant="outline"
              className={cn(
                "h-12 gap-2.5 rounded-full border-white/70 bg-white/45 px-7 text-base font-semibold backdrop-blur duration-500 hover:bg-white/80 hover:text-primary group-data-[tone=light]/sky:border-white/50 group-data-[tone=light]/sky:bg-[#0a3d8f]/30 group-data-[tone=light]/sky:text-white group-data-[tone=light]/sky:hover:bg-[#0a3d8f]/45 group-data-[tone=light]/sky:hover:text-white sm:h-14 sm:px-8 sm:text-lg",
                NAVY
              )}
            >
              <LayoutGrid aria-hidden className="size-4 sm:size-5" />
              {SECONDARY_CTA.label}
            </Button>
            </span>
          </div>
        </div>

        <ShowcasePhoto />
      </div>
    </section>
  );
}

/* ================= Atmosphere switch ================= */

function AtmosphereSwitch({
  mode,
  atmosphere,
  onChange,
}: {
  mode: AtmosphereMode;
  atmosphere: Atmosphere;
  onChange: (next: AtmosphereMode) => void;
}) {
  const iconRef = useRef<SVGSVGElement>(null);
  const index = MODES.findIndex((m) => m.id === mode);
  const current = MODES[index];
  const next = MODES[(index + 1) % MODES.length];
  const Icon = current.icon;
  // In Auto, show which sky the clock picked, e.g. "Auto · Night".
  const label =
    mode === "auto" ? `Auto · ${LABELS[atmosphere]}` : current.label;

  function cycle() {
    onChange(next.id);
    if (iconRef.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(
        iconRef.current,
        { rotate: 0 },
        { rotate: 360, duration: 0.8, ease: "power3.inOut" }
      );
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={cycle}
        aria-label={
          next.id === "auto"
            ? "Change atmosphere to Auto (follows your local time)"
            : `Change atmosphere to ${next.label}`
        }
        className={cn(
          "inline-flex items-center gap-2 rounded-full bg-white/35 px-4 py-1.5 text-xs font-semibold ring-1 ring-white/60 backdrop-blur transition hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary group-data-[tone=light]/sky:bg-[#0a2a6b]/25 group-data-[tone=light]/sky:ring-white/25 group-data-[tone=light]/sky:hover:bg-[#0a2a6b]/40 sm:text-[0.8rem]",
          NAVY,
          LIGHT_TEXT
        )}
      >
        <RefreshCw ref={iconRef} aria-hidden className="size-3.5" />
        Change Atmosphere
        <span className="inline-flex items-center gap-1 rounded-full bg-white/50 px-2 py-0.5 text-[0.7rem] group-data-[tone=light]/sky:bg-white/15">
          <Icon aria-hidden className="size-3" />
          {label}
        </span>
      </button>
      <span className="sr-only" aria-live="polite">
        {label} atmosphere
      </span>
    </>
  );
}

/* ================= Showcase photo ================= */

function ShowcasePhoto() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const slideCount = SHOWCASE_SLIDES.length;

  useEffect(() => {
    if (paused || slideCount < 2) return;
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % slideCount);
    }, 5500);
    return () => window.clearInterval(id);
  }, [paused, slideCount]);

  return (
    <div
      data-reveal="photo"
      className={cn(
        "mx-auto mt-14 max-w-6xl [perspective:1100px] sm:mt-20",
        REVEAL
      )}
    >
      <div
        data-hero-photo
        className="relative origin-top rounded-[1.75rem] bg-white/55 p-2 shadow-[0_40px_80px_-30px_color-mix(in_oklab,var(--ink)_45%,transparent)] ring-1 ring-white/80 backdrop-blur-sm will-change-transform motion-safe:[transform:rotateX(14deg)_scale(0.9)_translateY(-2%)] sm:p-2.5 dark:bg-card/60 dark:ring-white/10"
      >
        <div
          className="relative overflow-hidden rounded-[1.35rem]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <div className="relative aspect-[4/3] w-full sm:aspect-[16/8.5]">
            {SHOWCASE_SLIDES.map((slide, i) => (
              <Image
                key={slide.src.src}
                src={slide.src}
                alt={slide.alt}
                placeholder="blur"
                fill
                sizes="(min-width: 1280px) 1152px, 100vw"
                className={cn(
                  "object-cover object-center transition-opacity duration-700 ease-out motion-reduce:transition-none",
                  i === active ? "opacity-100" : "opacity-0"
                )}
                priority={i === 0}
              />
            ))}
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-ink/60 via-ink/25 to-transparent"
          />

          <div
            data-hero-dots
            className="absolute inset-x-0 bottom-0 flex justify-center pb-4 pt-10 sm:pb-5"
            role="tablist"
            aria-label="Showcase images"
          >
            <ul className="inline-flex items-center gap-2 rounded-full bg-ink/25 px-3 py-2 ring-1 ring-white/20 backdrop-blur-md">
              {SHOWCASE_SLIDES.map((slide, i) => {
                const selected = i === active;
                return (
                  <li key={slide.src.src}>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-label={`Show image ${i + 1} of ${slideCount}`}
                      onClick={() => setActive(i)}
                      className={cn(
                        "block rounded-full transition-all duration-500 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
                        selected
                          ? "h-2.5 w-9 bg-primary shadow-[0_0_14px_color-mix(in_oklab,var(--color-primary)_55%,transparent)]"
                          : "size-2.5 bg-white/55 hover:bg-white/85"
                      )}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= Sky background ================= */

function SkyBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Day sky: Fluxbase's vivid blue (#0171E3 → #56A3FB → #ACCCEA),
          melting into white at the bottom so it flows into the page */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#0171e3_0%,#56a3fb_38%,#acccea_64%,#e9f1fa_84%,#ffffff_96%)]" />
      {/* Dawn and night skies crossfade over the day sky */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#6f83c9_0%,#9fb2e0_26%,#cfe0a6_56%,#e9f3c9_76%,#ffffff_100%)] opacity-0 transition-opacity duration-1000 ease-out group-data-[atmosphere=dawn]/sky:opacity-100 motion-reduce:transition-none" />
      <div className="hero-night-sky absolute inset-0 bg-[linear-gradient(180deg,#070f2b_0%,#13235a_24%,#2c418f_48%,#6f84c8_72%,#dfe5f5_90%,#ffffff_100%)] opacity-0 transition-opacity duration-1000 ease-out group-data-[atmosphere=night]/sky:opacity-100 motion-reduce:transition-none" />

      {/* Dark mode: melt the sky into the dark page instead of into white */}
      <div className="absolute inset-x-0 bottom-0 hidden h-[42%] bg-linear-to-b from-transparent via-background/70 to-background dark:block" />

      {/* Film grain over every sky, so the gradients never look flat or band */}
      <div
        className="absolute inset-0 opacity-[0.14] mix-blend-overlay"
        style={{ backgroundImage: GRAIN, backgroundSize: "180px 180px" }}
      />

      {/* Star dots: faint by day, bright at night, hidden behind bad weather */}
      <div className={cn("absolute inset-0", HIDE_IN_BAD_WEATHER)}>
      <div className="absolute inset-0 opacity-30 transition-opacity duration-1000 group-data-[atmosphere=dawn]/sky:opacity-45 group-data-[atmosphere=night]/sky:opacity-100">
        {STARS.map((s, i) => (
          <span
            key={i}
            data-star
            className="absolute rounded-full bg-white"
            style={{ left: s.left, top: s.top, width: s.size, height: s.size }}
          />
        ))}
      </div>

      {/* Shooting stars: a few by day, more at night */}
      {SHOOTING_STARS.map((s, i) => (
        <div
          key={i}
          className={cn(
            "absolute transition-opacity duration-1000",
            s.night &&
              "opacity-0 group-data-[atmosphere=night]/sky:opacity-100"
          )}
          style={{ left: s.left, top: s.top }}
        >
          <span
            data-shooting-star
            className="block h-px w-28 rotate-[22deg] bg-linear-to-r from-transparent via-white/70 to-white opacity-0 sm:w-36"
          />
        </div>
      ))}
      </div>

      {/* Slow-drifting colour blobs that keep the sky alive */}
      <div
        data-hero-blob
        className="absolute -left-[10%] top-[4%] size-[36rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_22%,transparent),transparent)] blur-2xl"
      />
      <div
        data-hero-blob
        className="absolute -right-[12%] top-[18%] size-[34rem] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.7),transparent)] blur-2xl"
      />
      <div
        data-hero-blob
        className="absolute bottom-[8%] left-[25%] size-[40rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--secondary)_22%,transparent),transparent)] blur-3xl"
      />

      {/* Clouds on both sides, dimmed into a lavender haze at night */}
      <div className="absolute inset-0 transition-opacity duration-1000 group-data-[atmosphere=dawn]/sky:opacity-90 group-data-[atmosphere=night]/sky:opacity-45">
        <CloudBank
          data-hero-cloud="left"
          className="-left-24 top-[14%] w-[18rem] opacity-70 sm:-left-20 sm:w-[24rem] sm:opacity-95 lg:top-[18%] lg:w-[28rem]"
        />
        <CloudBank
          data-hero-cloud="right"
          className="-right-24 top-[22%] w-[18rem] -scale-x-100 opacity-70 sm:-right-20 sm:w-[24rem] sm:opacity-95 lg:top-[16%] lg:w-[28rem]"
        />
      </div>

      <WeatherLayers />
    </div>
  );
}

/* ================= Live weather layers ================= */

/**
 * Only visible when live weather is on (data-weather on the section):
 * an overcast veil, extra cloud cover, rain, snow and lightning.
 * GSAP animates the rain, snow and lightning (see useHeroMotion).
 */
function WeatherLayers() {
  return (
    <>
      {/* Overcast veil: greys the sky, heavier for rain and storms */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(58,72,98,0.75)_0%,rgba(96,110,138,0.55)_45%,rgba(140,152,175,0.25)_75%,transparent_100%)] opacity-0 transition-opacity duration-1000 group-data-[weather=cloudy]/sky:opacity-45 group-data-[weather=rain]/sky:opacity-80 group-data-[weather=snow]/sky:opacity-50 group-data-[weather=storm]/sky:opacity-100" />

      {/* Extra cloud cover across the top */}
      <div className="absolute inset-0 opacity-0 transition-opacity duration-1000 group-data-[weather=cloudy]/sky:opacity-90 group-data-[weather=rain]/sky:opacity-75 group-data-[weather=snow]/sky:opacity-80 group-data-[weather=storm]/sky:opacity-60">
        <CloudBank
          data-hero-cloud="left"
          className="left-[14%] -top-[16%] w-[22rem] sm:w-[30rem] lg:w-[34rem]"
        />
        <CloudBank
          data-hero-cloud="right"
          className="right-[8%] -top-[13%] w-[20rem] -scale-x-100 sm:w-[28rem] lg:w-[30rem]"
        />
      </div>

      {/* Rain: two layers at different sizes and speeds for depth */}
      <div className="absolute inset-0 opacity-0 transition-opacity duration-1000 group-data-[weather=rain]/sky:opacity-100 group-data-[weather=storm]/sky:opacity-100">
        <div
          data-precip="90"
          className="absolute inset-0"
          style={{ backgroundImage: RAIN, backgroundSize: "90px 90px" }}
        />
        <div
          data-precip="140"
          className="absolute inset-0 opacity-60"
          style={{ backgroundImage: RAIN, backgroundSize: "140px 140px" }}
        />
      </div>

      {/* Snow */}
      <div className="absolute inset-0 opacity-0 transition-opacity duration-1000 group-data-[weather=snow]/sky:opacity-100">
        <div
          data-snow="120"
          className="absolute inset-0"
          style={{ backgroundImage: SNOW, backgroundSize: "120px 120px" }}
        />
      </div>

      {/* Lightning: occasional soft flashes during storms */}
      <div className="absolute inset-0 opacity-0 group-data-[weather=storm]/sky:opacity-100">
        <div data-lightning className="absolute inset-0 bg-white opacity-0" />
      </div>
    </>
  );
}

/* ================= Live weather (opt-in) ================= */

type WeatherState =
  | { status: "off" | "locating" | "error"; data: null }
  | { status: "on"; data: HeroWeather };

const WEATHER_OPT_IN_KEY = "itqaan-hero-weather";

/**
 * Visitor's live weather. Nothing happens until the visitor clicks
 * "Use my weather"; only then does the browser ask for location. The opt-in
 * is remembered in this browser, and on later visits the weather loads
 * silently only if location permission is still granted.
 */
function useVisitorWeather() {
  const [state, setState] = useState<WeatherState>({ status: "off", data: null });

  const load = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setState({ status: "error", data: null });
      return;
    }
    setState((s) => (s.status === "on" ? s : { status: "locating", data: null }));
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          // Rounded to ~10 km before it leaves the browser.
          const lat = coords.latitude.toFixed(1);
          const lon = coords.longitude.toFixed(1);
          const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}`);
          if (!res.ok) throw new Error(String(res.status));
          setState({ status: "on", data: (await res.json()) as HeroWeather });
          try {
            localStorage.setItem(WEATHER_OPT_IN_KEY, "on");
          } catch {}
        } catch {
          setState({ status: "error", data: null });
        }
      },
      () => {
        setState({ status: "error", data: null });
        try {
          localStorage.removeItem(WEATHER_OPT_IN_KEY);
        } catch {}
      },
      { enableHighAccuracy: false, maximumAge: 30 * 60_000, timeout: 10_000 }
    );
  }, []);

  const turnOff = useCallback(() => {
    setState({ status: "off", data: null });
    try {
      localStorage.removeItem(WEATHER_OPT_IN_KEY);
    } catch {}
  }, []);

  // Returning visitor who opted in before: reload silently, never re-prompt.
  useEffect(() => {
    let cancelled = false;
    try {
      if (localStorage.getItem(WEATHER_OPT_IN_KEY) !== "on") return;
    } catch {
      return;
    }
    navigator.permissions
      ?.query({ name: "geolocation" })
      .then((p) => {
        if (!cancelled && p.state === "granted") load();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [load]);

  // Refresh every 15 minutes while it's on.
  useEffect(() => {
    if (state.status !== "on") return;
    const id = window.setInterval(load, 15 * 60_000);
    return () => window.clearInterval(id);
  }, [state.status, load]);

  return { ...state, load, turnOff };
}

const CONDITIONS: Record<WeatherCondition, { label: string; icon: LucideIcon }> = {
  clear: { label: "Clear", icon: Sun },
  cloudy: { label: "Cloudy", icon: Cloud },
  rain: { label: "Rain", icon: CloudRain },
  storm: { label: "Storm", icon: CloudLightning },
  snow: { label: "Snow", icon: CloudSnow },
};

function WeatherButton({
  weather,
}: {
  weather: ReturnType<typeof useVisitorWeather>;
}) {
  let Icon: LucideIcon = CloudSun;
  let text = "Use my weather";
  let label = "Show the live weather where you are (asks for your location)";

  if (weather.status === "locating") {
    Icon = LoaderCircle;
    text = "Finding your weather…";
    label = text;
  } else if (weather.status === "error") {
    Icon = CloudOff;
    text = "Weather unavailable · retry";
    label = "Live weather unavailable. Try again";
  } else if (weather.status === "on") {
    const c = CONDITIONS[weather.data.condition];
    const isClearNight = weather.data.condition === "clear" && !weather.data.isDay;
    Icon = isClearNight ? Moon : c.icon;
    text = `${c.label} · ${weather.data.temperature}°C`;
    label = `Live weather on: ${c.label}, ${weather.data.temperature}°C. Turn off live weather`;
  }

  return (
    <>
      <button
        type="button"
        onClick={weather.status === "on" ? weather.turnOff : weather.load}
        disabled={weather.status === "locating"}
        aria-label={label}
        aria-pressed={weather.status === "on"}
        className={cn(
          "inline-flex items-center gap-2 rounded-full bg-white/35 px-4 py-1.5 text-xs font-semibold ring-1 ring-white/60 backdrop-blur transition hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait group-data-[tone=light]/sky:bg-[#0a2a6b]/25 group-data-[tone=light]/sky:ring-white/25 group-data-[tone=light]/sky:hover:bg-[#0a2a6b]/40 sm:text-[0.8rem]",
          weather.status === "on" &&
            "ring-secondary/80 group-data-[tone=light]/sky:ring-secondary/70",
          NAVY,
          LIGHT_TEXT
        )}
      >
        <Icon
          aria-hidden
          className={cn(
            "size-3.5",
            weather.status === "locating" && "animate-spin motion-reduce:animate-none"
          )}
        />
        {text}
      </button>
      <span className="sr-only" aria-live="polite">
        {weather.status === "on" ? `Live weather: ${text}` : ""}
      </span>
    </>
  );
}

/** Puffy cloud built from soft, overlapping white shapes. */
function CloudBank({
  className,
  ...rest
}: { className?: string } & Record<`data-${string}`, string>) {
  return (
    <div className={cn("absolute aspect-[2/1.1]", className)} {...rest}>
      {/* Soft body: wide, flat ellipses so the cloud reads as vapour, not bubbles */}
      <div className="absolute inset-0 blur-[14px]">
        <Puff className="left-[0%] top-[46%] h-[44%] w-[70%]" />
        <Puff className="left-[30%] top-[40%] h-[50%] w-[70%]" />
        <Puff className="left-[16%] top-[22%] h-[46%] w-[42%]" />
        <Puff className="left-[40%] top-[10%] h-[52%] w-[40%]" />
        <Puff className="left-[62%] top-[26%] h-[40%] w-[34%]" />
      </div>
      {/* Crisper highlights on top give the billowing edge */}
      <div className="absolute inset-0 blur-[5px]">
        <Puff tone="light" className="left-[22%] top-[26%] h-[30%] w-[26%]" />
        <Puff tone="light" className="left-[44%] top-[14%] h-[34%] w-[26%]" />
        <Puff tone="light" className="left-[64%] top-[32%] h-[24%] w-[20%]" />
      </div>
    </div>
  );
}

function Puff({
  className,
  tone = "body",
}: {
  className: string;
  tone?: "body" | "light";
}) {
  return (
    <span
      className={cn(
        "absolute rounded-[50%]",
        tone === "body"
          ? "bg-[radial-gradient(ellipse_at_45%_35%,rgba(255,255,255,0.98)_0%,rgba(250,252,255,0.9)_45%,rgba(222,231,248,0.6)_75%,rgba(214,224,242,0)_100%)]"
          : "bg-[radial-gradient(ellipse_at_40%_30%,#ffffff_0%,rgba(255,255,255,0.8)_55%,rgba(255,255,255,0)_100%)]",
        className
      )}
    />
  );
}

/* ================= GSAP motion ================= */

/**
 * - Photo starts tilted back and flattens as the page scrolls (scrubbed).
 * - Clouds drift gently and move with a soft parallax on scroll.
 * - Background blobs drift slowly so the sky blends over time.
 * All of it is skipped for users who prefer reduced motion.
 */
function useHeroMotion(rootRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root);

      // Entrance. If the CSS safety net already revealed the content (JS
      // arrived late), skip it rather than hiding and replaying.
      const badge = q("[data-reveal=badge]")[0];
      const alreadyVisible =
        !!badge && getComputedStyle(badge).opacity === "1";
      gsap.set(q("[data-reveal]"), { animation: "none" });

      if (!alreadyVisible) {
        // Explicit start AND end values (fromTo), so the result never depends
        // on reading an element's current, possibly mid-animation, state.
        const done = { clearProps: "transform,opacity,filter" };
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .fromTo(
            q("[data-reveal=badge]"),
            { y: 18, opacity: 0, filter: "blur(6px)" },
            { y: 0, opacity: 1, filter: "blur(0px)", duration: 1, ...done }
          )
          .fromTo(
            q("[data-word]"),
            { yPercent: 115, rotate: 4, opacity: 0 },
            {
              yPercent: 0,
              rotate: 0,
              opacity: 1,
              duration: 1.25,
              stagger: 0.075,
              ...done,
            },
            "-=0.75"
          )
          .fromTo(
            q("[data-reveal=text]"),
            { y: 24, opacity: 0, filter: "blur(10px)" },
            { y: 0, opacity: 1, filter: "blur(0px)", duration: 1.2, ...done },
            "-=0.95"
          )
          .fromTo(
            q("[data-cta-item]"),
            { y: 22, opacity: 0, scale: 0.95 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 1.1,
              stagger: 0.12,
              ...done,
            },
            "-=0.95"
          )
          .fromTo(
            q("[data-reveal=photo]"),
            { y: 90, opacity: 0 },
            { y: 0, opacity: 1, duration: 1.7, ...done },
            "-=0.85"
          )
          .fromTo(
            q("[data-hero-dots]"),
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.85, ease: "power3.out", ...done },
            "-=1"
          );
      }

      // Photo: tilted -> flat, tied to the first part of the scroll.
      gsap.fromTo(
        q("[data-hero-photo]"),
        { ...PHOTO_TILT },
        {
          rotateX: 0,
          scale: 1,
          yPercent: 0,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 0.55)}`,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        }
      );

      // Clouds: ambient drift plus scroll parallax.
      q("[data-hero-cloud]").forEach((cloud, i) => {
        const dir = cloud.dataset.heroCloud === "left" ? 1 : -1;
        gsap.to(cloud, {
          x: 28 * dir,
          y: i % 2 ? 10 : -10,
          duration: 9 + i * 2,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
        gsap.to(cloud, {
          yPercent: -35,
          xPercent: -12 * dir,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      // Background blobs: slow 12–20s drift.
      q("[data-hero-blob]").forEach((blob, i) => {
        gsap.to(blob, {
          xPercent: [18, -16, 12][i] ?? 10,
          yPercent: [12, 16, -14][i] ?? 10,
          scale: [1.12, 0.92, 1.1][i] ?? 1.05,
          duration: [16, 18, 14][i] ?? 16,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      });

      // Stars: each twinkles on its own slow, random rhythm.
      q("[data-star]").forEach((star) => {
        gsap.fromTo(
          star,
          { opacity: gsap.utils.random(0.35, 0.9) },
          {
            opacity: gsap.utils.random(0.05, 0.3),
            duration: gsap.utils.random(1.6, 3.6),
            delay: gsap.utils.random(0, 3),
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          }
        );
      });

      // Shooting stars: streak along their 22° angle, then wait a random
      // 3–8s before the next one, so the sky never feels mechanical.
      const angle = (22 * Math.PI) / 180;
      q("[data-shooting-star]").forEach((streak) => {
        const distance = gsap.utils.random(260, 420);
        gsap
          .timeline({
            repeat: -1,
            delay: gsap.utils.random(0.5, 6),
            repeatDelay: gsap.utils.random(3, 8),
          })
          .fromTo(
            streak,
            { x: 0, y: 0, opacity: 0 },
            {
              x: Math.cos(angle) * distance,
              y: Math.sin(angle) * distance,
              duration: 1.1,
              ease: "power2.in",
            }
          )
          .to(streak, { opacity: 1, duration: 0.25, ease: "none" }, 0)
          .to(streak, { opacity: 0, duration: 0.35, ease: "none" }, 0.75);
      });

      // Weather (only visible when live weather is on). Each layer moves by
      // exactly one tile height per loop, so the repeat is seamless.
      q("[data-precip]").forEach((layer) => {
        const tile = Number(layer.dataset.precip);
        gsap.fromTo(
          layer,
          { backgroundPosition: "0px 0px" },
          {
            backgroundPosition: `0px ${tile}px`,
            duration: tile / 260,
            ease: "none",
            repeat: -1,
          }
        );
      });
      q("[data-snow]").forEach((layer) => {
        const tile = Number(layer.dataset.snow);
        gsap.fromTo(
          layer,
          { backgroundPosition: "0px 0px" },
          {
            backgroundPosition: `0px ${tile}px`,
            duration: tile / 22,
            ease: "none",
            repeat: -1,
          }
        );
      });
      q("[data-lightning]").forEach((flash) => {
        gsap
          .timeline({ repeat: -1, repeatDelay: gsap.utils.random(4, 9), delay: 2 })
          .to(flash, { opacity: 0.5, duration: 0.05, ease: "none" })
          .to(flash, { opacity: 0, duration: 0.12 })
          .to(flash, { opacity: 0.3, duration: 0.05, ease: "none" }, "+=0.08")
          .to(flash, { opacity: 0, duration: 0.45, ease: "power2.out" });
      });
    });

    return () => mm.revert();
  }, [rootRef]);
}
