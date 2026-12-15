import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CircleCheck, Plus } from "lucide-react";

import CtaBand from "@/components/services/CtaBand";
import NotchedCard from "@/components/services/NotchedCard";
import PageBanner from "@/components/services/PageBanner";
import RevealOnScroll from "@/components/services/RevealOnScroll";
import ServiceSidebar from "@/components/services/ServiceSidebar";
import { titleFor } from "@/lib/brand";
import { HOW_WE_WORK } from "@/lib/company";
import { ALL_SERVICES, getService } from "@/lib/services";

/** Every service page is generated at build time from lib/services.ts. */
export function generateStaticParams() {
  return ALL_SERVICES.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return { title: "Service not found | ITQAN" };
  return {
    title: titleFor(service.title),
    description: service.summary,
  };
}

const LIME_INK = "text-secondary-ink";

/**
 * Reading `params` happens inside <Suspense> so navigation between services
 * stays instant (required pattern with Cache Components + Partial
 * Prefetching). Every slug is prerendered, so direct visits get full HTML.
 */
export default function ServicePage({ params }: PageProps<"/services/[slug]">) {
  return (
    <Suspense fallback={<BannerPlaceholder />}>
      <ServiceContent params={params} />
    </Suspense>
  );
}

/** Same footprint as PageBanner, so nothing jumps when content arrives. */
function BannerPlaceholder() {
  return (
    <main className="bg-background">
      <div className="h-[22rem] bg-surface-subtle sm:h-[25rem]" />
    </main>
  );
}

async function ServiceContent({
  params,
}: Pick<PageProps<"/services/[slug]">, "params">) {
  const { slug } = await params;
  const service = getService(slug);
  // Unknown slugs 404 (Cache Components doesn't allow `dynamicParams`).
  if (!service) notFound();

  const { category } = service;
  const Icon = service.icon;
  const related = category.services.filter((s) => s.slug !== service.slug);

  return (
    <main className="bg-background">
      <PageBanner
        title={service.title}
        description={service.summary}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services" },
          { label: service.title },
        ]}
      />

      <RevealOnScroll>
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[18rem_1fr] lg:gap-14 lg:px-10">
          {/* Sidebar: collapsible on phones, sticky on desktop */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <details className="group/all rounded-[1.75rem] lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between rounded-2xl bg-muted px-5 py-4 font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                Browse all services
                <Plus aria-hidden className="size-4 transition-transform group-open/all:rotate-45" />
              </summary>
              <div className="mt-3">
                <ServiceSidebar current={service.slug} />
              </div>
            </details>
            <div className="hidden lg:block">
              <ServiceSidebar current={service.slug} />
            </div>
          </aside>

          <article className="min-w-0">
            {/* Overview */}
            <header data-reveal className="flex items-start gap-4">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-accent text-secondary">
                <Icon aria-hidden className="size-6" />
              </span>
              <div>
                <p className="text-sm font-medium text-foreground/60">{category.title}</p>
                <h2 className="mt-1 text-balance text-3xl font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-[2.6rem]">
                  {service.title}
                </h2>
              </div>
            </header>

            <div className="mt-6 space-y-4 text-base leading-8 text-foreground/75 sm:text-lg">
              <p data-reveal>{service.summary}</p>
            </div>

            {/* What's included */}
            <section
              data-reveal
              aria-labelledby="included-heading"
              className="mt-10 rounded-[1.75rem] bg-accent p-7 text-white sm:p-9"
            >
              <h3 id="included-heading" className="text-xl font-semibold sm:text-2xl">
                What we do
              </h3>
              <ul className="mt-6 grid gap-3.5 sm:grid-cols-2">
                {service.includes.map((item) => (
                  <li key={item} className="flex gap-3 text-[0.95rem] leading-6 text-white/85">
                    <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-secondary" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* How we work (the same for every service, lib/company.ts) */}
            <section aria-labelledby="process-heading" className="mt-16">
              <h3
                id="process-heading"
                data-reveal
                className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl"
              >
                How we <span className={LIME_INK}>work</span>
              </h3>
              <ol className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {HOW_WE_WORK.map((step, i) => (
                  <li
                    key={step.title}
                    data-reveal
                    className="relative rounded-[1.5rem] border border-foreground/8 bg-card p-6 shadow-[0_18px_40px_-28px_color-mix(in_oklab,var(--ink)_35%,transparent)]"
                  >
                    <span className="text-sm font-semibold text-foreground/40">
                      Step {String(i + 1).padStart(2, "0")}
                    </span>
                    <h4 className="mt-2 text-lg font-semibold text-foreground">{step.title}</h4>
                    <p className="mt-2 text-[0.95rem] leading-7 text-foreground/70">{step.text}</p>
                  </li>
                ))}
              </ol>
            </section>

            {/* FAQ */}
            <section aria-labelledby="faq-heading" className="mt-16">
              <h3
                id="faq-heading"
                data-reveal
                className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl"
              >
                Frequently asked questions
              </h3>
              <div className="mt-7 divide-y divide-foreground/10 border-y border-foreground/10">
                {service.faqs.map((faq) => (
                  <details key={faq.question} data-reveal className="group/faq">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left font-semibold text-foreground transition hover:text-primary focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                      {faq.question}
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted transition group-open/faq:rotate-45 group-open/faq:bg-secondary">
                        <Plus aria-hidden className="size-4" />
                      </span>
                    </summary>
                    <p className="pb-6 pr-12 text-[0.95rem] leading-7 text-foreground/70">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          </article>
        </div>

        {/* Related services in the same category */}
        {related.length > 0 && (
          <section
            aria-labelledby="related-heading"
            className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 sm:pt-28 lg:px-10"
          >
            <h2
              id="related-heading"
              data-reveal
              className="text-balance text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-[2.6rem]"
            >
              More {category.title.toLowerCase()} <span className={LIME_INK}>services</span>
            </h2>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((s) => (
                <li key={s.slug} data-reveal className="flex">
                  <NotchedCard
                    title={s.title}
                    description={s.summary}
                    icon={s.icon}
                    href={`/services/${s.slug}`}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="pt-20 sm:pt-28">
          <CtaBand
            title="Have a project in mind?"
            text="Tell us what you need. The first meeting is free, and then we send you a clear plan and price."
          />
        </div>
      </RevealOnScroll>
    </main>
  );
}
