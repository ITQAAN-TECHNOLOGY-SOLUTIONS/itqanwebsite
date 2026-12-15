import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CONSULTATION_CTA } from "@/lib/brand";

/** Closing call to action used at the bottom of the services pages. */
export default function CtaBand({
  title = "Ready to start your next project?",
  text = "Tell us what you need and we'll get back to you with practical advice and a clear quote.",
  primary = CONSULTATION_CTA,
  secondary = { label: "Our services", href: "/services" },
}: {
  title?: string;
  text?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string } | null;
}) {
  return (
    <section className="px-5 pb-20 sm:px-8 sm:pb-28 lg:px-10">
      <div
        data-reveal
        className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-accent px-6 py-14 text-center text-white sm:px-12 sm:py-20"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 -z-10 size-[26rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--secondary)_28%,transparent),transparent)] blur-2xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-24 -z-10 size-[28rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_60%,transparent),transparent)] blur-2xl"
        />
        <h2 className="mx-auto max-w-3xl text-balance text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-5xl">
          {title}
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">
          {text}
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={primary.href}
            className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-secondary px-7 text-base font-semibold text-secondary-foreground transition hover:bg-[color-mix(in_oklab,var(--color-secondary),var(--ink)_8%)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary"
          >
            {primary.label}
            <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
          {secondary && (
            <Link
              href={secondary.href}
              className="inline-flex h-12 items-center rounded-full border border-white/30 px-7 text-base font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {secondary.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
