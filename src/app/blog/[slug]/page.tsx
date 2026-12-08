import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlogPostBySlug, getBlogPosts } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export default async function ArticleDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();

  const otherPosts = (await getBlogPosts(true))
    .filter((p) => p.slug !== post.slug)
    .slice(0, 2);

  const blocks = post.content.split(/\n\n+/).map((b) => b.trim()).filter(Boolean);

  return (
    <PublicShell>
      <div className="py-12 bg-surface">
        <article className="max-w-[920px] mx-auto px-6 flex flex-col gap-6">
          <nav className="flex items-center gap-2 font-label text-label-sm text-on-surface-secondary flex-wrap">
            <Link href="/" className="hover:text-primary">
              الرئيسية
            </Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-primary">
              المدونة
            </Link>
            <span>/</span>
            <span className="text-primary">{post.title}</span>
          </nav>

          <span className="font-label text-label-md text-accent">{post.category}</span>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-primary text-balance">
            {post.title}
          </h1>

          <img
            src={post.image_url}
            alt={post.title}
            className="w-full h-72 sm:h-80 object-cover rounded-md border border-border"
          />

          <div className="flex flex-col gap-5 font-body text-body-lg text-on-surface-secondary">
            {blocks.map((block, idx) => {
              if (block.startsWith("## ")) {
                return (
                  <h2
                    key={idx}
                    className="font-headline text-headline-md text-primary pt-2"
                  >
                    {block.replace(/^##\s+/, "")}
                  </h2>
                );
              }
              return <p key={idx}>{block}</p>;
            })}
          </div>

          <div className="mt-6 bg-primary text-on-primary rounded-md p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="font-headline text-headline-sm">هل تستعد لتنفيذ لوحة مشروعك؟</h3>
              <p className="font-body text-body-md text-primary-soft mt-1">
                فريق اللقطة يساعدك في اختيار التصميم والخامة الأنسب في جدة.
              </p>
            </div>
            <Link
              href="/request-quote"
              className="bg-accent hover:bg-accent-hover text-on-accent px-6 py-3 rounded font-label text-label-lg shrink-0 transition-colors"
            >
              اطلب عرض سعر الآن
            </Link>
          </div>

          {otherPosts.length > 0 && (
            <div className="pt-10 mt-4 border-t border-border">
              <h3 className="font-headline text-headline-sm text-primary mb-5">مقالات ذات صلة</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {otherPosts.map((p) => (
                  <Link
                    key={p.id}
                    href={`/blog/${p.slug}`}
                    className="border border-border hover:border-primary rounded-md p-4 flex flex-col gap-2 transition-colors"
                  >
                    <span className="font-label text-label-sm text-accent">{p.category}</span>
                    <h4 className="font-title text-title-md text-primary">{p.title}</h4>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </article>
      </div>
    </PublicShell>
  );
}
