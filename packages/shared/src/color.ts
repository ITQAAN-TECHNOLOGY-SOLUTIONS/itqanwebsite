import { z } from "zod";

import { INK } from "./brand.ts";

/** `#RRGGBB`, case-insensitive on input, stored upper-case. */
export const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;

export const hexColorSchema = z
  .string()
  .trim()
  .regex(HEX_COLOR_PATTERN, "Use a 6-digit hex colour such as #425AA8")
  .transform((value) => value.toUpperCase());


/** WCAG 2.x minimum contrast ratios. */
export const WCAG_AA = {
  normalText: 4.5,
  largeText: 3,
  uiComponent: 3,
} as const;

export function hexToRgb(hex: string): [number, number, number] {
  if (!HEX_COLOR_PATTERN.test(hex)) throw new Error(`Invalid hex colour: ${hex}`);
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** WCAG relative luminance (0 = black, 1 = white). */
export function relativeLuminance(hex: string): number {
  const channel = (value: number) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = hexToRgb(hex).map(channel) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two colours, from 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Text colour for a background: whichever of white or dark ink gives the
 * higher contrast. Used to compute the "on brand colour" text colours when
 * an administrator changes a brand colour.
 */
export function readableForeground(background: string, light = "#FFFFFF", dark: string = INK): string {
  return contrastRatio(background, light) >= contrastRatio(background, dark) ? light : dark;
}
