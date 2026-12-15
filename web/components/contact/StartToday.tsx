import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function StartToday() {
  return (
    <section className="border-y border-primary/10 bg-gradient-to-r from-secondary/15 via-background to-primary/10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10 lg:py-12">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Start today
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground">
            Have a project in mind?
          </h2>
          <p className="mt-2 text-sm text-foreground/70">
            Tell us what you need. The first meeting is free.
          </p>
        </div>
        <Link
          href="#contact-form"
          className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          Book a free consultation
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </section>
  );
}
