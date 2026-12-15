/**
 * Imports the starter blog posts (with their categories and cover photos)
 * into an empty blog, so the website shows what it showed before the blog
 * moved to the database. Does nothing if any post already exists.
 *
 *   npm run blog:import-samples -w @itqaan/api
 *
 * Cover photos are read from api/samples/blog-covers/ and uploaded to the
 * configured media storage (local disk in development, Supabase in production).
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { blogPostInputSchema } from "@itqaan/shared";

import { loadEnv } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { createPrisma } from "../lib/prisma.js";
import { MediaService } from "../media/media.service.js";
import { createStorage } from "../media/storage.js";
import { SAMPLE_BLOG_CATEGORIES, SAMPLE_POSTS } from "./sample-posts.js";

if (existsSync(".env")) process.loadEnvFile(".env");
const env = loadEnv();
if (!env.DATABASE_URL) {
  console.error("DATABASE_URL is not set (api/.env)");
  process.exit(1);
}

const db = createPrisma(env.DATABASE_URL, { poolMax: 1 });
const media = new MediaService(db, createStorage(env), createLogger({ ...env, LOG_LEVEL: "warn" }));
const COVERS = resolve("samples", "blog-covers");

try {
  const existing = await db.blogPost.count();
  if (existing > 0) {
    console.log(`Skipped: the blog already has ${existing} post(s).`);
  } else {
    const author = await db.user.findFirst({ where: { role: "ADMIN" }, orderBy: { createdAt: "asc" }, select: { id: true } });
    if (!author) throw new Error("Create an administrator first (npm run user:create)");

    const categoryIds = new Map<string, string>();
    for (const c of SAMPLE_BLOG_CATEGORIES) {
      const row = await db.blogCategory.upsert({ where: { slug: c.slug }, create: c, update: {} });
      categoryIds.set(c.name, row.id);
    }

    for (const sample of SAMPLE_POSTS) {
      // Same validation and image processing as the dashboard.
      const cover = await media.upload(
        { buffer: readFileSync(resolve(COVERS, sample.cover)), originalName: sample.cover },
        { altText: sample.coverAlt, purpose: "CONTENT", userId: author.id }
      );
      const data = blogPostInputSchema.parse({
        title: sample.title,
        slug: sample.slug,
        excerpt: sample.excerpt,
        categoryId: categoryIds.get(sample.category),
        coverMediaId: cover.id,
        featured: Boolean(sample.featured),
        status: "PUBLISHED",
        publishedAt: `${sample.date}T08:00:00.000Z`,
        body: sample.body,
      });
      await db.blogPost.create({ data: { ...data, publishedAt: new Date(data.publishedAt!), body: data.body, updatedById: author.id } });
      console.log(`  ✓ ${sample.title}`);
    }
    console.log(`Imported ${SAMPLE_POSTS.length} starter posts in ${SAMPLE_BLOG_CATEGORIES.length} categories.`);
  }
} finally {
  await db.$disconnect();
}
