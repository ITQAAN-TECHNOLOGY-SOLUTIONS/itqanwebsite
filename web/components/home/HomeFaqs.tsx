import Link from "next/link";
import { ArrowRight, MessagesSquare, Plus } from "lucide-react";

import SkyBackdrop from "@/components/blog/SkyBackdrop";
import RevealOnScroll from "@/components/services/RevealOnScroll";
import { FAQ_GROUPS } from "@/lib/faqs";

const LIME_INK = "text-secondary-ink";

/** First question from each FAQ topic, so the homepage covers every area. */
/** 4 short questions: the first of each FAQ group. */
const HOME_FAQS = FAQ_GROUPS.map((group) => group.faqs[0]).filter(Boolean).slice(0, 4);

/**
 * Homepage FAQs: intro and contact prompt on the left (sticky on desktop),
 * accordion on the right. The full list lives on /faqs.
 */
export default function HomeFaqs() {
  return (
    <section aria-labelledby="home-faqs-heading" className="relative isolate py-20 sm:py-28">
      <SkyBackdrop rising />
      <RevealOnScroll>
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:px-10">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <p data-reveal className="flex items-center gap-2 text-sm font-medium text-foreground/70">
              <span aria-hidden className="size-2 rounded-full bg-secondary" />
              FAQs
            </p>
            <h2
              id="home-faqs-heading"
              data-reveal
              className="mt-4 text-balance text-[2.1rem] font-semibold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[3.4rem]"
            >
              Questions? <span className={LIME_INK}>We&apos;ve got answers</span>
            </h2>
            <p data-reveal className="mt-5 max-w-md text-base leading-7 text-foreground/70 sm:text-lg sm:leading-8">
              The things people ask us most about working with ITS. Can&apos;t
              find what you&apos;re looking for? We&apos;re happy to help.
            </p>

            <div data-reveal className="mt-8 flex max-w-md items-center gap-4 rounded-[1.5rem] bg-accent p-5 text-white">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-secondary ring-1 ring-white/15">
                <MessagesSquare aria-hidden className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Still have questions?</p>
                <p className="text-sm text-white/65">Talk to our team directly.</p>
              </div>
              <Link
                href="/contact"
                className="shrink-0 rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground transition hover:bg-[color-mix(in_oklab,var(--color-secondary),var(--ink)_8%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
              >
                Contact us
              </Link>
            </div>
          </div>

          <div>
            <div className="rounded-[1.75rem] bg-card px-6 ring-1 ring-foreground/8 sm:px-8">
              {HOME_FAQS.map((faq, i) => (
                <details
                  key={faq.question}
                  data-reveal
                  open={i === 0}
                  className="group/faq border-b border-foreground/10 last:border-b-0"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-left text-[1.05rem] font-semibold text-foreground transition hover:text-primary [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted transition group-open/faq:rotate-45 group-open/faq:bg-secondary">
                      <Plus aria-hidden className="size-4" />
                    </span>
                  </summary>
                  <p className="pb-6 pr-12 text-[0.98rem] leading-7 text-foreground/70">{faq.answer}</p>
                </details>
              ))}
            </div>
            <Link
              href="/faqs"
              data-reveal
              className="group/all mt-6 inline-flex items-center gap-2 font-semibold text-foreground transition hover:text-primary"
            >
              See all FAQs
              <ArrowRight aria-hidden className="size-4 transition-transform group-hover/all:translate-x-1" />
            </Link>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}
