import { PostCard } from "@/components/blog/BlogParts";
import RevealOnScroll from "@/components/services/RevealOnScroll";
import { SectionButton, SectionIntro } from "@/components/home/SectionIntro";
import { getPosts } from "@/lib/blog";

/** Homepage "From Our Blog": the three newest live posts. */
export default async function HomeBlog() {
  const posts = (await getPosts()).slice(0, 3);
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="home-blog-heading" className="bg-background py-20 sm:py-28">
      <RevealOnScroll>
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <SectionIntro
            id="home-blog-heading"
            eyebrow="Blog"
            title="Short, useful articles"
            highlight="about technology and security"
            text="Simple guides from our team to help your organization work better and stay safe online."
          />
          <div className="mt-12 grid gap-x-6 gap-y-12 sm:mt-16 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
          <SectionButton href="/blog">Read All Articles</SectionButton>
        </div>
      </RevealOnScroll>
    </section>
  );
}
