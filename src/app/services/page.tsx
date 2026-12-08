import Link from "next/link";
import { getServices } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "خدماتنا | اللقطة للوحات الإعلانية والواجهات التجارية في جدة",
};

export default async function ServicesOverviewPage() {
  const services = await getServices(false);

  return (
    <PublicShell>
      <section className="bg-primary text-on-primary py-16">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-4">
          <nav className="flex items-center gap-2 font-label text-label-sm text-primary-soft">
            <Link href="/" className="hover:text-on-primary">
              الرئيسية
            </Link>
            <span>/</span>
            <span className="text-on-primary">خدماتنا</span>
          </nav>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-primary">
            حلول إعلانية متكاملة ترتقي بهوية أعمالك
          </h1>
          <p className="font-body text-body-lg text-primary-soft max-w-2xl">
            نقدم سبعة مسارات متخصصة في تصميم وتنفيذ اللوحات الإعلانية وتجهيز الواجهات التجارية في جدة.
          </p>
        </div>
      </section>

      <section className="py-section-md bg-surface">
        <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service) => (
            <Link
              key={service.id}
              href={`/services/${service.slug}`}
              className="group border border-border hover:border-primary rounded-md overflow-hidden flex flex-col transition-colors"
            >
              <img
                src={service.image_url}
                alt={service.title}
                className="h-44 w-full object-cover"
              />
              <div className="p-5 flex flex-col gap-2 flex-1 justify-between">
                <div className="flex flex-col gap-2">
                  <h2 className="font-title text-title-lg text-primary group-hover:text-accent transition-colors">
                    {service.title}
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    {service.short_desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 font-label text-label-md text-accent pt-3 border-t border-border">
                  <span>تفاصيل الخدمة</span>
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    arrow_back
                  </span>
                </span>
              </div>
            </Link>
          ))}

          <div className="bg-primary text-on-primary rounded-md p-6 flex flex-col justify-between gap-4">
            <div>
              <h2 className="font-title text-title-lg">لديك مشروع خاص؟</h2>
              <p className="font-body text-body-sm text-primary-soft mt-2">
                تواصل معنا لمناقشة تفاصيل مشروعك والحلول المناسبة لتنفيذه.
              </p>
            </div>
            <Link
              href="/request-quote"
              className="bg-accent hover:bg-accent-hover text-on-accent text-center py-2.5 rounded font-label text-label-lg transition-colors"
            >
              اطلب عرض سعر
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
