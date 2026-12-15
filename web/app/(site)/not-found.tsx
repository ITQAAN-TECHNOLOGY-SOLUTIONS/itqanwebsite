import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-[68vh] items-center overflow-hidden bg-surface-subtle px-5 py-14 text-foreground sm:px-8 sm:py-20">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -right-40 -top-52 size-[38rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--secondary)_19%,transparent),transparent)] blur-3xl" />
        <div className="absolute -bottom-56 -left-48 size-[36rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_12%,transparent),transparent)] blur-3xl" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 rounded-[2rem] border border-foreground/[0.07] bg-card/65 px-6 py-10 shadow-[0_32px_100px_-64px_color-mix(in_oklab,var(--ink)_35%,transparent)] backdrop-blur-sm sm:px-10 sm:py-14 lg:grid-cols-[1fr_0.9fr] lg:gap-8 lg:px-16 lg:py-16">
        <div className="max-w-xl">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-accent text-secondary shadow-[0_10px_24px_-12px_color-mix(in_oklab,var(--ink)_60%,transparent)]">
              <Compass aria-hidden className="size-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-foreground/45">
                ITQAN Technology Solution
              </p>
              <p className="mt-0.5 text-sm font-semibold text-foreground/75">
                Error 404
              </p>
            </div>
          </div>

          <h1 className="mt-8 text-balance text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.045em] sm:text-6xl">
            Page{" "}
            <span className="relative inline-block text-secondary">
              not found
              <span
                aria-hidden
                className="absolute -bottom-1 left-0 h-1 w-2/3 rounded-full bg-secondary/30"
              />
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-foreground/65 sm:text-lg sm:leading-8">
            Sorry, we can&apos;t find this page.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_color-mix(in_oklab,var(--ink)_75%,transparent)] transition hover:-translate-y-0.5 hover:bg-[color-mix(in_oklab,var(--accent),white_8%)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              <ArrowLeft aria-hidden className="size-4 transition-transform group-hover:-translate-x-0.5" />
              Go to home page
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-foreground/10 bg-card px-6 text-sm font-semibold text-foreground transition hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              Contact us
              <ArrowUpRight aria-hidden className="size-4" />
            </Link>
          </div>
        </div>

        <div
          aria-hidden
          className="relative mx-auto flex aspect-square w-full max-w-[25rem] items-center justify-center"
        >
          <div className="absolute inset-[8%] rounded-full border border-dashed border-foreground/10" />
          <div className="absolute inset-[17%] rounded-full border border-foreground/[0.07]" />
          <div className="absolute left-[16%] top-[20%] size-3 rounded-full bg-secondary shadow-[0_0_0_8px_color-mix(in_oklab,var(--secondary)_14%,transparent)]" />
          <div className="absolute bottom-[18%] right-[18%] size-2 rounded-full bg-primary shadow-[0_0_0_7px_color-mix(in_oklab,var(--primary)_10%,transparent)]" />

          <div className="relative flex aspect-square w-[68%] flex-col items-center justify-center rounded-[2rem] border border-card bg-card/90 shadow-[0_30px_70px_-30px_color-mix(in_oklab,var(--ink)_28%,transparent)] ring-1 ring-foreground/[0.05]">
            <div className="absolute inset-2 rounded-[1.55rem] border border-foreground/[0.04]" />
            <span className="relative text-[5.7rem] font-bold leading-none tracking-[-0.1em] text-foreground sm:text-[6.5rem]">
              4<span className="text-secondary">0</span>4
            </span>
            <span className="relative mt-3 rounded-full bg-muted px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-foreground/50">
              Page not found
            </span>
          </div>

          <span className="absolute right-[5%] top-[25%] rounded-full border border-foreground/[0.07] bg-card/90 px-3 py-2 text-xs font-semibold text-foreground/60 shadow-lg shadow-ink/[0.04]">
            Lost in space?
          </span>
          <span className="absolute bottom-[16%] left-[5%] size-3 rounded-full bg-foreground/10" />
        </div>
      </div>
    </main>
  );
}
