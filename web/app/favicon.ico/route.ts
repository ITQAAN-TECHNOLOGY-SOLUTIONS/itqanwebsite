import { brandIcons, getBrandSettings } from "@/lib/brand-settings";

/**
 * Browsers and crawlers that ask for /favicon.ico directly (without reading
 * the page's icon links) are sent to the current brand favicon.
 */
export async function GET(request: Request) {
  const { icon } = brandIcons(await getBrandSettings());
  return new Response(null, {
    status: 307,
    headers: { Location: new URL(icon[0].url, request.url).toString(), "Cache-Control": "public, max-age=3600" },
  });
}
