"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PortfolioItem, ServiceItem, SiteSettings } from "@/lib/types";
import { ScrollReveal } from "./MotionPrimitives";

const HERO_SLIDES = [
  { src: "/images/real-work/work-25.jpg", alt: "واجهة BACKSTAGE بحروف بارزة بإضاءة خلفية", label: "حروف بارزة بإضاءة خلفية" },
  { src: "/images/real-work/work-20.jpg", alt: "واجهات عريكة الطاهي وروز شوكلت وشيرة التين", label: "لوحات مطاعم وحلويات" },
  { src: "/images/real-work/work-11.jpg", alt: "واجهة الدكان والنادي الرياضي بالكلادنج", label: "واجهات كلادنج تجارية" },
  { src: "/images/real-work/work-10.jpg", alt: "واجهة مركز تنفس الأمل بحروف مضيئة", label: "واجهات مراكز وشركات" },
  { src: "/images/real-work/work-09.jpg", alt: "تسوير مشروع منافع الإنشائي", label: "تسوير مشاريع وبنرات" },
  { src: "/images/real-work/work-23.jpg", alt: "واجهة مطعم وكافيه بحروف مضيئة", label: "لوحات كافيهات ومطاعم" },
  { src: "/images/real-work/work-15.jpg", alt: "واجهة صيدلية ومركز طبي في جدة", label: "لوحات صيدليات وعيادات" },
  { src: "/images/real-work/work-07.jpg", alt: "واجهة تجارية متكاملة بالكلادنج والحروف البارزة", label: "تجهيز واجهات متكاملة" },
];

