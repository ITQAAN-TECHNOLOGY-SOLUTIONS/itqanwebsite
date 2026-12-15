import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import SkyBackdrop from "@/components/blog/SkyBackdrop";
import ProductVisual from "@/components/products/ProductVisual";
import SampleBadge from "@/components/products/SampleBadge";
import RevealOnScroll from "@/components/services/RevealOnScroll";
import { SectionButton, SectionIntro } from "@/components/home/SectionIntro";
import { ProductIcon } from "@/lib/product-icons";
import { getProducts } from "@/lib/products";

/** Homepage "Our Products": a card per published product. */
export default async function HomeProducts() {
  const products = await getProducts();
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="home-products-heading" className="relative isolate py-20 sm:py-28">
      <SkyBackdrop rising />
      <RevealOnScroll>
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <SectionIntro
            id="home-products-heading"
            eyebrow="Our products"
            title="Ready-made systems,"
            highlight="coming soon"
            text="School Management, Clinic Management and Inventory & POS: systems we set up for you. Request a demo."
          />

          <ul className="mt-12 grid gap-6 sm:mt-16 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => {
                            return (
                <li key={product.slug} data-reveal className="flex">
                  <Link
                    href={`/products/${product.slug}`}
                    className="group/prod flex w-full flex-col overflow-hidden rounded-[1.75rem] bg-card ring-1 ring-foreground/8 transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_color-mix(in_oklab,var(--ink)_45%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none"
                  >
                    {/* Screen on a soft tint of the product colour */}
                    <div
                      className="relative px-6 pt-6"
                      style={{ background: `linear-gradient(180deg, color-mix(in oklab, ${product.accent} 14%, var(--card)), var(--card))` }}
                    >
                      <ProductVisual
                        product={product}
                        className="rounded-b-none shadow-[0_20px_40px_-24px_color-mix(in_oklab,var(--ink)_50%,transparent)] transition-transform duration-500 group-hover/prod:-translate-y-1 motion-reduce:transition-none"
                      />
                    </div>
                    <div className="flex flex-1 flex-col border-t border-foreground/8 p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                          style={{ backgroundColor: product.accent, color: product.accentForeground }}
                        >
                          <ProductIcon name={product.icon} aria-hidden className="size-3.5" />
                          {product.category}
                        </span>
                        {product.status && (
                          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-foreground/65">
                            {product.status}
                          </span>
                        )}
                        {product.sample && <SampleBadge />}
                      </div>
                      <h3 className="mt-4 flex items-start justify-between gap-3 text-xl font-semibold tracking-tight text-foreground transition group-hover/prod:text-primary">
                        {product.name}
                        <ArrowUpRight
                          aria-hidden
                          className="mt-1 size-5 shrink-0 text-foreground/30 transition group-hover/prod:-translate-y-0.5 group-hover/prod:translate-x-0.5 group-hover/prod:text-primary"
                        />
                      </h3>
                      <p className="mt-2 text-[0.95rem] leading-7 text-foreground/65">{product.tagline[0]}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          <SectionButton href="/products">Explore All Products</SectionButton>
        </div>
      </RevealOnScroll>
    </section>
  );
}
