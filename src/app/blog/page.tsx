import Link from "next/link";
import { getBlogPosts } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "المدونة | اللقطة جدة",
};

export default async function BlogPage() {
  const posts = await getBlogPosts(true);

  return (
    <PublicShell>
      <section className="bg-primary text-on-primary py-14">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-4">
          <nav className="flex items-center gap-2 font-label text-label-sm text-primary-soft">
            <Link href="/" className="hover:text-on-primary">
              الرئيسية
            </Link>
            <span>/</span>
            <span className="text-on-primary">المدونة</span>
          </nav>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-primary">
            أفكار ونصائح لاختيار واجهتك التجارية
          </h1>
          <p className="font-body text-body-md text-primary-soft max-w-2xl">
            مقالات عملية تساعدك على اختيار الخامات والتصاميم المناسبة للوحات المحلات والحروف البارزة والكلادنج في جدة.
          </p>
        </div>
      </section>

      <section className="py-section-md bg-surface">
        <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((post) => (
            <article
              key={post.id}
              className="border border-border hover:border-primary rounded-md overflow-hidden flex flex-col transition-colors"
            >
              <img
                src={post.image_url}
                alt={post.title}
                className="w-full h-52 object-cover"
              />
              <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-sm text-accent">{post.category}</span>
                  <h2 className="font-title text-title-lg text-primary">{post.title}</h2>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    {post.excerpt}
                  </p>
                </div>
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1 font-label text-label-md text-accent hover:text-accent-hover transition-colors"
                >
                  <span>اقرأ المزيد</span>
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    arrow_back
                  </span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
