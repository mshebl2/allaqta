import Link from "next/link";
import { notFound } from "next/navigation";
import { getServiceBySlug, getServices, getSiteSettings } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { ServiceQuoteForm } from "@/components/ServiceQuoteForm";
import { WhatsAppIcon } from "@/components/ModernIcons";

export const revalidate = 60;

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const [settings, allServices] = await Promise.all([
    getSiteSettings(),
    getServices(false),
  ]);
  const relatedServices = allServices
    .filter((s) => s.slug !== service.slug)
    .slice(0, 3);

  return (
    <PublicShell>
      {/* Breadcrumb & Cinematic Hero */}
      <section className="relative bg-primary overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={service.image_url}
            alt={service.hero_title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-primary/85" />
        </div>
        <div className="relative z-10 max-w-[1280px] mx-auto px-6 py-16 flex flex-col gap-5 text-on-primary">
          <nav aria-label="مسار التنقل" className="flex items-center gap-2 font-label text-label-sm text-primary-soft">
            <Link href="/" className="hover:text-on-primary">
              الرئيسية
            </Link>
            <span>/</span>
            <Link href="/services" className="hover:text-on-primary">
              خدماتنا
            </Link>
            <span>/</span>
            <span className="text-on-primary">{service.title}</span>
          </nav>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-primary max-w-3xl text-balance">
            {service.hero_title}
          </h1>
          <p className="font-body text-body-md lg:text-body-lg text-primary-soft max-w-2xl text-pretty">
            {service.hero_desc}
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#service-quote"
              className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-on-accent px-6 py-3 rounded font-label text-label-lg transition-colors"
            >
              اطلب عرض سعر لخدمة {service.title}
            </a>
            <a
              href={`https://wa.me/${settings.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-6 py-3 rounded font-label text-label-lg transition-colors"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>تواصل عبر واتساب</span>
            </a>
          </div>
        </div>
      </section>

      {/* Service Variations */}
      {service.variations.length > 0 && (
        <section className="py-section-md bg-surface">
          <div className="max-w-[1280px] mx-auto px-6">
            <div className="max-w-2xl mb-10 flex flex-col gap-2">
              <span className="font-label text-label-md text-accent">{service.title}</span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-primary">
                الخيارات والتنفيذات المتاحة
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {service.variations.map((v, idx) => (
                <div
                  key={idx}
                  className="bg-surface border border-border rounded-md p-5 flex flex-col gap-2"
                >
                  {v.icon && (
                    <span
                      className="material-symbols-outlined text-accent text-title-lg"
                      aria-hidden="true"
                    >
                      {v.icon}
                    </span>
                  )}
                  <h3 className="font-title text-title-md text-primary">{v.title}</h3>
                  {v.desc && (
                    <p className="font-body text-body-sm text-on-surface-secondary">{v.desc}</p>
                  )}
                </div>
              ))}
            </div>

            {service.tags.length > 0 && (
              <div className="mt-8 bg-surface-secondary border border-border rounded-md p-6">
                <h3 className="font-title text-title-md text-primary mb-4">
                  مواصفات وخيارات التنفيذ المتاحة:
                </h3>
                <div className="flex flex-wrap gap-2.5 font-label text-label-md text-primary">
                  {service.tags.map((tag) => (
                    <span
                      key={tag}
                      className="bg-surface border border-border px-3.5 py-1.5 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Benefits & Images */}
      {service.benefits.length > 0 && (
        <section className="py-section-md bg-surface-secondary border-y border-border">
          <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 flex flex-col gap-4">
              <span className="font-label text-label-md text-accent">مزايا التنفيذ لدى اللقطة</span>
              <h2 className="font-headline text-headline-md text-primary">
                دقة في التصنيع، تشطيب نظيف، ومتانة عالية
              </h2>
              <ul className="flex flex-col gap-3 font-body text-body-md text-on-surface-secondary">
                {service.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-accent shrink-0" aria-hidden="true">
                      check_circle
                    </span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <img
                src={settings.service_detail_banner_url || "/images/real-work/work-23.jpg"}
                alt="ورشة تصنيع اللقطة"
                loading="lazy"
                decoding="async"
                className="w-full h-56 object-cover rounded-md border border-border"
              />
              <img
                src={service.image_url}
                alt={service.title}
                className="w-full h-56 object-cover rounded-md border border-border"
              />
            </div>
          </div>
        </section>
      )}

      {/* Service FAQ & Related Services */}
      <section className="py-section-md bg-surface">
        <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-primary">
              أسئلة شائعة حول {service.title}
            </h2>
            {service.faqs.length > 0 ? (
              service.faqs.map((faq, idx) => (
                <details
                  key={idx}
                  open={idx === 0}
                  className="bg-surface-secondary border border-border rounded-md p-4"
                >
                  <summary className="font-title text-title-md text-primary cursor-pointer">
                    {faq.q}
                  </summary>
                  <p className="font-body text-body-sm text-on-surface-secondary mt-2">
                    {faq.a}
                  </p>
                </details>
              ))
            ) : (
              <details open className="bg-surface-secondary border border-border rounded-md p-4">
                <summary className="font-title text-title-md text-primary cursor-pointer">
                  كيف يتم تحديد تكلفة تنفيذ {service.title} في جدة؟
                </summary>
                <p className="font-body text-body-sm text-on-surface-secondary mt-2">
                  تحدد التكلفة بدقة بعد معرفة المقاسات التقريبية والخامات المختارة وموقع التركيب في جدة، ويمكنك إرسال تفاصيل مشروعك عبر النموذج أدناه للحصول على عرض سعر سريع.
                </p>
              </details>
            )}
          </div>

          <div className="lg:col-span-5 bg-surface-secondary border border-border rounded-md p-6 flex flex-col gap-3 self-start">
            <h3 className="font-title text-title-lg text-primary">خدمات ذات صلة</h3>
            {relatedServices.map((rel) => (
              <Link
                key={rel.id}
                href={`/services/${rel.slug}`}
                className="flex items-center justify-between p-3 bg-surface border border-border rounded hover:border-primary transition-colors"
              >
                <span className="font-label text-label-md text-primary">{rel.title}</span>
                <span className="material-symbols-outlined text-accent" aria-hidden="true">
                  arrow_back
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Inline Service Quote Form */}
      <section id="service-quote" className="py-section-md bg-primary text-on-primary">
        <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 flex flex-col gap-3">
            <h2 className="font-headline text-headline-md text-on-primary">
              اطلب تسعيرة لخدمة {service.title}
            </h2>
            <p className="font-body text-body-md text-primary-soft">
              أرسل المقاسات التقريبية وموقع المشروع في جدة وسيتواصل معك فريق اللقطة بعرض السعر المناسب.
            </p>
          </div>
          <ServiceQuoteForm serviceTitle={service.title} />
        </div>
      </section>
    </PublicShell>
  );
}
