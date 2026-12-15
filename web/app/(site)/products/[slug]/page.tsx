import { Suspense, type CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Plus } from "lucide-react";

import SkyBackdrop from "@/components/blog/SkyBackdrop";
import ProductSideNav from "@/components/products/ProductSideNav";
import FeatureSnippet from "@/components/products/FeatureSnippet";
import ProductVisual from "@/components/products/ProductVisual";
import SampleBadge from "@/components/products/SampleBadge";
import CtaBand from "@/components/services/CtaBand";
import RevealOnScroll from "@/components/services/RevealOnScroll";
import { cn } from "@/lib/utils";
import { ProductIcon } from "@/lib/product-icons";
import { getProduct, getProducts } from "@/lib/products";

/**
 * Published products are pre-rendered at build time; products published later
 * render on their first visit. Cache Components needs at least one entry, so
 * an empty catalogue yields a placeholder that renders the 404 page.
 */
export async function generateStaticParams() {
  const slugs = (await getProducts()).map((p) => ({ slug: p.slug }));
  return slugs.length > 0 ? slugs : [{ slug: "__no-products__" }];
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found | ITQAN" };
  return {
    title: product.seoTitle || `${product.name} | ITQAN`,
    description: product.seoDescription || product.description,
    openGraph: product.cover ? { images: [{ url: product.cover.url, width: product.cover.width, height: product.cover.height }] } : undefined,
  };
}

/** `params` read inside <Suspense> so moving between products stays instant. */
export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<div className="h-[32rem] bg-surface-subtle" />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "features", label: "Features" },
  { id: "how-it-works", label: "How it works" },
  { id: "faq", label: "FAQ" },
];

