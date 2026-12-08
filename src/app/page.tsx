import Link from "next/link";
import {
  getBlogPosts,
  getFaqs,
  getIndustries,
  getPortfolioItems,
  getServices,
  getSiteSettings,
  getTestimonials,
} from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import {
  HeroSection,
  PortfolioShowcaseSection,
  WorkingProcessSection,
} from "@/components/HomeInteractive";
import { ScrollReveal } from "@/components/MotionPrimitives";
import {
  ArrowLeftIcon,
  ExternalLinkIcon,
  MapPinIcon,
  PhoneCallIcon,
  WhatsAppIcon,
} from "@/components/ModernIcons";
import { parseWhyUsItems } from "@/lib/media-defaults";

export const revalidate = 60;

export default async function HomePage() {
  const [settings, services, portfolio, industries, faqs, allPosts, testimonials] =
    await Promise.all([
      getSiteSettings(),
      getServices(false),
      getPortfolioItems(),
      getIndustries(true),
      getFaqs(true),
      getBlogPosts(true),
      getTestimonials(true),
    ]);
  const posts = allPosts.slice(0, 3);
  const whyUs = parseWhyUsItems(settings);
  const showTestimonials =
    settings.show_testimonials === "1" && testimonials.length > 0;

  return (
    <PublicShell>
      {/* Section 02: Hero Section */}
      <HeroSection settings={settings} />

      {/* Section 04: Main Services */}
      <section id="services" className="py-12 lg:py-section-lg bg-surface">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6">
          <ScrollReveal direction="up">
            <div className="max-w-2xl mb-10 lg:mb-12 flex flex-col gap-3">
              <span className="font-label text-label-md text-accent">خدماتنا</span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-primary">
                حلول إعلانية متكاملة ترتقي بهوية أعمالك
              </h2>
              <p className="font-body text-body-md text-on-surface-secondary">
                نقدم خدمات متخصصة في تصميم وتنفيذ اللوحات الإعلانية وتجهيز الواجهات التجارية لمختلف الأنشطة والمشاريع في جدة.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {services.slice(0, 7).map((service, idx) => (
              <ScrollReveal key={service.id} direction="up" delay={idx * 60}>
                <article className="group bg-surface border border-border hover:border-primary rounded-md overflow-hidden flex flex-col h-full transition-all duration-200 hover:-translate-y-1">
                  <div className="overflow-hidden h-48 bg-surface-secondary">
                    <img
                      src={service.image_url}
                      alt={service.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 ease-surface-enter group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <h3 className="font-title text-title-lg text-primary group-hover:text-accent transition-colors">
                        {service.title}
                      </h3>
                      <p className="font-body text-body-sm text-on-surface-secondary">
                        {service.short_desc}
                      </p>
                    </div>
                    <Link
                      href={`/services/${service.slug}`}
                      className="inline-flex items-center gap-1.5 font-label text-label-md text-accent hover:text-accent-hover transition-colors pt-2 border-t border-border"
                    >
                      <span>اعرف المزيد</span>
                      <ArrowLeftIcon className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-1" />
                    </Link>
                  </div>
                </article>
              </ScrollReveal>
            ))}

            {/* Custom 8th CTA Card */}
            <ScrollReveal direction="up" delay={420}>
              <article className="bg-primary text-on-primary rounded-md p-6 flex flex-col justify-between gap-6 h-full transition-transform duration-200 hover:-translate-y-1">
                <div className="flex flex-col gap-3">
                  <div className="overflow-hidden rounded border border-primary-soft/20 h-28">
                    <img
                      src={settings.services_cta_image_url || "/images/real-work/work-17.jpg"}
                      alt="مشاريع مخصصة اللقطة"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="font-title text-title-lg text-on-primary">لديك مشروع خاص؟</h3>
                  <p className="font-body text-body-sm text-primary-soft">
                    تواصل معنا لمناقشة تفاصيل مشروعك والحلول المناسبة لتنفيذه.
                  </p>
                </div>
                <Link
                  href="/services"
                  className="w-full inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-on-accent px-5 py-3 rounded font-label text-label-lg transition-colors"
                >
                  <span>استكشف جميع خدماتنا</span>
                </Link>
              </article>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Section 05: About the Company (Real Installation & Workshop Photos) */}
      <section
        id="about"
        className="py-12 lg:py-section-lg bg-surface-secondary border-y border-border"
      >
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <ScrollReveal direction="right" className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-4 items-center">
              <div className="col-span-7 flex flex-col gap-4">
                <div className="overflow-hidden rounded-md border border-border group">
                  <img
                    src={settings.about_image_1_url || "/images/real-work/work-24.jpg"}
                    alt="تركيب واجهة تجارية حقيقية في جدة — عصائر بيوتك"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-60 sm:h-72 object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="bg-surface border border-border rounded-md p-4 flex items-center justify-center">
                  <img
                    src={settings.site_logo_url || "/images/logo.png"}
                    alt="شعار اللقطة"
                    loading="lazy"
                    decoding="async"
                    className="h-10 sm:h-12 w-auto object-contain"
                  />
                </div>
              </div>
              <div className="col-span-5 overflow-hidden rounded-md border border-border group">
                <img
                  src={settings.about_image_2_url || "/images/real-work/work-23.jpg"}
                  alt="تصنيع اللوحات والحروف البارزة في ورشة اللقطة"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-72 sm:h-80 object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="left" delay={100} className="lg:col-span-6 flex flex-col gap-5">
            <span className="font-label text-label-md text-accent">من نحن</span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-md text-primary">
              {settings.about_title}
            </h2>
            <div className="flex flex-col gap-4 font-body text-body-md text-on-surface-secondary">
              <p>{settings.about_p1}</p>
              <p>{settings.about_p2}</p>
              <p>{settings.about_p3}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {[
                { label: "التصميم والتصنيع", img: settings.about_badge_1_url || "/images/real-work/work-23.jpg" },
                { label: "التنفيذ والتركيب", img: settings.about_badge_2_url || "/images/real-work/work-07.jpg" },
                { label: "حلول مخصصة لكل نشاط", img: settings.about_badge_3_url || "/images/real-work/work-21.jpg" },
              ].map((pill) => (
                <div
                  key={pill.label}
                  className="bg-surface border border-border hover:border-primary rounded p-2.5 flex items-center gap-2.5 transition-colors"
                >
                  <img
                    src={pill.img}
                    alt={pill.label}
                    loading="lazy"
                    decoding="async"
                    className="w-10 h-10 rounded-sm object-cover shrink-0 border border-border"
                  />
                  <span className="font-label text-label-md text-primary">{pill.label}</span>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-on-primary px-6 py-3 rounded font-label text-label-lg transition-all duration-150 hover:-translate-y-0.5"
              >
                <span>تعرف علينا أكثر</span>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Section 06: Why Choose Us (Visual Photo Cards Instead of Plain Icons) */}
      <section className="py-12 lg:py-section-lg bg-surface">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6">
          <ScrollReveal direction="up">
            <div className="max-w-2xl mb-10 lg:mb-12 flex flex-col gap-3">
              <span className="font-label text-label-md text-accent">لماذا اللقطة؟</span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-primary">
                نهتم بالتفاصيل التي تصنع الفرق
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {whyUs.map((item, idx) => (
              <ScrollReveal key={item.title} direction="up" delay={idx * 70}>
                <article className="group h-full bg-surface border border-border hover:border-primary rounded-md overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1">
                  <div className="h-40 overflow-hidden bg-surface-secondary">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 ease-surface-enter group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex flex-col gap-2">
                    <h3 className="font-title text-title-lg text-primary">{item.title}</h3>
                    <p className="font-body text-body-md text-on-surface-secondary">{item.desc}</p>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 07: Working Process */}
      <WorkingProcessSection settings={settings} />

      {/* Section 08: Real Portfolio */}
      <PortfolioShowcaseSection items={portfolio} />

      {/* Section 09: Industries We Serve — Photographic Cards Instead of Icons! */}
      <section
        id="industries"
        className="py-12 lg:py-section-lg bg-surface-secondary border-y border-border overflow-hidden"
      >
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6">
          <ScrollReveal direction="up">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl flex flex-col gap-3">
                <span className="font-label text-label-md text-accent">القطاعات التي نخدمها</span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-primary">
                  مهما كان نشاطك، لدينا الحل المناسب لواجهتك
                </h2>
              </div>
              <Link
                href="/industries"
                className="font-label text-label-md text-accent hover:underline shrink-0"
              >
                عرض جميع القطاعات
              </Link>
            </div>
          </ScrollReveal>

          {/* Smooth Auto-Scrolling Marquee Strip with Circular Real Photos */}
          <div className="mb-8 overflow-hidden py-2" dir="rtl">
            <div className="animate-marquee-rtl flex items-center gap-3">
              {[...industries, ...industries].map((ind, idx) => (
                <div
                  key={`mq-${ind.id}-${idx}`}
                  className="shrink-0 bg-primary text-on-primary pl-4 pr-2 py-2 rounded flex items-center gap-2.5 border border-primary-dark"
                >
                  <img
                    src={ind.image_url || "/images/real-work/work-20.jpg"}
                    alt={ind.name}
                    loading="lazy"
                    decoding="async"
                    className="w-8 h-8 rounded-full object-cover border border-primary-soft/40 shrink-0"
                  />
                  <span className="font-label text-label-md whitespace-nowrap">{ind.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Real Photo Cards Grid for All 17 Industries */}
          <ScrollReveal direction="up" delay={100}>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {industries.map((ind) => (
                <Link
                  key={ind.id}
                  href="/request-quote"
                  className="group relative rounded-md overflow-hidden border border-border hover:border-primary bg-primary h-36 sm:h-40 block transition-all duration-200 hover:-translate-y-1"
                >
                  <img
                    src={ind.image_url || "/images/real-work/work-20.jpg"}
                    alt={ind.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 ease-surface-enter group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary-dark/95 via-primary/45 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3 flex items-end justify-between gap-1">
                    <span className="font-title text-label-md text-on-primary leading-snug">
                      {ind.name}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Section 10: Verified Customer Testimonials */}
      {showTestimonials && (
        <section id="testimonials" className="py-16 lg:py-section-md bg-surface border-b border-border">
          <div className="max-w-[1280px] mx-auto px-4 lg:px-6">
            <ScrollReveal direction="up">
              <div className="max-w-2xl mb-10 flex flex-col gap-2">
                <span className="font-label text-label-md text-accent">آراء العملاء</span>
                <h2 className="font-headline text-headline-md text-primary">
                  ثقة عملائنا أساس نجاحنا
                </h2>
              </div>
            </ScrollReveal>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t, idx) => (
                <ScrollReveal key={t.id} direction="up" delay={idx * 80}>
                  <article className="h-full bg-surface-secondary border border-border rounded-md p-6 flex flex-col gap-3">
                    <div className="flex items-center gap-1 text-accent">
                      {Array.from({ length: t.rating }).map((_, starIdx) => (
                        <span
                          key={starIdx}
                          className="material-symbols-outlined text-body-lg"
                          aria-hidden="true"
                        >
                          star
                        </span>
                      ))}
                    </div>
                    <p className="font-body text-body-md text-on-surface-secondary flex-1">
                      {t.content}
                    </p>
                    <div className="pt-3 border-t border-border">
                      <p className="font-title text-title-md text-primary">{t.client_name}</p>
                      {t.business_name && (
                        <p className="font-body text-label-sm text-on-surface-secondary">
                          {t.business_name}
                        </p>
                      )}
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 11: Service Area and REAL Interactive Google Map Embed */}
      <section id="contact" className="py-12 lg:py-section-lg bg-surface">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <ScrollReveal direction="right" className="lg:col-span-6">
            <div className="bg-surface-secondary border border-border rounded-md p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-primary min-w-0">
                  <MapPinIcon className="w-5 h-5 text-accent shrink-0" />
                  <span className="font-title text-body-md sm:text-title-md truncate">موقع اللقطة: {settings.city}</span>
                </div>
                <a
                  href={settings.maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-label text-label-sm bg-surface border border-border hover:border-primary px-2.5 py-1 rounded text-primary transition-colors shrink-0"
                >
                  <span>فتح بالخرائط</span>
                  <ExternalLinkIcon className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="w-full h-64 sm:h-80 lg:h-[360px] rounded overflow-hidden border border-border bg-surface">
                <iframe
                  src={settings.maps_embed_url}
                  title="موقع اللقطة للوحات المحلات والحروف البارزة على خرائط جوجل"
                  className="w-full h-full border-0"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="left" delay={100} className="lg:col-span-6 flex flex-col gap-5">
            <span className="font-label text-label-md text-accent">نطاق خدماتنا</span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-primary">
              نقدم خدماتنا لمختلف المشاريع التجارية في جدة
            </h2>
            <p className="font-body text-body-md text-on-surface-secondary">
              نقدم خدمات تصميم وتصنيع وتركيب اللوحات الإعلانية والحروف البارزة وواجهات الكلادنج للأفراد والشركات والمؤسسات والمقاولين وأصحاب الأنشطة التجارية في جدة.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
              <a
                href={`https://wa.me/${settings.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-6 py-3 rounded-md font-label text-label-lg transition-all duration-150 hover:-translate-y-0.5"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>تواصل عبر واتساب</span>
              </a>
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center justify-center gap-2.5 bg-primary hover:bg-primary-dark text-on-primary px-6 py-3 rounded-md font-label text-label-lg transition-all duration-150 hover:-translate-y-0.5"
              >
                <PhoneCallIcon className="w-5 h-5" />
                <span dir="ltr" className="font-mono tabular-nums">
                  {settings.phone}
                </span>
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Section 12: FAQ */}
      <section
        id="faq"
        className="py-12 lg:py-section-lg bg-surface-secondary border-y border-border"
      >
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <ScrollReveal direction="right" className="lg:col-span-5 flex flex-col gap-4">
            <span className="font-label text-label-md text-accent">الأسئلة الشائعة</span>
            <h2 className="font-headline text-headline-md text-primary">
              الأسئلة الشائعة حول خدماتنا
            </h2>
            <p className="font-body text-body-md text-on-surface-secondary">
              إجابات واضحة حول مراحل التصميم والتصنيع، الخامات المتوفرة، وتجهيز الواجهات التجارية في جدة.
            </p>
            <div className="pt-2">
              <Link
                href="/request-quote"
                className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-on-accent px-6 py-3 rounded font-label text-label-lg transition-all duration-150 hover:-translate-y-0.5"
              >
                <span>اطلب عرض سعر الآن</span>
              </Link>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="left" delay={100} className="lg:col-span-7 flex flex-col gap-3">
            {faqs.map((faq, idx) => (
              <details
                key={faq.id}
                open={idx === 0}
                className="group bg-surface border border-border rounded-md overflow-hidden open:border-primary transition-colors"
              >
                <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none hover:bg-surface-secondary transition-colors">
                  <span className="font-body text-title-md text-primary">{faq.question}</span>
                  <span
                    className="material-symbols-outlined text-primary group-open:rotate-180 transition-transform duration-surface-enter shrink-0"
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </summary>
                <div className="px-5 pb-4 pt-2 border-t border-border">
                  <p className="font-body text-body-md text-on-surface-secondary">
                    {faq.answer}
                  </p>
                </div>
              </details>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* Section 13: Blog */}
      <section id="blog" className="py-12 lg:py-section-lg bg-surface">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6">
          <ScrollReveal direction="up">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="flex flex-col gap-3">
                <span className="font-label text-label-md text-accent">المدونة</span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-primary">
                  أفكار ونصائح لاختيار واجهتك التجارية
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 bg-surface hover:bg-surface-secondary text-primary border border-border px-5 py-2.5 rounded font-label text-label-lg transition-colors shrink-0 self-start md:self-auto"
              >
                <span>تصفح جميع المقالات</span>
              </Link>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {posts.map((post, idx) => (
              <ScrollReveal key={post.id} direction="up" delay={idx * 90}>
                <article className="h-full group bg-surface border border-border hover:border-primary rounded-md overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1">
                  <div className="overflow-hidden h-52 bg-surface-secondary">
                    <img
                      src={post.image_url}
                      alt={post.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 ease-surface-enter group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <span className="font-label text-label-sm text-accent">{post.category}</span>
                      <h3 className="font-title text-title-lg text-primary group-hover:text-accent transition-colors">
                        {post.title}
                      </h3>
                      <p className="font-body text-body-sm text-on-surface-secondary">
                        {post.excerpt}
                      </p>
                    </div>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 font-label text-label-md text-accent hover:text-accent-hover transition-colors"
                    >
                      <span>اقرأ المزيد</span>
                      <ArrowLeftIcon className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-1" />
                    </Link>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 14: Final CTA Banner */}
      <section className="relative bg-primary overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={settings.cta_banner_image_url || "/images/real-work/work-25.jpg"}
            alt="واجهات تجارية مضيئة من تنفيذ اللقطة"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-primary/85" />
        </div>
        <ScrollReveal direction="up">
          <div className="relative z-10 max-w-[1280px] mx-auto px-4 lg:px-6 py-14 lg:py-20 flex flex-col items-center text-center gap-5 text-on-primary">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-primary max-w-4xl text-balance">
              مشروعك يستحق واجهة تلفت الأنظار
            </h2>
            <p className="font-body text-body-md lg:text-body-lg text-primary-soft max-w-2xl text-pretty">
              سواء كنت تستعد لافتتاح مشروع جديد أو ترغب في تجديد واجهتك الحالية، نقدم لك حلولًا متكاملة تتناسب مع رؤيتك واحتياجاتك.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-4 pt-2 w-full sm:w-auto">
              <Link
                href="/request-quote"
                className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-on-accent px-7 py-3.5 rounded-md font-label text-label-lg transition-all duration-150 hover:-translate-y-0.5"
              >
                <span>اطلب عرض سعر الآن</span>
              </Link>
              <a
                href={`https://wa.me/${settings.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-7 py-3.5 rounded-md font-label text-label-lg transition-all duration-150 hover:-translate-y-0.5"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>تواصل واتساب</span>
              </a>
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center justify-center gap-2.5 bg-surface hover:bg-surface-secondary text-primary px-7 py-3.5 rounded-md font-label text-label-lg transition-all duration-150 hover:-translate-y-0.5"
              >
                <PhoneCallIcon className="w-5 h-5 text-accent" />
                <span>
                  اتصل بنا{" "}
                  <span dir="ltr" className="font-mono tabular-nums">
                    {settings.phone}
                  </span>
                </span>
              </a>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </PublicShell>
  );
}
