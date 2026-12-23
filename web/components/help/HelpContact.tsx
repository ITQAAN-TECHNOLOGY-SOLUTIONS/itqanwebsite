import Link from "next/link";
import { ArrowRight, Mail, MessagesSquare } from "lucide-react";

import { CONTACT } from "@/lib/company";

/** "Still need help?" box shown on the help home page and every article. */
export default function HelpContact({ compact = false }: { compact?: boolean }) {
  return (
    <section
      data-reveal
      aria-labelledby="still-need-help"
      className="relative isolate overflow-hidden rounded-[1.75rem] bg-card p-7 ring-1 ring-foreground/10 sm:p-9"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 -z-10 size-64 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--secondary)_22%,transparent),transparent)] blur-2xl"
      />
      <div className={compact ? "" : "sm:flex sm:items-center sm:justify-between sm:gap-8"}>
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-secondary">
            <MessagesSquare aria-hidden className="size-5" />
          </span>
          <div>
            <h2 id="still-need-help" className="text-xl font-semibold text-foreground sm:text-2xl">
              Still need help?
            </h2>
            <p className="mt-1.5 max-w-xl text-[0.95rem] leading-7 text-foreground/70">
              Our support team is happy to help. Tell us what&apos;s going on
              and we&apos;ll get back to you.
            </p>
          </div>
        </div>
        <div className={`mt-6 flex flex-wrap gap-3 ${compact ? "" : "sm:mt-0 sm:shrink-0"}`}>
          <Link
            href="/contact"
            className="group inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-white transition hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Contact support
            <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <a
            href={`mailto:${CONTACT.email}`}
            className="inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-foreground ring-1 ring-foreground/15 transition hover:ring-foreground/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Mail aria-hidden className="size-4" />
            Email us
          </a>
        </div>
      </div>
    </section>
  );
}
