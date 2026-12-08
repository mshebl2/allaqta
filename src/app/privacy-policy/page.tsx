import Link from "next/link";
import { getSiteSettings } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "سياسة الخصوصية | اللقطة",
};

export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();

  return (
    <PublicShell>
      <div className="py-12 bg-surface">
        <div className="max-w-[920px] mx-auto px-6 flex flex-col gap-6">
          <nav className="flex items-center gap-2 font-label text-label-sm text-on-surface-secondary">
            <Link href="/" className="hover:text-primary">
              الرئيسية
            </Link>
            <span>/</span>
            <span className="text-primary">سياسة الخصوصية</span>
          </nav>

          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-primary">
            سياسة الخصوصية
          </h1>
          <p className="font-body text-body-md text-on-surface-secondary">
            تلتزم شركة اللقطة بحماية خصوصية بيانات العملاء والمستخدمين التي يتم إرسالها عبر نماذج طلب عرض السعر أو التواصل.
          </p>

          <h2 className="font-headline text-headline-sm text-primary">
            1. المعلومات التي نجمعها
          </h2>
          <p className="font-body text-body-md text-on-surface-secondary">
            نجمع فقط البيانات التي تقدمها طواعية مثل الاسم، رقم الجوال، موقع المشروع، وتفاصيل الطلب أو الملفات المرفقة لغرض إعداد عرض السعر والتواصل معك.
          </p>

          <h2 className="font-headline text-headline-sm text-primary">
            2. استخدام المعلومات
          </h2>
          <p className="font-body text-body-md text-on-surface-secondary">
            تُستخدم بياناتك حصريًا للتواصل معك بشأن طلبك أو استفسارك وتقديم الخدمات المطلوبة في جدة، ولا يتم بيعها أو مشاركتها مع أي أطراف خارجية لأغراض تسويقية.
          </p>

          <h2 className="font-headline text-headline-sm text-primary">3. التواصل معنا</h2>
          <p className="font-body text-body-md text-on-surface-secondary">
            لأي استفسار حول سياسة الخصوصية يمكنك التواصل معنا عبر الرقم{" "}
            <a href={`tel:${settings.phone}`} dir="ltr" className="font-mono text-primary underline">
              {settings.phone}
            </a>
            .
          </p>
        </div>
      </div>
    </PublicShell>
  );
}
