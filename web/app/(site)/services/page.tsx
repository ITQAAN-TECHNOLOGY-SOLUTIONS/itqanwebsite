import type { Metadata } from "next";

import CtaBand from "@/components/services/CtaBand";
import NotchedCard from "@/components/services/NotchedCard";
import PageBanner from "@/components/services/PageBanner";
import RevealOnScroll from "@/components/services/RevealOnScroll";
import { titleFor } from "@/lib/brand";
import { HOW_WE_WORK } from "@/lib/company";
import { ALL_SERVICES, SERVICE_CATEGORIES } from "@/lib/services";

export const metadata: Metadata = {
  title: titleFor("Services"),
  description:
    "14 technology services in 4 areas from ITQAN Technology Solution (ITS): software and applications, cybersecurity, data, cloud and AI, and IT consultancy and infrastructure.",
};

const LIME_INK = "text-secondary-ink";


export default function ServicesPage() {
  return (
    <main className="bg-background">
      <PageBanner
        title={
          <>
            Our Digital <span className="text-secondary-ink">Services</span>
          </>
        }
        description="Technology services for organizations in Somalia and the region."
        crumbs={[{ label: "Home", href: "/" }, { label: "Services" }]}
      />

      <RevealOnScroll>
        {/* Intro */}
        <section className="mx-auto max-w-7xl px-5 pt-16 sm:px-8 sm:pt-24 lg:px-10">
          <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
            <div data-reveal>
              <p className="flex items-center gap-2 text-sm font-medium text-foreground/70">
                <span aria-hidden className="size-2 rounded-full bg-secondary" />
                Our services
              </p>
              <h2 className="mt-4 text-balance text-[2.1rem] font-semibold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-5xl">
                {ALL_SERVICES.length} services in{" "}
                <span className={LIME_INK}>{SERVICE_CATEGORIES.length} areas</span>
              </h2>
            </div>
            <p
              data-reveal
              className="max-w-xl text-base leading-7 text-foreground/70 sm:text-lg sm:leading-8 lg:pb-2"
            >
              Software, cybersecurity, data and IT support from one team, planned
              around your goals and budget.
            </p>
          </div>

        </section>

        {/* One block per category */}
        {SERVICE_CATEGORIES.map((category, index) => (
          <section
            key={category.slug}
            id={category.slug}
            aria-labelledby={`${category.slug}-heading`}
            className="mx-auto max-w-7xl scroll-mt-28 px-5 pt-20 sm:px-8 sm:pt-28 lg:px-10"
          >
            <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
              <div data-reveal>
                <p className="flex items-center gap-2 text-sm font-medium text-foreground/70">
                  <span aria-hidden className="text-foreground/40">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span aria-hidden className="h-px w-6 bg-foreground/25" />
                  {category.title}
                </p>
                <h2
                  id={`${category.slug}-heading`}
                  className="mt-4 text-balance text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[2.6rem]"
                >
                  {category.title}
                </h2>
              </div>
              <p
                data-reveal
                className="max-w-xl text-base leading-7 text-foreground/70 sm:text-lg sm:leading-8 lg:pb-1"
              >
                {category.description}
              </p>
            </div>

            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {category.services.map((service, i) => (
                <li key={service.slug} data-reveal className="flex">
                  <NotchedCard
                    title={service.title}
                    description={service.summary}
                    icon={service.icon}
                    href={`/services/${service.slug}`}
                    featured={i === 0}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}

        {/* How we work (profile) */}
        <section aria-labelledby="how-heading" className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 sm:pt-28 lg:px-10">
          <h2 id="how-heading" data-reveal className="text-balance text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[2.6rem]">
            How we <span className={LIME_INK}>work</span>
          </h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {HOW_WE_WORK.map(({ icon: Icon, title, text }, i) => (
              <li key={title} data-reveal className="rounded-[1.5rem] bg-muted p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-secondary">
                  <Icon aria-hidden className="size-5" />
                </span>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-foreground/45">Step {i + 1}</p>
                <h3 className="mt-1 font-semibold text-foreground">{title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-foreground/70">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="pt-20 sm:pt-28">
          <CtaBand secondary={null} />
        </div>
      </RevealOnScroll>
    </main>
  );
}
