import {
  brandForegrounds,
  defaultBrandSettings,
  type BrandLogoImage,
  type BrandSettings,
  type updateBrandSchema,
} from "@itqaan/shared";
import type { z } from "zod";

import type { PrismaClient } from "../generated/prisma/client.js";
import { HttpError } from "../lib/http-error.js";
import type { Logger } from "../lib/logger.js";
import type { MediaUsageCheck } from "../media/media.service.js";

const SETTINGS_ID = 1;
const logoSelect = { select: { id: true, url: true, width: true, height: true, altText: true } } as const;

type LogoRow = BrandLogoImage | null;

/** Favicons are shown at 16–180 px: (nearly) square, and at least this big. */
const FAVICON_MIN_SIZE = 48;
const FAVICON_MAX_ASPECT = 1.1;

/**
 * Brand identity: the three brand colours, the logos and the favicon. One row
 * (id 1); until an administrator saves, the approved defaults apply.
 */
export class BrandService {
  constructor(
    private readonly db: PrismaClient,
    private readonly logger: Logger
  ) {}

  async get(): Promise<BrandSettings> {
    const row = await this.db.brandSettings.findUnique({
      where: { id: SETTINGS_ID },
      include: { logo: logoSelect, logoDark: logoSelect, favicon: logoSelect, updatedBy: { select: { name: true } } },
    });
    if (!row) return defaultBrandSettings();
    const colors = { primary: row.primaryColor, secondary: row.secondaryColor, accent: row.accentColor };
    return {
      colors,
      foregrounds: brandForegrounds(colors),
      logo: row.logo as LogoRow,
      logoDark: row.logoDark as LogoRow,
      favicon: row.favicon as LogoRow,
      updatedAt: row.updatedAt.toISOString(),
      updatedBy: row.updatedBy,
    };
  }

  async update(input: z.output<typeof updateBrandSchema>, userId: string): Promise<BrandSettings> {
    await this.assertLogo(input.logoId, "logoId");
    await this.assertLogo(input.logoDarkId, "logoDarkId");
    await this.assertFavicon(input.faviconId);
    const data = {
      primaryColor: input.colors.primary,
      secondaryColor: input.colors.secondary,
      accentColor: input.colors.accent,
      logoId: input.logoId,
      logoDarkId: input.logoDarkId,
      // undefined (not sent) keeps the saved favicon.
      faviconId: input.faviconId,
      updatedById: userId,
    };
    await this.db.brandSettings.upsert({ where: { id: SETTINGS_ID }, create: { id: SETTINGS_ID, ...data }, update: data });
    this.logger.info(
      { userId, colors: input.colors, logoId: input.logoId, logoDarkId: input.logoDarkId, faviconId: input.faviconId },
      "Brand identity updated"
    );
    return this.get();
  }

  /** Logos must be existing media-library images uploaded as logos. */
  private async assertLogo(id: string | null, field: "logoId" | "logoDarkId") {
    if (!id) return;
    const media = await this.db.media.findUnique({ where: { id }, select: { purpose: true } });
    if (!media || media.purpose !== "LOGO") {
      throw HttpError.badRequest("Choose a logo from the media library", [
        { path: field, message: media ? "This image was not uploaded as a logo" : "Image not found" },
      ]);
    }
  }

  /** The favicon is a logo-library image that is (nearly) square and big enough to stay sharp. */
  private async assertFavicon(id: string | null | undefined) {
    if (!id) return;
    const media = await this.db.media.findUnique({ where: { id }, select: { purpose: true, width: true, height: true } });
    const fail = (message: string) => HttpError.badRequest("Choose a square icon for the favicon", [{ path: "faviconId", message }]);
    if (!media) throw fail("Image not found");
    if (media.purpose !== "LOGO") throw fail("This image was not uploaded as a logo");
    const short = Math.min(media.width, media.height);
    if (Math.max(media.width, media.height) > short * FAVICON_MAX_ASPECT) throw fail("The icon must be square");
    if (short < FAVICON_MIN_SIZE) throw fail(`The icon must be at least ${FAVICON_MIN_SIZE}×${FAVICON_MIN_SIZE} pixels`);
  }

  /** Lets the media library refuse to delete a logo or favicon that is in use. */
  readonly usageCheck: MediaUsageCheck = async (mediaId) => {
    const row = await this.db.brandSettings.findFirst({
      where: { OR: [{ logoId: mediaId }, { logoDarkId: mediaId }, { faviconId: mediaId }] },
      select: { logoId: true, logoDarkId: true, faviconId: true },
    });
    if (!row) return [];
    const uses: string[] = [];
    if (row.logoId === mediaId) uses.push("Brand identity: logo");
    if (row.logoDarkId === mediaId) uses.push("Brand identity: logo for dark backgrounds");
    if (row.faviconId === mediaId) uses.push("Brand identity: favicon");
    return uses;
  };
}
