/**
 * Brand identity used by the logo, metadata and calls to action, from the
 * ITS Company Profile 2026 (docs/ITS - Website Pages and Content). Colours
 * are NOT here: they live in app/theme/brand.css (defaults) and
 * Admin → Brand identity.
 */
export const BRAND = {
  /** Wordmark shown next to the mark. */
  name: "Itqan",
  /** Full company name, used for alt text, metadata and the footer. */
  fullName: "ITQAN Technology Solution (ITS)",
  /** Legal name without the short form, e.g. for the copyright line. */
  legalName: "ITQAN Technology Solution",
  /** Short name used in running text ("Why choose ITS"). */
  shortName: "ITS",
  tagline: "Building Digital Solutions. Securing the Future.",
  /** Letter inside the compact mark. */
  markLetter: "I",
} as const;

/** The main button on every page ("Book a free consultation"). */
export const CONSULTATION_CTA = { label: "Book a free consultation", href: "/contact?need=consultation" } as const;

/** Page titles: "Services | ITQAN". */
export const titleFor = (page: string) => `${page} | ITQAN`;
