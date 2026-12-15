import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";

import { Author, BlogCta, CategoryPill, PostCard, PostCover } from "@/components/blog/BlogParts";
import SkyBackdrop from "@/components/blog/SkyBackdrop";
import RevealOnScroll from "@/components/services/RevealOnScroll";
import ArticleBody from "@/components/ArticleBody";
import { getPost, getPosts } from "@/lib/blog";

/** Every article is generated at build time from lib/blog.ts. */
/**
 * Live posts are pre-rendered at build time; posts published later render on
 * their first visit. Cache Components needs at least one entry, so an empty
 * blog yields a placeholder that renders the 404 page.
 */
export async function generateStaticParams() {
  const slugs = (await getPosts()).map((post) => ({ slug: post.slug }));
  return slugs.length > 0 ? slugs : [{ slug: "__no-posts__" }];
}

export async function generateMetadata({
  params,
}: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Article not found | ITQAN" };
  return {
    title: post.seoTitle || `${post.title} | ITQAN`,
    description: post.seoDescription || post.excerpt,
    openGraph: {
      type: "article",
      publishedTime: post.date,
      images: post.cover ? [{ url: post.cover.url, width: post.cover.width, height: post.cover.height, alt: post.cover.altText }] : undefined,
    },
  };
}

/**
 * `params` is read inside <Suspense> so navigation between articles stays
 * instant (Cache Components + Partial Prefetching), same as service pages.
 */
export default function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<div className="h-[28rem] bg-surface-subtle" />}>
      <Article params={params} />
    </Suspense>
  );
}

async function Article({ params }: Pick<PageProps<"/blog/[slug]">, "params">) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const more = (await getPosts()).filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <main className="bg-background">
      <RevealOnScroll>
        {/* Sky header */}
        <header className="relative isolate overflow-hidden px-5 pb-10 pt-14 text-center sm:px-8 sm:pt-20">
          <SkyBackdrop />
          <div className="mx-auto max-w-3xl">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-1.5 text-sm font-semibold text-foreground shadow-sm ring-1 ring-foreground/10 transition hover:ring-foreground/25 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <ArrowLeft aria-hidden className="size-4" />
              All articles
            </Link>
            <h1 className="mt-6 text-balance text-[2.3rem] font-semibold leading-[1.08] tracking-[-0.035em] text-foreground sm:text-5xl lg:text-[3.4rem]">
              {post.title}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-foreground/70 sm:text-xl sm:leading-8">
              {post.excerpt}
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
              <Author post={post} />
              <span className="inline-flex items-center gap-1.5 text-sm text-foreground/60">
                <Clock aria-hidden className="size-4" />
                {post.readingMinutes} min read
              </span>
            </div>
          </div>

          <div className="relative mx-auto mt-10 max-w-5xl sm:mt-12">
            <PostCover
              post={post}
              priority
              sizes="(min-width: 1024px) 1024px, 100vw"
              className="aspect-[16/9] w-full rounded-[2rem] object-cover shadow-[0_30px_70px_-35px_color-mix(in_oklab,var(--ink)_50%,transparent)]"
            />
            <CategoryPill category={post.category} className="absolute right-4 top-4 sm:right-6 sm:top-6" />
          </div>
        </header>

        {/* Body: narrow column for comfortable reading */}
        <article className="mx-auto max-w-[42rem] px-5 pb-6 pt-8 text-[1.075rem] leading-[1.75] text-foreground/80 sm:px-0 sm:text-lg">
          <ArticleBody blocks={post.body} images={post.images} />
        </article>

        {more.length > 0 && (
          <section aria-labelledby="more-heading" className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 sm:pt-24">
            <h2 id="more-heading" data-reveal className="text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl">
              More articles
            </h2>
            <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
          </section>
        )}

        <BlogCta />
      </RevealOnScroll>
    </main>
  );
}

