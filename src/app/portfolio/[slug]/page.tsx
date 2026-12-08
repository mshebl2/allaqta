import Link from "next/link";
import { notFound } from "next/navigation";
import { getPortfolioBySlug, getPortfolioItems } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export default async function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPortfolioBySlug(slug);
  if (!project) notFound();

  const related = (await getPortfolioItems())
    .filter((p) => p.slug !== project.slug)
    .slice(0, 3);

  const galleryImages =
    project.gallery.length > 0 ? project.gallery : [project.image_url];

  return (
    <PublicShell>
      <section className="relative bg-primary overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={project.image_url}
            alt={project.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-primary/80" />
        </div>
        <div className="relative z-10 max-w-[1280px] mx-auto px-6 py-16 flex flex-col gap-3 text-on-primary">
          <nav className="flex items-center gap-2 font-label text-label-sm text-primary-soft">
            <Link href="/" className="hover:text-on-primary">
              الرئيسية
            </Link>
            <span>/</span>
            <Link href="/portfolio" className="hover:text-on-primary">
              أعمالنا
            </Link>
            <span>/</span>
            <span className="text-on-primary">{project.title}</span>
          </nav>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-primary">
            {project.title}
          </h1>
          <p className="font-body text-body-md text-primary-soft max-w-2xl">
            {project.summary}
          </p>
        </div>
      </section>

      <section className="py-section-md bg-surface">
        <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {galleryImages.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={`${project.title} - صورة ${i + 1}`}
                  className="w-full h-64 object-cover rounded-md border border-border"
                />
              ))}
            </div>
            <div>
              <h2 className="font-headline text-headline-md text-primary mb-2">
                تفاصيل التصميم والتركيب
              </h2>
              <p className="font-body text-body-md text-on-surface-secondary leading-relaxed">
                {project.description}
              </p>
            </div>
          </div>

          <aside className="lg:col-span-4 bg-surface-secondary border border-border rounded-md p-6 flex flex-col gap-4 self-start">
            <h3 className="font-title text-title-lg text-primary pb-2 border-b border-border">
              مواصفات النموذج
            </h3>
            <div className="flex justify-between font-body text-body-sm">
              <span className="text-on-surface-secondary">التصنيف:</span>
              <span className="text-primary font-semibold">{project.category_label}</span>
            </div>
            {project.materials && (
              <div className="flex justify-between font-body text-body-sm">
                <span className="text-on-surface-secondary">الخامات:</span>
                <span className="text-primary font-semibold">{project.materials}</span>
              </div>
            )}
            {project.lighting && (
              <div className="flex justify-between font-body text-body-sm">
                <span className="text-on-surface-secondary">الإضاءة:</span>
                <span className="text-primary font-semibold">{project.lighting}</span>
              </div>
            )}
            <div className="flex justify-between font-body text-body-sm">
              <span className="text-on-surface-secondary">النطاق:</span>
              <span className="text-primary font-semibold">{project.location}</span>
            </div>
            <Link
              href="/request-quote"
              className="mt-2 w-full text-center bg-accent hover:bg-accent-hover text-on-accent py-3 rounded font-label text-label-lg transition-colors"
            >
              اطلب مشروعًا مشابهًا
            </Link>
          </aside>
        </div>

        {/* Related Portfolio */}
        {related.length > 0 && (
          <div className="max-w-[1280px] mx-auto px-6 mt-16 pt-12 border-t border-border">
            <h2 className="font-headline text-headline-sm text-primary mb-6">نماذج أخرى</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/portfolio/${item.slug}`}
                  className="border border-border hover:border-primary rounded-md overflow-hidden flex flex-col transition-colors"
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-4">
                    <span className="font-label text-label-sm text-accent">
                      {item.category_label}
                    </span>
                    <h3 className="font-title text-title-md text-primary mt-1">{item.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </PublicShell>
  );
}
