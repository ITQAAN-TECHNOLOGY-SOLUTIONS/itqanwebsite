import { z } from "zod";

import { PUBLISH_STATUSES, productAccentSchema, slugSchema, type ProductImage } from "./products.ts";

const idSchema = z.string().regex(/^[a-z0-9]{10,40}$/, "Invalid id");
const text = (max: number, label = "This field") =>
  z.string().trim().min(1, `${label} is required`).max(max, `Keep it under ${max} characters`);
const optionalText = (max: number) => z.string().trim().max(max, `Keep it under ${max} characters`);

// ── Article blocks ─────────────────────────────────────────────────────────
// An article body is a list of simple blocks (no HTML), so posts always look
// consistent and can't carry scripts or broken markup.

const listItems = z
  .array(text(500, "List item"))
  .min(1, "Add at least one item")
  .max(30, "At most 30 items");

export const articleBlockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("p"), text: text(3000, "Paragraph") }),
  z.object({ type: z.literal("h2"), text: text(160, "Heading") }),
  z.object({ type: z.literal("h3"), text: text(160, "Subheading") }),
  z.object({ type: z.literal("ul"), items: listItems }),
  z.object({ type: z.literal("ol"), items: listItems }),
  z.object({ type: z.literal("quote"), text: text(600, "Quote") }),
  z.object({ type: z.literal("image"), mediaId: idSchema, caption: optionalText(200).default("") }),
]);
export type ArticleBlockInput = z.input<typeof articleBlockSchema>;
export type ArticleBlock = z.output<typeof articleBlockSchema>;

/** Words in an article, for the reading time (about 220 words a minute). */
export function readingMinutes(blocks: readonly ArticleBlock[]): number {
  const words = blocks
    .map((b) => ("text" in b ? b.text : "items" in b ? b.items.join(" ") : b.caption))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

// ── Categories ────────────────────────────────────────────────────────────

/** POST/PUT /api/admin/blog-categories. Colour: a brand token or #RRGGBB (D6). */
export const blogCategoryInputSchema = z.object({
  name: text(40, "Name"),
  slug: slugSchema,
  color: productAccentSchema,
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});
export type BlogCategoryInput = z.input<typeof blogCategoryInputSchema>;

export type BlogCategory = {
  id: string;
  name: string;
  slug: string;
  color: string;
  sortOrder: number;
  postCount: number;
};

// ── Posts ─────────────────────────────────────────────────────────────────

/**
 * POST/PUT /api/admin/blog-posts. A PUBLISHED post with a future
 * `publishedAt` is scheduled: it appears on the website at that time.
 */
export const blogPostInputSchema = z
  .object({
    title: text(140, "Title"),
    slug: slugSchema,
    excerpt: text(300, "Excerpt"),
    categoryId: idSchema.nullable().default(null),
    authorName: text(80, "Author name").default("ITQAAN Team"),
    authorRole: optionalText(80).default("Technology Solutions"),
    coverMediaId: idSchema.nullable().default(null),
    featured: z.boolean().default(false),
    status: z.enum(PUBLISH_STATUSES).default("DRAFT"),
    /** Publication date and time (ISO). Empty when publishing means "now". */
    publishedAt: z.iso.datetime({ offset: true }).nullable().default(null),
    body: z.array(articleBlockSchema).max(200, "At most 200 blocks").default([]),
    seoTitle: optionalText(70).default(""),
    seoDescription: optionalText(170).default(""),
  })
  .superRefine((p, ctx) => {
    if (p.status !== "PUBLISHED") return;
    if (!p.coverMediaId) ctx.addIssue({ code: "custom", path: ["coverMediaId"], message: "Choose a cover image before publishing" });
    if (p.body.length === 0) ctx.addIssue({ code: "custom", path: ["body"], message: "Write the article before publishing" });
  });
export type BlogPostInput = z.input<typeof blogPostInputSchema>;
export type BlogPostData = z.output<typeof blogPostInputSchema>;

/** GET /api/admin/blog-posts */
export const blogPostListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum([...PUBLISH_STATUSES, "SCHEDULED"]).optional(),
  categoryId: idSchema.optional(),
});

export type BlogPost = Omit<BlogPostData, "coverMediaId" | "publishedAt"> & {
  id: string;
  category: Pick<BlogCategory, "id" | "name" | "slug" | "color"> | null;
  cover: ProductImage | null;
  /** Images used in image blocks, by media id. */
  images: Record<string, ProductImage>;
  publishedAt: string | null;
  /** Published with a future date. */
  scheduled: boolean;
  readingMinutes: number;
  createdAt: string;
  updatedAt: string;
  updatedBy: { name: string } | null;
};

/** Posts in lists (no body). */
export type BlogPostSummary = Omit<BlogPost, "body" | "images" | "seoTitle" | "seoDescription">;

/** GET /api/blog/posts */
export type BlogPostListResponse = {
  items: BlogPostSummary[];
  /** When the next scheduled post goes live, so the website can refresh then. */
  nextScheduledAt: string | null;
};
