import { ImageResponse } from "next/og";

import { getBrandSettings } from "@/lib/brand-settings";

/** Sizes browsers ask for: the tab (32), home-screen icons (180 on Apple, 192/512 elsewhere). */
const SIZES = new Set([32, 180, 192, 512]);

/**
 * The browser-tab icon when no favicon is chosen in Admin → Brand identity:
 * the "I" badge from BrandMark, drawn in the saved Primary colour. Poppins
 * Bold's "I" is a plain upright bar, so it is drawn as one (no font needed).
 * GET /brand-icon?size=32
 */
export async function GET(request: Request) {
  const requested = Number(new URL(request.url).searchParams.get("size"));
  const size = SIZES.has(requested) ? requested : 32;
  const { colors, foregrounds } = await getBrandSettings();
  // Apple rounds home-screen icons itself, so those stay square.
  const radius = size === 180 ? 0 : Math.round(size * 0.22);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: colors.primary,
          borderRadius: radius,
        }}
      >
        <div style={{ width: Math.max(3, Math.round(size * 0.13)), height: Math.round(size * 0.5), background: foregrounds.primary, borderRadius: size * 0.02 }} />
      </div>
    ),
    {
      width: size,
      height: size,
      // The page links to this with ?v=<last save>, so a new colour is a new URL.
      headers: { "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" },
    }
  );
}
