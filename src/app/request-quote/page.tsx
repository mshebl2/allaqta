import Link from "next/link";
import { getServices, getSiteSettings } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { FullQuoteForm } from "@/components/FullQuoteForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "منصة طلب عرض السعر وتتبع الطلبات | اللقطة جدة",
};

export default async function RequestQuotePage() {
  const [services, settings] = await Promise.all([
    getServices(false),
    getSiteSettings(),
  ]);

  return (
    <PublicShell>
      <div className="bg-surface-secondary py-12 flex-1">
        <div className="max-w-[1200px] mx-auto px-4 lg:px-6">
          <div className="mb-8 flex flex-col gap-2">
            <nav className="flex items-center gap-2 font-label text-label-sm text-on-surface-secondary">
              <Link href="/" className="hover:text-primary">
                الرئيسية
              </Link>
              <span>/</span>
              <span className="text-primary">طلب عرض سعر</span>
            </nav>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-primary">
              منصة تسعير مشروعك ومتابعة الطلبات
            </h1>
            <p className="font-body text-body-md text-on-surface-secondary max-w-2xl">
              اختر الخدمة والمقاسات والخامات المفضلة في 3 خطوات سريعة، واحصل على رقم تتبع مباشر لطلبك لدى فريق اللقطة في جدة.
            </p>
          </div>

          <FullQuoteForm
            services={services}
            whatsapp={settings.whatsapp}
            phoneNumber={settings.phone}
          />
        </div>
      </div>
    </PublicShell>
  );
}