async function ProductContent({ params }: Pick<PageProps<"/products/[slug]">, "params">) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const accent = { "--product-accent": product.accent, "--product-accent-foreground": product.accentForeground } as CSSProperties;
  const others = (await getProducts()).filter((p) => p.slug !== product.slug);
  const sections = product.modules.length > 0 ? [...SECTIONS.slice(0, 2), { id: "modules", label: "Modules" }, ...SECTIONS.slice(2)] : SECTIONS;

  return (
    <main className="overflow-x-clip bg-background" style={accent}>
      {/* Phones/tablets: horizontal sticky product bar. On xl+ the vertical
          side nav (ProductSideNav) replaces it. */}
      <div className="sticky top-[94px] z-30 xl:hidden border-b border-foreground/8 bg-card/90 backdrop-blur-xl backdrop-saturate-[0.3]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <span className="flex min-w-0 items-center gap-2.5 font-semibold text-foreground">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[var(--product-accent)] text-[var(--product-accent-foreground)]">
              <ProductIcon name={product.icon} aria-hidden className="size-4" />
            </span>
            <span className="truncate">{product.name}</span>
          </span>
          <nav aria-label="Product sections" className="hidden items-center gap-1 md:flex">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-foreground/70 transition hover:bg-muted hover:text-foreground"
              >
                {s.label}
              </a>
            ))}
          </nav>
          <Link
            href="/contact?need=demo"
            className="shrink-0 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary"
          >
            Request a demo
          </Link>
        </div>
      </div>

      <ProductSideNav
        name={product.name}
        icon={<ProductIcon name={product.icon} aria-hidden className="size-5" />}
        accent={product.accent}
        accentForeground={product.accentForeground}
        sections={sections}
        hideWhenVisibleId="product-cta"
      />

      <RevealOnScroll>
        {/* Hero (xl:pr leaves room for the side nav) */}
        <section id="overview" className="relative isolate scroll-mt-40 overflow-hidden px-5 pb-16 pt-14 text-center sm:px-8 sm:pt-20 xl:pl-16 xl:pr-72">
          {/* Same panel background as the rest of the site: 2% navy, faint dots, thin green glow. */}
          <SkyBackdrop />
          <div className="flex flex-wrap items-center justify-center gap-2">
            {product.status && (
              <span className="rounded-full bg-[var(--product-accent)] px-3 py-1 text-xs font-semibold text-[var(--product-accent-foreground)]">
                {product.status}
              </span>
            )}
            {product.category && (
              <span className="rounded-full bg-card px-3 py-1 text-xs font-semibold text-foreground/70 ring-1 ring-foreground/10">
                {product.category}
              </span>
            )}
            {product.sample && <SampleBadge />}
          </div>
          <h1 className="mx-auto mt-6 max-w-4xl text-balance text-[2.3rem] font-semibold leading-[1.08] tracking-[-0.035em] sm:text-5xl lg:text-6xl">
            <span className="text-foreground">{product.tagline[0]}</span>{" "}
            <span className="text-primary">{product.tagline[1]}</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-foreground/70 sm:text-lg sm:leading-8">
            {product.description}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/contact?need=demo"
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 text-base font-semibold text-white shadow-lg shadow-ink/20 transition hover:bg-primary"
            >
              Request a demo
              <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#features"
              className="inline-flex h-12 items-center rounded-full bg-card px-7 text-base font-semibold text-foreground ring-1 ring-foreground/15 transition hover:ring-foreground/40"
            >
              See features
            </a>
          </div>
          <div data-reveal className="mx-auto mt-14 max-w-5xl">
            <ProductVisual product={product} priority sizes="(min-width: 1024px) 64rem, 100vw" />
          </div>
        </section>

        {/* Body sections; right padding on xl keeps them clear of the side nav. */}
        <div className="xl:pl-16 xl:pr-72">
        {/* Benefits row (Notion style) */}
        <section className="mx-auto grid max-w-6xl gap-8 px-5 pt-6 sm:grid-cols-3 sm:px-8">
          {product.benefits.map((b) => (
            <div key={b.title} data-reveal>
              <span aria-hidden className="block h-1 w-8 rounded-full bg-[var(--product-accent)]" />
              <h2 className="mt-4 text-lg font-semibold text-foreground">{b.title}</h2>
              <p className="mt-1.5 text-[0.95rem] leading-7 text-foreground/65">{b.text}</p>
            </div>
          ))}
        </section>

        {/* Features as split cards (Stripe style) */}
        <section id="features" aria-labelledby="features-heading" className="mx-auto max-w-6xl scroll-mt-40 px-5 pt-20 sm:px-8 sm:pt-28">
          <h2 id="features-heading" data-reveal className="max-w-2xl text-balance text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-5xl">
            Everything you need, <span className="text-primary">nothing you don&apos;t</span>
          </h2>
          <div className="mt-10 space-y-5">
            {product.features.map((f) => {
              return (
                <article
                  key={f.title}
                  data-reveal
                  className="grid overflow-hidden rounded-[1.75rem] ring-1 ring-foreground/10 md:grid-cols-2"
                >
                  <div className="flex flex-col justify-center p-7 sm:p-10">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-[var(--product-accent)] text-[var(--product-accent-foreground)]">
                      <ProductIcon name={f.icon} aria-hidden className="size-5" />
                    </span>
                    <h3 className="mt-5 text-xl font-semibold text-foreground sm:text-2xl">{f.title}</h3>
                    <p className="mt-3 text-base leading-7 text-foreground/70">{f.text}</p>
                  </div>
                  <div className="flex items-center justify-center bg-surface-subtle p-7 sm:p-10">
                    <FeatureSnippet kind={f.snippet} accent={product.accent} accentForeground={product.accentForeground} />
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Modules (sub-products, decision D4): each has its own page */}
        {product.modules.length > 0 && (
          <section id="modules" aria-labelledby="modules-heading" className="mx-auto max-w-6xl scroll-mt-40 px-5 pt-20 sm:px-8 sm:pt-24">
            <h2 id="modules-heading" data-reveal className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              Modules <span className="text-primary">you can add</span>
            </h2>
            <p data-reveal className="mt-3 max-w-2xl text-base leading-7 text-foreground/70">
              Start with what you need and add more as you grow.
            </p>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {product.modules.map((m) => (
                <li key={m.slug} data-reveal className="flex">
                  <Link
                    href={`/products/${product.slug}/${m.slug}`}
                    className="group/module flex w-full flex-col rounded-[1.5rem] bg-card p-6 ring-1 ring-foreground/10 transition hover:shadow-[0_24px_50px_-30px_color-mix(in_oklab,var(--ink)_40%,transparent)] hover:ring-foreground/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <span className="flex size-11 items-center justify-center rounded-xl bg-[var(--product-accent)] text-[var(--product-accent-foreground)]">
                      <ProductIcon name={m.icon} aria-hidden className="size-5" />
                    </span>
                    <span className="mt-4 text-lg font-semibold text-foreground group-hover/module:text-primary">{m.name}</span>
                    <span className="mt-1.5 flex-1 text-sm leading-6 text-foreground/65">{m.summary}</span>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                      Learn more
                      <ArrowRight aria-hidden className="size-4 transition-transform group-hover/module:translate-x-1" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Screenshots (uploaded in Admin → Products) */}
        {product.screenshots.length > 0 && (
          <section aria-labelledby="screens-heading" className="mx-auto max-w-6xl px-5 pt-20 sm:px-8 sm:pt-24">
            <h2 id="screens-heading" data-reveal className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              See it <span className="text-primary">in action</span>
            </h2>
            <ul className="mt-10 grid gap-6 md:grid-cols-2">
              {product.screenshots.map((shot) => (
                <li key={shot.mediaId} data-reveal>
                  <figure className="m-0">
                    <div className="overflow-hidden rounded-[1.25rem] bg-card ring-1 ring-foreground/10">
                      <Image
                        src={shot.url}
                        alt={shot.altText || shot.caption || `${product.name} screen`}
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

        {/* Who it's for */}
        <section className="mx-auto max-w-6xl px-5 pt-20 sm:px-8 sm:pt-24">
          <div data-reveal className="rounded-[1.75rem] bg-accent p-8 text-white sm:p-10">
            <h2 className="text-2xl font-semibold sm:text-3xl">Who it&apos;s for</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {product.sectors.map((s) => (
                <li key={s} className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium ring-1 ring-white/15">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" aria-labelledby="how-heading" className="mx-auto max-w-6xl scroll-mt-40 px-5 pt-20 sm:px-8 sm:pt-24">
          <h2 id="how-heading" data-reveal className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-5xl">
            Up and running, <span className="text-primary">step by step</span>
          </h2>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {product.steps.map((step, i) => (
              <li key={step.title} data-reveal className="rounded-[1.5rem] bg-muted p-6">
                <span className="flex size-9 items-center justify-center rounded-full bg-[var(--product-accent)] text-sm font-semibold text-[var(--product-accent-foreground)]">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-foreground/65">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-heading" className="mx-auto max-w-3xl scroll-mt-40 px-5 pt-20 sm:px-8 sm:pt-24">
          <h2 id="faq-heading" data-reveal className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
            Questions about {product.name.toLowerCase()}
          </h2>
          <div className="mt-8 border-t border-foreground/10">
            {product.faqs.map((faq) => (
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
          {product.service && (
            <p data-reveal className="mt-8 text-sm text-foreground/60">
              Built and supported by our{" "}
              <Link href={product.service.href} className="font-semibold text-primary hover:underline">
                {product.service.label}
              </Link>{" "}
              team.
            </p>
          )}
        </section>

        {/* Other products */}
        {others.length > 0 && (
          <section aria-labelledby="others-heading" className="mx-auto max-w-6xl px-5 pt-20 sm:px-8 sm:pt-24">
            <h2 id="others-heading" data-reveal className="text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl">
              Other products
            </h2>
            <ul className="mt-8 grid gap-5 md:grid-cols-2">
              {others.map((p) => {
                return (
                  <li key={p.slug} data-reveal>
                    <Link
                      href={`/products/${p.slug}`}
                      className="group/other flex items-center gap-5 rounded-[1.5rem] p-5 ring-1 ring-foreground/10 transition hover:shadow-[0_24px_50px_-30px_color-mix(in_oklab,var(--ink)_40%,transparent)] hover:ring-foreground/20"
                    >
                      <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl" style={{ backgroundColor: p.accent, color: p.accentForeground }}>
                        <ProductIcon name={p.icon} aria-hidden className="size-6" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-foreground group-hover/other:text-primary">{p.name}</span>
                        <span className="mt-0.5 block truncate text-sm text-foreground/60">{p.tagline[0]}</span>
                      </span>
                      <ArrowRight aria-hidden className={cn("size-5 shrink-0 text-foreground/30 transition group-hover/other:translate-x-1 group-hover/other:text-primary")} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        </div>

        <div id="product-cta" className="pt-20 sm:pt-28">
          <CtaBand
            title={`See the ${product.name.toLowerCase()} in action`}
            text="Book a demo and we'll show you how it fits your organization."
            primary={{ label: "Request a demo", href: "/contact?need=demo" }}
            secondary={{ label: "All Products", href: "/products" }}
          />
        </div>
      </RevealOnScroll>
    </main>
  );
}
