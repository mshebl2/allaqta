import Link from "next/link";
import { getIndustries } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "القطاعات التي نخدمها | اللقطة جدة",
};

export default async function IndustriesPage() {
  const industries = await getIndustries(true);

  return (
    <PublicShell>
      <section className="bg-primary text-on-primary py-16">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-4">
          <nav className="flex items-center gap-2 font-label text-label-sm text-primary-soft">
            <Link href="/" className="hover:text-on-primary">
              الرئيسية
            </Link>
            <span>/</span>
            <span className="text-on-primary">القطاعات التي نخدمها</span>
          </nav>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-primary">
            مهما كان نشاطك، لدينا الحل المناسب لواجهتك
          </h1>
          <p className="font-body text-body-lg text-primary-soft max-w-2xl">
            نخدم مختلف القطاعات التجارية والطبية والتعليمية والصناعية والإنشائية في جدة.
          </p>
        </div>
      </section>

      <section className="py-section-md bg-surface">
        <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {industries.map((ind) => (
            <Link
              key={ind.id}
              href="/request-quote"
              className="group border border-border hover:border-primary rounded-md overflow-hidden flex flex-col bg-surface transition-all duration-200 hover:-translate-y-1"
            >
              <div className="h-44 overflow-hidden bg-surface-secondary">
                <img
                  src={ind.image_url || "/images/real-work/work-20.jpg"}
                  alt={ind.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-4 flex flex-col gap-1.5">
                <h2 className="font-title text-title-md text-primary group-hover:text-accent transition-colors">
                  {ind.name}
                </h2>
                {ind.description && (
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    {ind.description}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>

        <div className="max-w-[1280px] mx-auto px-6 mt-12">
          <div className="bg-primary text-on-primary rounded-md p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="font-headline text-headline-sm">
                هل تحتاج تصميمًا مخصصًا لقطاع عملك؟
              </h2>
              <p className="font-body text-body-md text-primary-soft mt-1">
                أرسل تفاصيل موقعك ونشاطك التجاري وسنقترح عليك الخامات والتصميم الأنسب.
              </p>
            </div>
            <Link
              href="/request-quote"
              className="bg-accent hover:bg-accent-hover text-on-accent px-6 py-3 rounded font-label text-label-lg shrink-0 transition-colors"
            >
              اطلب عرض سعر الآن
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
