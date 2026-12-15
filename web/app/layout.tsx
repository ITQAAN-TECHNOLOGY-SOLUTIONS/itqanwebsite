import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";

import "./globals.css";
import { BrandProvider } from "@/components/brand/BrandProvider";
import ThemeScript from "@/components/theme/ThemeScript";
import { brandCss, brandIcons, getBrandSettings } from "@/lib/brand-settings";
import { siteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  return {
    // Makes relative links in search-engine and social previews absolute.
    metadataBase: new URL(siteUrl()),
    title: "ITQAN Technology Solution (ITS) | Building Digital Solutions. Securing the Future.",
    description:
      "ITQAN Technology Solution (ITS) is a technology and cybersecurity company in Mogadishu, Somalia. We build software, protect your systems and help your organization grow with technology.",
    // Browser-tab icon from Brand identity (cached; refreshed when it is saved).
    icons: brandIcons(await getBrandSettings()),
  };
}

/**
 * Root layout shared by the public website (app/(site)) and the admin
 * dashboard (app/admin): document shell, fonts, the theme script and the
 * saved brand identity (colours as CSS variables, logos for BrandLogo).
 * Each area adds its own chrome in its own layout.
 */
export default async function RootLayout({ children }: LayoutProps<"/">) {
  const brand = await getBrandSettings();
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", inter.variable, poppins.variable, "font-sans")}
      // The theme script sets the dark class and colour scheme before hydration.
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
        <style id="brand-colors">{brandCss(brand)}</style>
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <BrandProvider value={{ logo: brand.logo, logoDark: brand.logoDark }}>{children}</BrandProvider>
      </body>
    </html>
  );
}
