"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PortfolioItem, SiteSettings } from "@/lib/types";
import { parseHeroSlides, parseProcessSteps } from "@/lib/media-defaults";
import { ScrollReveal } from "./MotionPrimitives";

export function HeroSection({ settings }: { settings: SiteSettings }) {
  const slides = parseHeroSlides(settings);
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeActive = activeSlide % slides.length;

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  return (
    <section
      className="relative bg-primary overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Crossfading Ken Burns Background */}
      <div className="absolute inset-0">
        {slides.map((slide, idx) => (
          <img
            key={`${slide.src}-${idx}`}
            src={slide.src}
            alt={slide.alt}
            loading={idx === safeActive ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={idx === 0 ? "high" : "auto"}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
              safeActive === idx ? "opacity-100 animate-ken-burns" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-primary/80" />
      </div>

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 lg:px-6 pt-10 lg:pt-16 pb-10 lg:pb-16">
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
                {slides[safeActive]?.label}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)
                }
                aria-label="النموذج السابق"
                className="w-8 h-8 rounded bg-primary-dark/90 hover:bg-accent border border-primary-soft/25 text-on-primary flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  chevron_right
                </span>
              </button>
              <span className="font-mono text-mono-sm text-primary-soft tabular-nums px-1" dir="ltr">
                {safeActive + 1} / {slides.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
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
              {[...slides, ...slides].map((slide, dupIdx) => {
                const idx = dupIdx % slides.length;
                const isActive = safeActive === idx;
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
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary-dark/90 to-transparent px-2 py-1 text-[10px] font-label text-on-primary truncate text-right" dir="rtl">
                      {slide.label}
                    </span>
                    {isActive && !paused && (
                      <span
                        key={`bar-${safeActive}-${dupIdx}`}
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

export function WorkingProcessSection({ settings }: { settings: SiteSettings }) {
  const processSteps = parseProcessSteps(settings);
  const [activeStep, setActiveStep] = useState(1);

  return (
    <section className="py-12 lg:py-section-lg bg-primary text-on-primary">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-6">
        <ScrollReveal direction="up">
          <div className="text-center max-w-2xl mx-auto mb-8 lg:mb-14 flex flex-col gap-3">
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

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8 relative z-10 items-start">
            {processSteps.map((step, idx) => {
              const isSelected = activeStep === idx;
              return (
                <ScrollReveal key={step.num} direction="up" delay={idx * 90}>
                  <button
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className="w-full flex flex-col items-center text-center gap-3 sm:gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md p-1.5 sm:p-2 group"
                  >
                    <div
                      className={`rounded-full overflow-hidden border-4 transition-all duration-300 ease-surface-enter ${
                        isSelected
                          ? "w-28 h-28 sm:w-36 sm:h-36 lg:w-40 lg:h-40 border-accent scale-105"
                          : "w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 border-primary-soft/30 group-hover:border-primary-soft group-hover:scale-105"
                      }`}
                    >
                      <img
                        src={step.image}
                        alt={step.title}
                        loading="lazy"
                        decoding="async"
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
    <section id="portfolio" className="py-12 lg:py-section-lg bg-surface">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-6">
        <ScrollReveal direction="up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-8">
            <div className="flex flex-col gap-2 md:gap-3">
              <span className="font-label text-label-md text-accent">معرض أعمالنا</span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-primary">
                أفكار تتحول إلى واجهات مميزة
              </h2>
            </div>
            <Link
              href="/portfolio"
              className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-on-accent px-5 py-2.5 md:px-6 md:py-3 rounded font-label text-label-md md:text-label-lg transition-all duration-150 hover:-translate-y-0.5 shrink-0 self-start md:self-auto"
            >
              <span>شاهد جميع الأعمال</span>
            </Link>
          </div>
        </ScrollReveal>

        {/* Category Filters */}
        <div className="flex overflow-x-auto no-scrollbar md:flex-wrap items-center gap-2 mb-6 md:mb-8 pb-1 -mx-4 px-4 md:mx-0 md:px-0">
          {PORTFOLIO_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`shrink-0 px-3.5 sm:px-4 py-2 rounded font-label text-label-sm sm:text-label-md transition-all duration-150 ${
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
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-4 sm:gap-5">
          {visibleItems.slice(0, 6).map((item, idx) => {
            const spanClass =
              filter === "all" && idx < 3
                ? idx === 0
                  ? "md:col-span-5 h-64 sm:h-72 md:h-80"
                  : idx === 1
                  ? "md:col-span-4 h-64 sm:h-72 md:h-80"
                  : "md:col-span-3 h-64 sm:h-72 md:h-80"
                : "md:col-span-4 h-64 sm:h-72";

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
                    className="opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-200 absolute top-3 left-3 z-20 w-9 h-9 rounded bg-surface/95 hover:bg-accent hover:text-on-accent text-primary flex items-center justify-center border border-border shadow-sm"
                  >
                    <span className="material-symbols-outlined text-title-lg">zoom_in</span>
                  </button>

                  <div className="opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200 absolute inset-0 bg-gradient-to-t from-primary-dark/95 via-primary/45 to-transparent md:bg-primary/80 p-4 sm:p-6 flex flex-col justify-end gap-1.5 sm:gap-2 text-on-primary">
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
            className="bg-surface border border-border rounded-md max-w-4xl w-full max-h-[90vh] overflow-y-auto flex flex-col"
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