export function HeroSection({ settings }: { settings: SiteSettings }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused]);

  return (
    <section
      className="relative bg-primary overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Crossfading Ken Burns Background */}
      <div className="absolute inset-0">
        {HERO_SLIDES.map((slide, idx) => (
          <img
            key={slide.src}
            src={slide.src}
            alt={slide.alt}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
              activeSlide === idx ? "opacity-100 animate-ken-burns" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-primary/80" />
      </div>

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 lg:px-6 pt-12 lg:pt-16 pb-20 lg:pb-28">
        <div className="grid grid-cols-12 gap-8 items-center">
          {/* Right-Aligned Content */}
          <div className="col-span-12 lg:col-span-8 flex flex-col gap-4 lg:gap-5 text-on-primary">
            <span
              className="inline-flex items-center gap-2 font-label text-label-sm lg:text-label-md text-primary-soft animate-fade-in-up"
              style={{ animationDelay: "40ms" }}
            >
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent" />
              </span>
              {settings.hero_badge}
            </span>

            <h1
              className="font-display text-display-xl-mobile lg:text-display-xl text-on-primary text-balance animate-fade-in-up"
              style={{ animationDelay: "120ms" }}
            >
              {settings.hero_title}
            </h1>

            <p
              className="font-headline text-title-lg lg:text-headline-sm text-primary-soft animate-fade-in-up"
              style={{ animationDelay: "200ms" }}
            >
              {settings.hero_subtitle}
            </p>

            <p
              className="font-body text-body-md lg:text-body-lg text-primary-soft max-w-2xl text-pretty animate-fade-in-up"
              style={{ animationDelay: "260ms" }}
            >
              {settings.hero_description}
            </p>

            <div
              className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 lg:gap-4 pt-2 animate-fade-in-up"
              style={{ animationDelay: "340ms" }}
            >
              <Link
                href="/request-quote"
                className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-on-accent px-7 py-3.5 rounded font-label text-label-lg transition-all duration-200 hover:-translate-y-0.5"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  request_quote
                </span>
                <span>اطلب عرض سعر الآن</span>
              </Link>

              <Link
                href="/portfolio"
                className="inline-flex items-center justify-center gap-2 bg-surface hover:bg-surface-secondary text-primary px-7 py-3.5 rounded font-label text-label-lg transition-all duration-200 hover:-translate-y-0.5"
              >
                <span>شاهد أعمالنا</span>
              </Link>
            </div>
          </div>

          {/* Compact Vertical Service Highlights List */}
          <div
            className="hidden lg:flex col-span-12 lg:col-span-4 bg-primary-dark/90 border border-primary-soft/20 rounded-md p-6 flex-col gap-3.5 animate-fade-in-up"
            style={{ animationDelay: "280ms" }}
          >
            <h2 className="font-title text-title-lg text-on-primary pb-2 border-b border-primary-soft/20">
              أبرز حلولنا التجارية
            </h2>
            <ul className="flex flex-col gap-3 text-on-primary">
              {[
                { label: "الحروف البارزة بجميع أنواعها", href: "/services/channel-letters" },
                { label: "اللوحات التجارية والإعلانية", href: "/services/commercial-signs" },
                { label: "واجهات الكلادنج", href: "/services/cladding" },
                { label: "تسوير المشاريع", href: "/services/fencing" },
                { label: "الطباعة والديكورات", href: "/services/printing" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="group flex items-center justify-between gap-2.5 hover:text-primary-soft transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className="material-symbols-outlined text-accent text-title-lg transition-transform duration-150 group-hover:scale-110"
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                      <span className="font-body text-body-md">{item.label}</span>
                    </span>
                    <span
                      className="material-symbols-outlined text-body-md opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150"
                      aria-hidden="true"
                    >
                      arrow_back
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Interactive Horizontally Gliding Thumbnail Carousel + Manual Arrows */}
        <div className="mt-10 pt-6 border-t border-primary-soft/20 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 shrink-0">
              <span className="font-label text-label-md text-primary-soft">
                معاينة نماذج الواجهات:
              </span>
              <span className="font-label text-label-sm bg-primary-dark border border-primary-soft/25 text-on-primary px-3 py-1 rounded">
                {HERO_SLIDES[activeSlide].label}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                }
                aria-label="النموذج السابق"
                className="w-8 h-8 rounded bg-primary-dark/90 hover:bg-accent border border-primary-soft/25 text-on-primary flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  chevron_right
                </span>
              </button>
              <span className="font-mono text-mono-sm text-primary-soft tabular-nums px-1" dir="ltr">
                {activeSlide + 1} / {HERO_SLIDES.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
                aria-label="النموذج التالي"
                className="w-8 h-8 rounded bg-primary-dark/90 hover:bg-accent border border-primary-soft/25 text-on-primary flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  chevron_left
                </span>
              </button>
            </div>
          </div>

          <div
            dir="ltr"
            className="relative overflow-hidden py-1"
            style={{
              maskImage:
                "linear-gradient(to right, transparent, black 5%, black 95%, transparent)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent, black 5%, black 95%, transparent)",
            }}
          >
            <div className="animate-hero-thumbs gap-3">
              {[...HERO_SLIDES, ...HERO_SLIDES].map((slide, dupIdx) => {
                const idx = dupIdx % HERO_SLIDES.length;
                const isActive = activeSlide === idx;
                return (
                  <button
                    key={`${slide.src}-${dupIdx}`}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={slide.alt}
                    className={`relative shrink-0 w-28 sm:w-36 h-16 sm:h-20 rounded-md overflow-hidden border-2 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      isActive
                        ? "border-accent opacity-100 scale-[1.04] shadow-md"
                        : "border-primary-soft/25 hover:border-surface opacity-80 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary-dark/90 to-transparent px-2 py-1 text-[10px] font-label text-on-primary truncate text-right" dir="rtl">
                      {slide.label}
                    </span>
                    {isActive && !paused && (
                      <span
                        key={`bar-${activeSlide}-${dupIdx}`}
                        className="absolute top-0 right-0 h-1 bg-accent animate-slide-progress"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function QuickQuoteForm({ services }: { services: ServiceItem[] }) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [location, setLocation] = useState("");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!fullName.trim() || !phone.trim() || !serviceType || !location.trim()) {
      setFeedback({
        type: "error",
        text: "يرجى تعبئة الحقول المطلوبة بشكل صحيح لإرسال طلب عرض السعر.",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          serviceType,
          location,
          details,
          source: "quick_quote",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "تعذر إرسال الطلب" });
      } else {
        setFeedback({
          type: "success",
          text:
            data.message ||
            "تم استلام تفاصيل مشروعك بنجاح. سيتواصل معك فريق اللقطة في أقرب وقت.",
        });
        setFullName("");
        setPhone("");
        setServiceType("");
        setLocation("");
        setDetails("");
      }
    } catch {
      setFeedback({ type: "error", text: "حدث خطأ في الاتصال بالخادم، يرجى المحاولة مجددًا." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="quick-quote"
      className="relative z-20 -mt-10 lg:-mt-14 max-w-[1280px] mx-auto px-4 lg:px-6"
    >
      <ScrollReveal direction="up">
        <div className="bg-surface border border-border rounded-md p-5 lg:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-6 border-b border-border">
            <div>
              <h2 className="font-headline text-headline-sm lg:text-headline-md text-primary">
                خلّنا نبدأ مشروعك القادم
              </h2>
              <p className="font-body text-body-sm lg:text-body-md text-on-surface-secondary mt-1">
                أرسل تفاصيل مشروعك للحصول على عرض سعر مناسب.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 font-label text-label-md text-primary bg-surface-secondary px-3 py-1.5 rounded border border-border self-start md:self-auto">
              <span className="material-symbols-outlined text-accent text-title-lg" aria-hidden="true">
                verified
              </span>
              <span>معاينة واستشارة مبدئية في جدة</span>
            </span>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
            noValidate
          >
            <div className="md:col-span-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-primary">الاسم الكامل</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute right-3 text-on-surface-secondary text-title-lg pointer-events-none"
                    aria-hidden="true"
                  >
                    person
                  </span>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="أدخل اسمك الكامل"
                    className="w-full rounded bg-surface-secondary border border-border pr-10 pl-3.5 py-2.5 text-body-md text-on-surface placeholder:text-on-surface-secondary focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors"
                  />
                </div>
              </label>
            </div>

            <div className="md:col-span-2">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-primary">رقم الجوال</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute right-3 text-on-surface-secondary text-title-lg pointer-events-none"
                    aria-hidden="true"
                  >
                    call
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    inputMode="numeric"
                    placeholder="05XXXXXXXX"
                    className="w-full rounded bg-surface-secondary border border-border pr-10 pl-3.5 py-2.5 font-mono text-body-md text-on-surface text-right placeholder:text-on-surface-secondary focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors"
                  />
                </div>
              </label>
            </div>

            <div className="md:col-span-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-primary">نوع الخدمة</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute right-3 text-on-surface-secondary text-title-lg pointer-events-none"
                    aria-hidden="true"
                  >
                    category
                  </span>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    required
                    className="w-full rounded bg-surface-secondary border border-border pr-10 pl-8 py-2.5 text-body-md text-on-surface focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors"
                  >
                    <option value="">اختر نوع الخدمة</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
              </label>
            </div>

            <div className="md:col-span-2">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-primary">موقع المشروع</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute right-3 text-on-surface-secondary text-title-lg pointer-events-none"
                    aria-hidden="true"
                  >
                    location_on
                  </span>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    required
                    placeholder="الحي / جدة"
                    className="w-full rounded bg-surface-secondary border border-border pr-10 pl-3.5 py-2.5 text-body-md text-on-surface placeholder:text-on-surface-secondary focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors"
                  />
                </div>
              </label>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover disabled:opacity-60 text-on-accent px-5 py-2.5 rounded font-label text-label-lg transition-all duration-150 hover:-translate-y-0.5"
              >
                <span>{loading ? "جاري الإرسال..." : "اطلب عرض سعر"}</span>
              </button>
            </div>

            <div className="md:col-span-12">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-primary">تفاصيل المشروع</span>
                <input
                  type="text"
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="اكتب نبذة مختصرة عن المقاسات أو نوع النشاط التجاري..."
                  className="w-full rounded bg-surface-secondary border border-border px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-on-surface-secondary focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors"
                />
              </label>
            </div>

            {feedback && (
              <div
                role="status"
                className={`md:col-span-12 rounded p-3.5 text-body-sm border animate-fade-in-up ${
                  feedback.type === "success"
                    ? "bg-success-soft text-success border-success"
                    : "bg-error-soft text-error border-error"
                }`}
              >
                {feedback.text}
              </div>
            )}
          </form>
        </div>
      </ScrollReveal>
    </section>
  );
}

const PROCESS_STEPS = [
  {
    num: "01",
    title: "المعاينة وفهم المشروع",
    desc: "دراسة الموقع والتعرف على احتياجات العميل وتحديد المقاسات والمتطلبات.",
    image: "/images/process-1.jpg",
  },
  {
    num: "02",
    title: "التصميم والاعتماد",
    desc: "إعداد التصميم واختيار الخامات والألوان والإضاءة المناسبة.",
    image: "/images/process-2.jpg",
  },
  {
    num: "03",
    title: "التصنيع والتجهيز",
    desc: "تصنيع اللوحات والحروف البارزة وفقًا للتصميم المعتمد.",
    image: "/images/real-work/work-23.jpg",
  },
  {
    num: "04",
    title: "التركيب والتشطيب",
    desc: "تنفيذ أعمال التركيب والتأكد من جودة التفاصيل والتشطيبات النهائية.",
    image: "/images/real-work/work-07.jpg",
  },
];

export function WorkingProcessSection() {
  const [activeStep, setActiveStep] = useState(1);

  return (
    <section className="py-16 lg:py-section-lg bg-primary text-on-primary">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-6">
        <ScrollReveal direction="up">
          <div className="text-center max-w-2xl mx-auto mb-12 lg:mb-14 flex flex-col gap-3">
            <span className="font-label text-label-md text-accent bg-surface px-3 py-1 rounded self-center">
              كيف نعمل؟
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-primary">
              من الفكرة إلى واجهة تلفت الأنظار
            </h2>
          </div>
        </ScrollReveal>

        <div className="relative">
          {/* Dotted Connector Line on Desktop */}
          <div
            className="hidden lg:block absolute top-20 right-24 left-24 border-t-2 border-dashed border-primary-soft/30 z-0"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10 items-start">
            {PROCESS_STEPS.map((step, idx) => {
              const isSelected = activeStep === idx;
              return (
                <ScrollReveal key={step.num} direction="up" delay={idx * 90}>
                  <button
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className="w-full flex flex-col items-center text-center gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md p-2 group"
                  >
                    <div
                      className={`rounded-full overflow-hidden border-4 transition-all duration-300 ease-surface-enter ${
                        isSelected
                          ? "w-36 h-36 lg:w-40 lg:h-40 border-accent scale-105"
                          : "w-28 h-28 lg:w-32 lg:h-32 border-primary-soft/30 group-hover:border-primary-soft group-hover:scale-105"
                      }`}
                    >
                      <img
                        src={step.image}
                        alt={step.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <span
                      className={`font-mono text-mono-sm tabular-nums transition-colors ${
                        isSelected
                          ? "text-accent bg-surface px-2.5 py-0.5 rounded"
                          : "text-primary-soft"
                      }`}
                    >
                      {step.num}
                    </span>
                    <h3 className="font-title text-title-lg text-on-primary">{step.title}</h3>
                    <p className="font-body text-body-sm text-primary-soft">{step.desc}</p>
                  </button>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

const PORTFOLIO_CATEGORIES = [
  { id: "all", label: "جميع الأعمال" },
  { id: "channel", label: "الحروف البارزة" },
  { id: "signs", label: "لوحات المحلات" },
  { id: "cladding", label: "الكلادنج" },
  { id: "fencing", label: "تسوير المشاريع" },
  { id: "printing", label: "الطباعة والاستيكرات" },
  { id: "decor", label: "الديكورات" },
];

export function PortfolioShowcaseSection({ items }: { items: PortfolioItem[] }) {
  const [filter, setFilter] = useState("all");
  const [lightboxItem, setLightboxItem] = useState<PortfolioItem | null>(null);

  const visibleItems =
    filter === "all" ? items : items.filter((item) => item.category === filter);

  return (
    <section id="portfolio" className="py-16 lg:py-section-lg bg-surface">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-6">
        <ScrollReveal direction="up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="flex flex-col gap-3">
              <span className="font-label text-label-md text-accent">معرض أعمالنا</span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-primary">
                أفكار تتحول إلى واجهات مميزة
              </h2>
            </div>
            <Link
              href="/portfolio"
              className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-on-accent px-6 py-3 rounded font-label text-label-lg transition-all duration-150 hover:-translate-y-0.5 shrink-0"
            >
              <span>شاهد جميع الأعمال</span>
            </Link>
          </div>
        </ScrollReveal>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {PORTFOLIO_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`px-4 py-2 rounded font-label text-label-md transition-all duration-150 ${
                filter === cat.id
                  ? "bg-primary text-on-primary"
                  : "bg-surface-secondary hover:bg-border text-primary"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Asymmetric Masonry Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {visibleItems.slice(0, 6).map((item, idx) => {
            const spanClass =
              filter === "all" && idx < 3
                ? idx === 0
                  ? "md:col-span-5 h-80"
                  : idx === 1
                  ? "md:col-span-4 h-80"
                  : "md:col-span-3 h-80"
                : "md:col-span-4 h-72";

            return (
              <ScrollReveal
                key={`${filter}-${item.id}`}
                direction="up"
                delay={idx * 70}
                className={spanClass}
              >
                <article className="h-full w-full group relative rounded-md overflow-hidden border border-border">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-surface-enter group-hover:scale-105"
                  />
                  {/* Quick zoom button */}
                  <button
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    aria-label={`معاينة ${item.title}`}
                    className="opacity-0 group-hover:opacity-100 transition-all duration-200 absolute top-3 left-3 z-20 w-9 h-9 rounded bg-surface/95 hover:bg-accent hover:text-on-accent text-primary flex items-center justify-center border border-border"
                  >
                    <span className="material-symbols-outlined text-title-lg">zoom_in</span>
                  </button>

                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute inset-0 bg-primary/80 p-6 flex flex-col justify-end gap-2 text-on-primary">
                    <span className="font-label text-label-sm text-accent bg-surface px-2.5 py-1 rounded self-start">
                      {item.category_label}
                    </span>
                    <h3 className="font-title text-title-lg">{item.title}</h3>
                    <Link
                      href={`/portfolio/${item.slug}`}
                      className="inline-flex items-center gap-1 font-label text-label-md text-primary-soft hover:text-on-primary"
                    >
                      <span>تفاصيل المشروع</span>
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        arrow_back
                      </span>
                    </Link>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        <p className="font-body text-label-sm text-on-surface-secondary mt-4">
          * لقطات واقعية من أعمال اللقطة المنفذة في جدة والمملكة.
        </p>
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-primary-dark/90 flex items-center justify-center p-4 animate-fade-in-up"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="bg-surface border border-border rounded-md max-w-4xl w-full overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-primary-dark">
              <img
                src={lightboxItem.image_url}
                alt={lightboxItem.title}
                className="w-full max-h-[65vh] object-contain mx-auto"
              />
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="إغلاق المعاينة"
                className="absolute top-3 left-3 w-10 h-10 rounded bg-surface text-primary hover:bg-accent hover:text-on-accent flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="font-label text-label-sm text-accent">
                  {lightboxItem.category_label}
                </span>
                <h3 className="font-title text-title-lg text-primary">{lightboxItem.title}</h3>
                {lightboxItem.materials && (
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    الخامات: {lightboxItem.materials}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={`/portfolio/${lightboxItem.slug}`}
                  className="bg-primary hover:bg-primary-dark text-on-primary px-4 py-2 rounded font-label text-label-md"
                >
                  صفحة المشروع
                </Link>
                <Link
                  href="/request-quote"
                  className="bg-accent hover:bg-accent-hover text-on-accent px-4 py-2 rounded font-label text-label-md"
                >
                  اطلب مشابهًا
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
