import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import sharp from "sharp";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { BRAND_COLOR_DEFAULTS, type AuthSession, type BrandSettings, type MediaItem } from "@itqaan/shared";

import { createApp } from "../app.js";
import { hashPassword } from "../auth/password.js";
import { loadEnv } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { createPrisma } from "../lib/prisma.js";
import { LocalStorage } from "../media/storage.js";

if (!process.env.TEST_DATABASE_URL && existsSync(".env")) process.loadEnvFile(".env");
const TEST_DB = process.env.TEST_DATABASE_URL;
const PASSWORD = "correct horse battery staple";

describe.skipIf(!TEST_DB)("brand identity (integration, real database)", () => {
  const env = loadEnv({ NODE_ENV: "test", DATABASE_URL: TEST_DB, JWT_SECRET: "brand-test-secret-brand-test-secret-123" });
  const db = createPrisma(TEST_DB!);
  const dir = mkdtempSync(join(tmpdir(), "itqaan-brand-int-"));
  const app = createApp({ env, logger: createLogger(env), db, storage: new LocalStorage(dir, "http://localhost:4000") });
  const tokens: Record<"ADMIN" | "EDITOR", string> = { ADMIN: "", EDITOR: "" };
  const auth = (role: "ADMIN" | "EDITOR") => ({ Authorization: `Bearer ${tokens[role]}` });

  const NEW_COLORS = { primary: "#1f6feb", secondary: "#f2b705", accent: "#102a43" };
  const upload = async (purpose: "LOGO" | "CONTENT", size: { width: number; height: number } = { width: 2400, height: 600 }) => {
    const png = await sharp({ create: { ...size, channels: 4, background: "#425aa8" } }).png().toBuffer();
    const res = await request(app).post("/api/admin/media").set(auth("ADMIN")).attach("file", png, "logo.png").field("purpose", purpose).expect(201);
    return res.body.item as MediaItem;
  };

  beforeAll(() => {
    const normalise = (url: string | undefined) => url?.replace(/\?.*$/, "").toLowerCase();
    if (normalise(TEST_DB) === normalise(process.env.DATABASE_URL)) throw new Error("TEST_DATABASE_URL must differ from DATABASE_URL");
  });

  beforeEach(async () => {
    const [{ others }] = await db.$queryRaw<[{ others: bigint }]>`SELECT count(*) AS others FROM users WHERE email NOT LIKE '%@itqaan.test'`;
    if (others > 0n) throw new Error(`Refusing to wipe the test database: it contains ${others} non-test account(s)`);
    await db.$executeRawUnsafe('TRUNCATE TABLE "brand_settings", "media", "refresh_tokens", "users" CASCADE');
    for (const role of ["ADMIN", "EDITOR"] as const) {
      const email = `${role.toLowerCase()}@itqaan.test`;
      await db.user.create({ data: { name: `${role} Test`, email, role, passwordHash: await hashPassword(PASSWORD) } });
      tokens[role] = ((await request(app).post("/api/auth/login").send({ email, password: PASSWORD })).body as AuthSession).accessToken;
    }
  });

  afterAll(async () => {
    await db.$disconnect();
    rmSync(dir, { recursive: true, force: true });
  });

  it("serves the approved defaults publicly until an administrator saves", async () => {
    const res = await request(app).get("/api/brand").expect(200);
    const brand = res.body as BrandSettings;
    expect(brand.colors).toEqual(BRAND_COLOR_DEFAULTS);
    expect(brand.foregrounds).toEqual({ primary: "#FFFFFF", secondary: "#0E1B3D", accent: "#FFFFFF" });
    expect(brand.logo).toBeNull();
    expect(res.headers["cache-control"]).toContain("max-age=60");
  });

  it("lets only administrators read and change the settings", async () => {
    await request(app).get("/api/admin/brand").expect(401);
    await request(app).get("/api/admin/brand").set(auth("EDITOR")).expect(403);
    await request(app).put("/api/admin/brand").set(auth("EDITOR")).send({ colors: NEW_COLORS, logoId: null, logoDarkId: null }).expect(403);
    await request(app).get("/api/admin/brand").set(auth("ADMIN")).expect(200);
  });

  it("saves colours and logos, computes readable text colours and publishes them", async () => {
    const logo = await upload("LOGO");
    expect(Math.max(logo.width, logo.height)).toBe(1200); // logos are kept small
    const dark = await upload("LOGO");

    const saved = (
      await request(app).put("/api/admin/brand").set(auth("ADMIN")).send({ colors: NEW_COLORS, logoId: logo.id, logoDarkId: dark.id }).expect(200)
    ).body as BrandSettings;
    expect(saved.colors).toEqual({ primary: "#1F6FEB", secondary: "#F2B705", accent: "#102A43" });
    expect(saved.foregrounds).toEqual({ primary: "#FFFFFF", secondary: "#0E1B3D", accent: "#FFFFFF" });
    expect(saved.logo).toEqual({ id: logo.id, url: logo.url, width: logo.width, height: logo.height, altText: "" });
    expect(saved.logoDark?.id).toBe(dark.id);
    expect(saved.updatedBy).toEqual({ name: "ADMIN Test" });

    const pub = (await request(app).get("/api/brand").expect(200)).body as BrandSettings;
    expect(pub.colors).toEqual(saved.colors);
    expect(pub.logo?.url).toBe(logo.url);
  });

  it("refuses invalid colours and images that aren't logos", async () => {
    const bad = await request(app)
      .put("/api/admin/brand")
      .set(auth("ADMIN"))
      .send({ colors: { ...NEW_COLORS, primary: "blue; } body { display:none" }, logoId: null, logoDarkId: null })
      .expect(400);
    expect(bad.body.error.code).toBe("validation_error");

    const photo = await upload("CONTENT");
    const notLogo = await request(app).put("/api/admin/brand").set(auth("ADMIN")).send({ colors: NEW_COLORS, logoId: photo.id, logoDarkId: null }).expect(400);
    expect(notLogo.body.error.details[0]).toEqual({ path: "logoId", message: "This image was not uploaded as a logo" });
    await request(app).put("/api/admin/brand").set(auth("ADMIN")).send({ colors: NEW_COLORS, logoId: null, logoDarkId: "abcdefghijklmnop" }).expect(400);
    expect(await db.brandSettings.count()).toBe(0);
  });

  it("protects a logo in use from deletion until it is replaced", async () => {
    const logo = await upload("LOGO");
    await request(app).put("/api/admin/brand").set(auth("ADMIN")).send({ colors: NEW_COLORS, logoId: logo.id, logoDarkId: null }).expect(200);

    const blocked = await request(app).delete(`/api/admin/media/${logo.id}`).set(auth("ADMIN")).expect(409);
    expect(blocked.body.error.message).toContain("Brand identity: logo");
    const details = (await request(app).get(`/api/admin/media/${logo.id}`).set(auth("ADMIN"))).body;
    expect(details.usedBy).toEqual(["Brand identity: logo"]);

    await request(app).put("/api/admin/brand").set(auth("ADMIN")).send({ colors: NEW_COLORS, logoId: null, logoDarkId: null }).expect(200);
    await request(app).delete(`/api/admin/media/${logo.id}`).set(auth("ADMIN")).expect(204);
  });

  it("saves a square favicon, keeps it when not sent and protects it from deletion", async () => {
    const icon = await upload("LOGO", { width: 512, height: 512 });
    const saved = (
      await request(app).put("/api/admin/brand").set(auth("ADMIN")).send({ colors: NEW_COLORS, logoId: null, logoDarkId: null, faviconId: icon.id }).expect(200)
    ).body as BrandSettings;
    expect(saved.favicon).toEqual({ id: icon.id, url: icon.url, width: 512, height: 512, altText: "" });
    expect(((await request(app).get("/api/brand")).body as BrandSettings).favicon?.url).toBe(icon.url);

    // Older clients that don't send faviconId leave it unchanged.
    await request(app).put("/api/admin/brand").set(auth("ADMIN")).send({ colors: NEW_COLORS, logoId: null, logoDarkId: null }).expect(200);
    expect(((await request(app).get("/api/brand")).body as BrandSettings).favicon?.id).toBe(icon.id);

    const blocked = await request(app).delete(`/api/admin/media/${icon.id}`).set(auth("ADMIN")).expect(409);
    expect(blocked.body.error.message).toContain("Brand identity: favicon");

    await request(app).put("/api/admin/brand").set(auth("ADMIN")).send({ colors: NEW_COLORS, logoId: null, logoDarkId: null, faviconId: null }).expect(200);
    expect(((await request(app).get("/api/brand")).body as BrandSettings).favicon).toBeNull();
    await request(app).delete(`/api/admin/media/${icon.id}`).set(auth("ADMIN")).expect(204);
  });

  it("refuses favicons that are wide, too small or not logos", async () => {
    const put = (faviconId: string) =>
      request(app).put("/api/admin/brand").set(auth("ADMIN")).send({ colors: NEW_COLORS, logoId: null, logoDarkId: null, faviconId }).expect(400);
    const wide = await upload("LOGO");
    expect((await put(wide.id)).body.error.details[0]).toEqual({ path: "faviconId", message: "The icon must be square" });
    const tiny = await upload("LOGO", { width: 32, height: 32 });
    expect((await put(tiny.id)).body.error.details[0].message).toContain("at least 48");
    const photo = await upload("CONTENT", { width: 512, height: 512 });
    expect((await put(photo.id)).body.error.details[0].message).toBe("This image was not uploaded as a logo");
    expect(await db.brandSettings.count()).toBe(0);
  });

  it("keeps a single settings row however often it is saved", async () => {
    for (const primary of ["#111111", "#222222", "#333333"]) {
      await request(app).put("/api/admin/brand").set(auth("ADMIN")).send({ colors: { ...NEW_COLORS, primary }, logoId: null, logoDarkId: null }).expect(200);
    }
    expect(await db.brandSettings.count()).toBe(1);
    expect(((await request(app).get("/api/brand")).body as BrandSettings).colors.primary).toBe("#333333");
  });
});
