import Link from "next/link";
import { getSiteSettings } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";

export const revalidate = 60;

export const metadata = {
  title: "من نحن | اللقطة للوحات الإعلانية والواجهات التجارية في جدة",
};

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <PublicShell>
      <section className="bg-primary text-on-primary py-16">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-4">
          <nav className="flex items-center gap-2 font-label text-label-sm text-primary-soft">
            <Link href="/" className="hover:text-on-primary">
              الرئيسية
            </Link>
            <span>/</span>
            <span className="text-on-primary">من نحن</span>
          </nav>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-primary">
            {settings.about_title}
          </h1>
          <p className="font-body text-body-lg text-primary-soft max-w-2xl">
            شركة اللقطة متخصصة في تصميم وتصنيع وتركيب اللوحات الإعلانية والحروف البارزة وواجهات الكلادنج في جدة.
          </p>
        </div>
      </section>

      <section className="py-section-md bg-surface">
        <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <h2 className="font-headline text-headline-md text-primary">
              رؤيتنا في تجهيز الواجهات التجارية
            </h2>
            <p className="font-body text-body-md text-on-surface-secondary">
              {settings.about_p1}
            </p>
            <p className="font-body text-body-md text-on-surface-secondary">
              {settings.about_p2}
            </p>
            <p className="font-body text-body-md text-on-surface-secondary">
              {settings.about_p3}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-surface-secondary border border-border rounded p-4">
                <h3 className="font-title text-title-md text-primary">التصميم والتصنيع</h3>
                <p className="font-body text-body-sm text-on-surface-secondary mt-1">
                  تصاميم مخصصة وتصنيع دقيق.
                </p>
              </div>
              <div className="bg-surface-secondary border border-border rounded p-4">
                <h3 className="font-title text-title-md text-primary">التنفيذ والتركيب</h3>
                <p className="font-body text-body-sm text-on-surface-secondary mt-1">
                  تركيب آمن وتشطيب متقن.
                </p>
              </div>
              <div className="bg-surface-secondary border border-border rounded p-4">
                <h3 className="font-title text-title-md text-primary">حلول مخصصة</h3>
                <p className="font-body text-body-sm text-on-surface-secondary mt-1">
                  تناسب كل نشاط وميزانية.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <img
              src={settings.about_image_2_url || "/images/real-work/work-23.jpg"}
              alt="ورشة تصنيع اللقطة"
              loading="lazy"
              decoding="async"
              className="w-full h-80 object-cover rounded-md border border-border"
            />
            <img
              src={settings.about_image_1_url || "/images/real-work/work-24.jpg"}
              alt="فريق التركيب في جدة"
              loading="lazy"
              decoding="async"
              className="w-full h-80 object-cover rounded-md border border-border"
            />
          </div>
        </div>
      </section>

      <section className="py-16 bg-surface-secondary border-t border-border">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-headline text-headline-sm text-primary">
              جاهز للبدء في تجهيز واجهة مشروعك؟
            </h2>
            <p className="font-body text-body-md text-on-surface-secondary mt-1">
              تواصل معنا اليوم لترتيب المعاينة وتقديم عرض السعر المناسب.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/request-quote"
              className="bg-accent hover:bg-accent-hover text-on-accent px-6 py-3 rounded font-label text-label-lg transition-colors"
            >
              اطلب عرض سعر الآن
            </Link>
            <Link
              href="/contact"
              className="bg-surface border border-border hover:border-primary text-primary px-6 py-3 rounded font-label text-label-lg transition-colors"
            >
              تواصل معنا
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
