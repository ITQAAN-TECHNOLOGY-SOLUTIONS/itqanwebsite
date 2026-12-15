import { z } from "zod";

import { BRAND_COLOR_DEFAULTS, type BrandColorKey } from "./brand.ts";
import { WCAG_AA, contrastRatio, hexColorSchema, readableForeground } from "./color.ts";

/** A logo chosen from the media library, as the website needs it. */
export type BrandLogoImage = { id: string; url: string; width: number; height: number; altText: string };

export type BrandColors = Record<BrandColorKey, string>;

/** GET /api/brand (public) and GET /api/admin/brand. */
export type BrandSettings = {
  colors: BrandColors;
  /** Readable text colour on each brand colour (white or ink), computed by the API. */
  foregrounds: BrandColors;
  /** Logo for light backgrounds; null = the drawn ITQAAN logo. */
  logo: BrandLogoImage | null;
  /** Optional logo for dark backgrounds (dark mode, navy panels). Falls back to `logo`. */
  logoDark: BrandLogoImage | null;
  /** Square browser-tab icon; null = the drawn "I" mark in the Primary colour. */
  favicon: BrandLogoImage | null;
  updatedAt: string | null;
  updatedBy: { name: string } | null;
};

/** PUT /api/admin/brand */
export const updateBrandSchema = z.object({
  colors: z.object({
    primary: hexColorSchema,
    secondary: hexColorSchema,
    accent: hexColorSchema,
  }),
  logoId: z.string().regex(/^[a-z0-9]{10,40}$/).nullable(),
  logoDarkId: z.string().regex(/^[a-z0-9]{10,40}$/).nullable(),
  /** Omitted = keep the current favicon. */
  faviconId: z.string().regex(/^[a-z0-9]{10,40}$/).nullable().optional(),
});
export type UpdateBrandInput = z.input<typeof updateBrandSchema>;

export function brandForegrounds(colors: BrandColors): BrandColors {
  return {
    primary: readableForeground(colors.primary),
    secondary: readableForeground(colors.secondary),
    accent: readableForeground(colors.accent),
  };
}

/** Settings used until an administrator saves their own (and if the API is unreachable). */
export function defaultBrandSettings(): BrandSettings {
  const colors = { ...BRAND_COLOR_DEFAULTS };
  return { colors, foregrounds: brandForegrounds(colors), logo: null, logoDark: null, favicon: null, updatedAt: null, updatedBy: null };
}

export type ContrastCheck = {
  key: BrandColorKey | "primaryText";
  label: string;
  ratio: number;
  /** "ok" ≥ 4.5:1 (all text); "large" ≥ 3:1 (large text and icons only); "low" below 3:1. */
  level: "ok" | "large" | "low";
  advice: string;
};

const level = (ratio: number): ContrastCheck["level"] =>
  ratio >= WCAG_AA.normalText ? "ok" : ratio >= WCAG_AA.largeText ? "large" : "low";

/**
 * Accessibility checks shown next to the colour pickers (WCAG 2.2 AA). They
 * advise rather than block: text on each colour automatically switches
 * between white and ink, so it always reaches at least about 4:1.
 */
export function checkBrandContrast(colors: BrandColors): ContrastCheck[] {
  const fg = brandForegrounds(colors);
  const onColor = (key: BrandColorKey, label: string): ContrastCheck => {
    const ratio = contrastRatio(colors[key], fg[key]);
    const r = level(ratio);
    return {
      key,
      label,
      ratio,
      level: r,
      advice:
        r === "ok"
          ? `${fg[key] === "#FFFFFF" ? "White" : "Dark"} text is easy to read on it.`
          : "Text on this colour is only readable at large sizes. Pick a slightly lighter or darker shade.",
    };
  };
  const linkRatio = contrastRatio(colors.primary, "#FFFFFF");
  const linkLevel = level(linkRatio);
  return [
    onColor("primary", "Text on Primary (buttons)"),
    onColor("secondary", "Text on Secondary (highlights)"),
    onColor("accent", "Text on Accent (dark panels)"),
    {
      key: "primaryText",
      label: "Primary as text on white (links, logo)",
      ratio: linkRatio,
      level: linkLevel,
      advice:
        linkLevel === "ok"
          ? "Links and headings in this colour are easy to read."
          : "Links in this colour are hard to read on white. A darker Primary works better.",
    },
  ];
}
