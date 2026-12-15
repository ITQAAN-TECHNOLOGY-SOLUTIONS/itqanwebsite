import type { Metadata } from "next";
import Link from "next/link";

import { Author, BlogCta, CategoryPill, PostCard, PostCover } from "@/components/blog/BlogParts";
import SkyBackdrop from "@/components/blog/SkyBackdrop";
import RevealOnScroll from "@/components/services/RevealOnScroll";
import { getPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog | ITQAN",
  description:
    "Short, useful articles about technology and security from ITQAN Technology Solution (ITS).",
};

export default async function BlogPage() {
  const posts = await getPosts();
  const featured = posts.find((p) => p.featured) ?? posts[0];
  const rest = posts.filter((p) => p !== featured);

  return (
    <main className="bg-background">
      <RevealOnScroll>
        {/* Sky hero with the featured post */}
        <section className="relative isolate overflow-hidden px-5 pb-16 pt-16 sm:px-8 sm:pb-24 sm:pt-20">
          <SkyBackdrop />
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex rounded-full bg-card px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-foreground shadow-sm ring-1 ring-foreground/10">
              Blog
            </span>
            <h1 className="mt-6 text-balance text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.04em] text-foreground sm:text-6xl lg:text-7xl">
              Short, useful articles
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-foreground/70 sm:text-xl sm:leading-8">
              About technology and security, from the ITS team.
            </p>
          </div>

          {featured ? (
            <article className="mx-auto mt-12 max-w-6xl sm:mt-16">
              <Link
                href={`/blog/${featured.slug}`}
                className="group/feat grid overflow-hidden rounded-[2rem] bg-card p-2 shadow-[0_30px_70px_-35px_color-mix(in_oklab,var(--ink)_30%,transparent)] ring-1 ring-foreground/8 transition hover:ring-foreground/15 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary md:grid-cols-[1.05fr_1fr] sm:p-2.5"
              >
                <div className="overflow-hidden rounded-[1.6rem]">
                  <PostCover
                    post={featured}
                    priority
                    sizes="(min-width: 768px) 560px, 100vw"
                    className="aspect-[4/3] h-full w-full object-cover transition-transform duration-700 ease-out group-hover/feat:scale-[1.03] motion-reduce:transition-none"
                  />
                </div>
                <div className="flex flex-col justify-between gap-8 p-5 sm:p-8">
                  <div>
                    <CategoryPill category="Must read" />
                    <h2 className="mt-5 text-balance text-2xl font-semibold leading-tight tracking-[-0.03em] text-foreground transition group-hover/feat:text-primary sm:text-[2.3rem]">
                      {featured.title}
                    </h2>
                    <p className="mt-4 text-base leading-7 text-foreground/70 sm:text-lg">
                      {featured.excerpt}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <Author post={featured} />
                    <CategoryPill category="Featured" />
                  </div>
                </div>
              </Link>
            </article>
          ) : (
            <p className="mx-auto mt-12 max-w-xl text-center text-foreground/70">New articles are on their way. Check back soon.</p>
          )}
        </section>

        {/* All other posts */}
        {rest.length > 0 && (
        <section aria-labelledby="latest-heading" className="mx-auto max-w-6xl px-5 pb-8 pt-4 sm:px-8">
          <h2 id="latest-heading" data-reveal className="text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl">
            Latest articles
          </h2>
          <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </section>
        )}

        <BlogCta />
      </RevealOnScroll>
    </main>
  );
}
