import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown, ChevronRight, Plus } from "lucide-react";

import ArticleBody from "@/components/ArticleBody";
import SkyBackdrop from "@/components/blog/SkyBackdrop";
import HelpContact from "@/components/help/HelpContact";
import HelpSearch from "@/components/help/HelpSearch";
import RevealOnScroll from "@/components/services/RevealOnScroll";
import { cn } from "@/lib/utils";
import { ALL_ARTICLES, HELP_COLLECTIONS, SEARCH_INDEX, getArticle } from "@/lib/help";

/** Every help article is generated at build time from lib/help.ts. */
export function generateStaticParams() {
  return ALL_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/help-center/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return { title: "Article not found | ITQAN" };
  return { title: `${article.title} | Help Center | ITQAN`, description: article.summary };
}

/** `params` read inside <Suspense> so moving between articles stays instant. */
export default function HelpArticlePage({ params }: PageProps<"/help-center/[slug]">) {
  return (
    <Suspense fallback={<div className="h-[18rem] bg-surface-subtle" />}>
      <Article params={params} />
    </Suspense>
  );
}

async function Article({ params }: Pick<PageProps<"/help-center/[slug]">, "params">) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const { collection } = article;
  const related = collection.articles.filter((a) => a.slug !== article.slug);

  return (
    <main className="bg-background">
      <RevealOnScroll>
        {/* Compact panel header with search */}
        <section className="relative isolate px-5 pb-10 pt-10 sm:px-8 sm:pb-12 sm:pt-12">
          <SkyBackdrop />
          <div className="mx-auto max-w-6xl">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-sm text-foreground/60">
                <li>
                  <Link href="/help-center" className="transition hover:text-primary">
                    Help Center
                  </Link>
                </li>
                <li aria-hidden><ChevronRight className="size-4" /></li>
                <li>
                  <Link href={`/help-center#${collection.slug}`} className="transition hover:text-primary">
                    {collection.title}
                  </Link>
                </li>
                <li aria-hidden><ChevronRight className="size-4" /></li>
                <li aria-current="page" className="font-medium text-foreground">
                  {article.title}
                </li>
              </ol>
            </nav>
            <div className="mt-6">
              <HelpSearch index={SEARCH_INDEX} />
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-10 sm:px-8 sm:pt-14 lg:grid-cols-[17rem_1fr] lg:gap-14">
          {/* Topics sidebar: collapsible on phones, sticky on desktop */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <details className="group/all lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between rounded-2xl bg-muted px-5 py-4 font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                Browse help topics
                <Plus aria-hidden className="size-4 transition-transform group-open/all:rotate-45" />
              </summary>
              <div className="mt-3">
                <TopicsNav current={article.slug} />
              </div>
            </details>
            <div className="hidden lg:block">
              <TopicsNav current={article.slug} />
            </div>
          </aside>

          <div className="min-w-0">
            <article>
              <header data-reveal>
                <p className="text-sm font-semibold text-primary">{collection.title}</p>
                <h1 className="mt-2 text-balance text-3xl font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-[2.6rem]">
                  {article.title}
                </h1>
                <p className="mt-3 text-lg text-foreground/65">{article.summary}</p>
              </header>
              <div className="mt-6 border-t border-foreground/8 pt-2 text-[1.05rem] leading-[1.75] text-foreground/80">
                <ArticleBody blocks={article.body} />
              </div>
            </article>

            {related.length > 0 && (
              <section aria-labelledby="related-heading" className="mt-14">
                <h2 id="related-heading" data-reveal className="text-lg font-semibold text-foreground">
                  Related articles
                </h2>
                <ul data-reveal className="mt-3 divide-y divide-foreground/8 rounded-[1.25rem] bg-surface-subtle px-5">
                  {related.map((a) => (
                    <li key={a.slug}>
                      <Link
                        href={`/help-center/${a.slug}`}
                        className="group/rel flex items-center justify-between gap-4 py-4 font-medium text-foreground transition hover:text-primary"
                      >
                        {a.title}
                        <ChevronRight aria-hidden className="size-4 shrink-0 text-foreground/30 transition group-hover/rel:translate-x-0.5 group-hover/rel:text-primary" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="mt-14 pb-24">
              <HelpContact compact />
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </main>
  );
}

/** Every topic as a collapsible group; the current one opens automatically. */
function TopicsNav({ current }: { current: string }) {
  return (
    <nav aria-label="Help topics" className="rounded-[1.5rem] bg-muted p-4 sm:p-5">
      <p className="px-2 text-base font-semibold text-foreground">Help topics</p>
      <ul className="mt-2 space-y-0.5">
        {HELP_COLLECTIONS.map(({ slug, title, icon: Icon, articles }) => {
          const open = articles.some((a) => a.slug === current);
          return (
            <li key={slug}>
              <details open={open} className="group/topic">
                <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-xl px-2 py-2.5 text-sm font-semibold text-foreground transition hover:bg-card [&::-webkit-details-marker]:hidden">
                  <Icon aria-hidden className="size-4 shrink-0 text-primary" />
                  <span className="flex-1">{title}</span>
                  <ChevronDown aria-hidden className="size-4 text-foreground/45 transition-transform group-open/topic:rotate-180" />
                </summary>
                <ul className="mb-2 ml-4 mt-1 space-y-0.5 border-l border-foreground/10 pl-3">
                  {articles.map((a) => {
                    const active = a.slug === current;
                    return (
                      <li key={a.slug}>
                        <Link
                          href={`/help-center/${a.slug}`}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "block rounded-lg px-2.5 py-2 text-[0.85rem] leading-snug transition",
                            active
                              ? "bg-accent font-semibold text-white"
                              : "text-foreground/70 hover:bg-card hover:text-foreground"
                          )}
                        >
                          {a.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
