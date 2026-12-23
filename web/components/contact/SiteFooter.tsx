import Link from "next/link";
import { Mail, MapPin } from "lucide-react";

import BrandLogo from "@/components/brand/BrandLogo";
import { BRAND } from "@/lib/brand";
import { COMPANY, CONTACT } from "@/lib/company";
import { getProducts } from "@/lib/products";
import { SERVICE_CATEGORIES } from "@/lib/services";

const serviceLinks = [
  ...SERVICE_CATEGORIES.map((c) => ({ label: c.title, href: `/services#${c.slug}` })),
  { label: "All Services", href: "/services" },
];

const resourceLinks = [
  { label: "Blog", href: "/blog" },
  { label: "Help Center", href: "/help-center" },
  { label: "FAQs", href: "/faqs" },
  { label: "About", href: "/about" },
];

/** Product links come from the published products, so new products appear here automatically. */
export default async function SiteFooter() {
  const productLinks = [
    ...(await getProducts()).map((p) => ({ label: p.name, href: `/products/${p.slug}` })),
    { label: "All Products", href: "/products" },
  ];
  return (
    <footer className="bg-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_0.8fr_1fr] lg:gap-10 lg:px-10 lg:py-16">
        <div className="max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <BrandLogo />
          </Link>
          <p className="mt-5 text-sm leading-7 text-foreground/70">
            {COMPANY.whoWeAre} {BRAND.tagline}
          </p>
        </div>

        <FooterLinkGroup title="Services" links={serviceLinks} />
        <FooterLinkGroup title="Products" links={productLinks} />
        <FooterLinkGroup title="Resources" links={resourceLinks} />

        <div>
          <h2 className="font-display text-sm font-semibold text-foreground">
            Get in touch
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-foreground/70">
            <li>
              <a
                className="inline-flex items-center gap-2 transition hover:text-primary"
                href={`mailto:${CONTACT.email}`}
              >
                <Mail aria-hidden="true" className="size-4 text-primary" />
                {CONTACT.email}
              </a>
            </li>
            <li className="inline-flex items-start gap-2">
              <MapPin
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              HQ, Reef Tower, Shangaani, Mogadishu, Somalia
            </li>
            <li>
              <Link
                className="font-medium text-primary transition hover:text-primary/75"
                href="/contact"
              >
                Need support? Contact us
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-foreground/6">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 py-5 pl-5 pr-20 text-xs text-foreground/60 sm:pl-8 sm:pr-24 md:flex-row md:items-center md:justify-between lg:pl-10">
          <p>© 2026 {BRAND.legalName}. All rights reserved.</p>
          <div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              <li>
                <span>Privacy Policy</span>
              </li>
              <li>
                <span>Terms &amp; Conditions</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLinkGroup({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <h2 className="font-display text-sm font-semibold text-foreground">
        {title}
      </h2>
      <ul className="mt-4 space-y-3 text-sm text-foreground/70">
        {links.map(({ label, href }) => (
          <li key={label}>
            <Link className="transition hover:text-primary" href={href}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
