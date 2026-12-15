import { Suspense, type CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight, Plus } from "lucide-react";

import SkyBackdrop from "@/components/blog/SkyBackdrop";
import CtaBand from "@/components/services/CtaBand";
import RevealOnScroll from "@/components/services/RevealOnScroll";
import { ProductIcon } from "@/lib/product-icons";
import { getProductModule, getProducts } from "@/lib/products";

/**
 * Published modules are pre-rendered at build time; modules published later
 * render on their first visit. Cache Components needs at least one entry, so
 * an empty catalogue yields a placeholder that renders the 404 page.
 */
export async function generateStaticParams() {
  const params = (await getProducts()).flatMap((p) => p.modules.map((m) => ({ slug: p.slug, module: m.slug })));
  return params.length > 0 ? params : [{ slug: "__no-products__", module: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]/[module]">): Promise<Metadata> {
  const { slug, module: moduleSlug } = await params;
  const found = await getProductModule(slug, moduleSlug);
  if (!found) return { title: "Module not found | ITQAN" };
  const { product, module: m } = found;
  return {
    title: m.seoTitle || `${m.name} | ${product.name} | ITQAN`,
    description: m.seoDescription || m.summary,
    openGraph: m.cover ? { images: [{ url: m.cover.url, width: m.cover.width, height: m.cover.height }] } : undefined,
  };
}

export default function ModulePage({ params }: PageProps<"/products/[slug]/[module]">) {
  return (
    <Suspense fallback={<div className="h-[32rem] bg-surface-subtle" />}>
      <ModuleContent params={params} />
    </Suspense>
  );
}

async function ModuleContent({ params }: Pick<PageProps<"/products/[slug]/[module]">, "params">) {
  const { slug, module: moduleSlug } = await params;
  const found = await getProductModule(slug, moduleSlug);
  if (!found) notFound();
  const { product, module: m } = found;
  const accent = { "--product-accent": product.accent, "--product-accent-foreground": product.accentForeground } as CSSProperties;
  const siblings = product.modules.filter((x) => x.slug !== m.slug);
  const productHref = `/products/${product.slug}`;

  return (
    <main className="overflow-x-clip bg-background" style={accent}>
      <RevealOnScroll>
        {/* Hero */}
        <section className="relative isolate overflow-hidden px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
          <SkyBackdrop />
          <div className="mx-auto max-w-5xl">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-sm text-foreground/60">
                <li>
                  <Link href="/products" className="transition hover:text-primary">
                    Products
                  </Link>
                </li>
                <ChevronRight aria-hidden className="size-3.5" />
                <li>
                  <Link href={productHref} className="transition hover:text-primary">
                    {product.name}
                  </Link>
                </li>
                <ChevronRight aria-hidden className="size-3.5" />
                <li aria-current="page" className="font-medium text-foreground">
                  {m.name}
                </li>
              </ol>
            </nav>

            <div className="mt-10 text-center">
              <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[var(--product-accent)] text-[var(--product-accent-foreground)] shadow-lg shadow-ink/10">
                <ProductIcon name={m.icon} aria-hidden className="size-7" />
              </span>
              <p className="mt-5 text-sm font-semibold uppercase tracking-[0.16em] text-foreground/55">
                A module of the{" "}
                <Link href={productHref} className="text-primary hover:underline">
                  {product.name}
                </Link>
              </p>
              <h1 className="mx-auto mt-3 max-w-3xl text-balance text-[2.3rem] font-semibold leading-[1.08] tracking-[-0.035em] text-foreground sm:text-5xl lg:text-6xl">
                {m.name}
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-foreground/70 sm:text-lg sm:leading-8">{m.summary}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  href="/contact?need=demo"
                  className="group inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 text-base font-semibold text-accent-foreground shadow-lg shadow-ink/20 transition hover:bg-primary hover:text-primary-foreground"
                >
                  Request a demo
                  <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href={productHref}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-card px-7 text-base font-semibold text-foreground ring-1 ring-foreground/15 transition hover:ring-foreground/40"
                >
                  <ArrowLeft aria-hidden className="size-4" />
                  {product.name}
                </Link>
              </div>
            </div>

            {m.cover && (
              <div data-reveal className="mx-auto mt-14 max-w-4xl overflow-hidden rounded-[1.25rem] bg-card shadow-[0_40px_80px_-40px_color-mix(in_oklab,var(--ink)_55%,transparent)] ring-1 ring-foreground/10">
                <Image
                  src={m.cover.url}
                  alt={m.cover.altText || `${m.name} screen`}
                  width={m.cover.width}
                  height={m.cover.height}
                  sizes="(min-width: 1024px) 56rem, 100vw"
                  priority
                  unoptimized={!m.cover.optimize}
                  placeholder={m.cover.blurDataUrl ? "blur" : "empty"}
                  blurDataURL={m.cover.blurDataUrl}
                  className="h-auto w-full"
                />
              </div>
            )}
          </div>
        </section>

        {/* Description */}
        <section className="mx-auto max-w-3xl px-5 pt-4 sm:px-8">
          <p data-reveal className="whitespace-pre-line text-lg leading-8 text-foreground/80">
            {m.description}
          </p>
        </section>

        {/* Features */}
        {m.features.length > 0 && (
          <section aria-labelledby="module-features" className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 sm:pt-20">
            <h2 id="module-features" data-reveal className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              What it <span className="text-primary">does</span>
            </h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {m.features.map((f) => (
                <li key={f.title} data-reveal className="rounded-[1.5rem] bg-muted p-6">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--product-accent)] text-[var(--product-accent-foreground)]">
                    <ProductIcon name={f.icon} aria-hidden className="size-5" />
                  </span>
                  <h3 className="mt-4 font-semibold text-foreground">{f.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-foreground/65">{f.text}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Screenshots */}
        {m.screenshots.length > 0 && (
          <section aria-labelledby="module-screens" className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 sm:pt-20">
            <h2 id="module-screens" data-reveal className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              See it <span className="text-primary">in action</span>
            </h2>
            <ul className="mt-8 grid gap-6 md:grid-cols-2">
              {m.screenshots.map((shot) => (
                <li key={shot.mediaId} data-reveal>
                  <figure className="m-0">
                    <div className="overflow-hidden rounded-[1.25rem] bg-card ring-1 ring-foreground/10">
                      <Image
                        src={shot.url}
                        alt={shot.altText || shot.caption || `${m.name} screen`}
                        width={shot.width}
                        height={shot.height}
                        sizes="(min-width: 768px) 36rem, 100vw"
                        unoptimized={!shot.optimize}
                        placeholder={shot.blurDataUrl ? "blur" : "empty"}
                        blurDataURL={shot.blurDataUrl}
                        className="h-auto w-full"
                      />
                    </div>
                    {shot.caption && <figcaption className="mt-3 text-sm text-foreground/65">{shot.caption}</figcaption>}
                  </figure>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* FAQs */}
        {m.faqs.length > 0 && (
          <section aria-labelledby="module-faq" className="mx-auto max-w-3xl px-5 pt-16 sm:px-8 sm:pt-20">
            <h2 id="module-faq" data-reveal className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              Questions about {m.name.toLowerCase()}
            </h2>
            <div className="mt-8 border-t border-foreground/10">
              {m.faqs.map((faq) => (
                <details key={faq.question} data-reveal className="group/faq border-b border-foreground/10">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left font-semibold text-foreground transition hover:text-primary [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted transition group-open/faq:rotate-45 group-open/faq:bg-secondary">
                      <Plus aria-hidden className="size-4" />
                    </span>
                  </summary>
                  <p className="pb-6 pr-12 text-[0.98rem] leading-7 text-foreground/70">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Other modules of the same product */}
        {siblings.length > 0 && (
          <section aria-labelledby="other-modules" className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 sm:pt-20">
            <h2 id="other-modules" data-reveal className="text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl">
              More modules in the {product.name}
            </h2>
            <ul className="mt-8 grid gap-5 md:grid-cols-2">
              {siblings.map((s) => (
                <li key={s.slug} data-reveal>
                  <Link
                    href={`${productHref}/${s.slug}`}
                    className="group/other flex items-center gap-5 rounded-[1.5rem] p-5 ring-1 ring-foreground/10 transition hover:shadow-[0_24px_50px_-30px_color-mix(in_oklab,var(--ink)_40%,transparent)] hover:ring-foreground/20"
                  >
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--product-accent)] text-[var(--product-accent-foreground)]">
                      <ProductIcon name={s.icon} aria-hidden className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-foreground group-hover/other:text-primary">{s.name}</span>
                      <span className="mt-0.5 block truncate text-sm text-foreground/60">{s.summary}</span>
                    </span>
                    <ArrowRight aria-hidden className="size-5 shrink-0 text-foreground/30 transition group-hover/other:translate-x-1 group-hover/other:text-primary" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="pt-20 sm:pt-28">
          <CtaBand
            title={`Add ${m.name.toLowerCase()} to your ${product.name.toLowerCase()}`}
            text="Book a demo and we'll show you how it fits your organization."
            primary={{ label: "Request a demo", href: "/contact?need=demo" }}
            secondary={{ label: `Back to ${product.name}`, href: productHref }}
          />
        </div>
      </RevealOnScroll>
    </main>
  );
}
