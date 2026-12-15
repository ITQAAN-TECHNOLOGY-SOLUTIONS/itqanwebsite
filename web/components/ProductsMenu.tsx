"use client";

import { Package, Wrench } from "lucide-react";

import type { ProductIconName } from "@itqaan/shared";

import { MegaMenu, MobileMegaMenu, type MegaMenuConfig } from "@/components/MegaMenu";
import { useProductsNav } from "@/components/products/ProductsNavProvider";
import { PRODUCT_ICONS } from "@/lib/product-icons";
import type { ProductNavItem } from "@/lib/products";

/**
 * Products menu content, rendered by the same MegaMenu as Services: a
 * narrower panel (same spot under the navbar) listing the published products
 * (managed in Admin → Products).
 */
function productsMenu(products: ProductNavItem[]): MegaMenuConfig {
  return {
    href: "/products",
    widthClass: "w-[min(46rem,calc(100vw-2rem))]",
    columns: [
      {
        key: "products",
        title: "Our products",
        href: "/products",
        items: products.map((product) => ({
          key: product.slug,
          href: `/products/${product.slug}`,
          title: product.name,
          text: product.tagline,
          icon: PRODUCT_ICONS[product.icon as ProductIconName] ?? Package,
        })),
      },
    ],
    footer: {
      label: "View all products",
      href: "/products",
      note: `${products.length} ready-made ${products.length === 1 ? "system" : "systems"}`,
    },
    card: {
      icon: Wrench,
      eyebrow: "Custom build",
      title: "Need something tailored?",
      text: "We can adapt one of our products or build a system around how your organization works.",
      cta: { label: "Request a demo", href: "/contact?need=demo" },
    },
  };
}

export function ProductsMenu(props: { linkClassName: string; label: React.ReactNode }) {
  return <MegaMenu config={productsMenu(useProductsNav())} {...props} />;
}

export function MobileProductsMenu(props: { linkClassName: string; onNavigate: () => void }) {
  return <MobileMegaMenu config={productsMenu(useProductsNav())} label="Products" {...props} />;
}
