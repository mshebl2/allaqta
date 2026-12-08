"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpIcon, PhoneCallIcon, WhatsAppIcon } from "./ModernIcons";

interface ScrollRevealProps {
  children: React.ReactNode;
  direction?: "up" | "right" | "left" | "scale" | "none";
  delay?: number;
  className?: string;
}

export function ScrollReveal({
  children,
  direction = "up",
  delay = 0,
  className = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform =
    direction === "up"
      ? "translate-y-7"
      : direction === "right"
      ? "-translate-x-7"
      : direction === "left"
      ? "translate-x-7"
      : direction === "scale"
      ? "scale-95"
      : "";

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-500 ease-surface-enter will-change-transform ${
        visible ? "opacity-100 translate-y-0 translate-x-0 scale-100" : `opacity-0 ${hiddenTransform}`
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 z-[60] h-[3px] bg-transparent pointer-events-none"
    >
      <div
        className="h-full bg-accent transition-[width] duration-75 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function FloatingActions({
  whatsapp,
  phone,
}: {
  whatsapp: string;
  phone: string;
}) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    function onScroll() {
      setShowTop(window.scrollY > 400);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Desktop Floating Actions */}
      <div className="hidden lg:flex fixed bottom-6 left-6 z-40 flex-col items-end gap-3">
        {/* Ultra-Modern WhatsApp Button */}
        <a
          href={`https://wa.me/${whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="تواصل مباشر عبر واتساب"
          className="group relative flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white pl-4 pr-3.5 h-12 rounded-md border border-[#1da851] shadow-md transition-all duration-200 hover:-translate-y-0.5"
        >
          <span className="relative flex items-center justify-center">
            <span className="animate-ping absolute inline-flex h-7 w-7 rounded-full bg-white/40 opacity-75" />
            <WhatsAppIcon className="relative w-6 h-6" />
          </span>
          <div className="flex flex-col leading-tight text-right">
            <span className="font-label text-label-md font-bold">واتساب مباشر</span>
            <span className="font-body text-[11px] text-white/90">رد سريع ومعاينة</span>
          </div>
        </a>

        {/* Ultra-Modern Direct Call Button */}
        <a
          href={`tel:${phone}`}
          aria-label={`اتصال مباشر ${phone}`}
          className="group flex items-center gap-2.5 bg-primary hover:bg-accent text-on-primary pl-4 pr-3.5 h-12 rounded-md border border-primary-soft/20 shadow-md transition-all duration-200 hover:-translate-y-0.5"
        >
          <span className="w-8 h-8 rounded bg-white/15 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
            <PhoneCallIcon className="w-5 h-5" />
          </span>
          <div className="flex flex-col leading-tight text-right">
            <span className="font-label text-[11px] text-primary-soft group-hover:text-white/90">
              اتصال مباشر
            </span>
            <span dir="ltr" className="font-mono text-label-md font-semibold tabular-nums">
              {phone}
            </span>
          </div>
        </a>

        {/* Back to Top */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="العودة إلى الأعلى"
          title="العودة إلى الأعلى"
          className={`flex items-center justify-center w-11 h-11 rounded-md bg-surface hover:bg-primary hover:text-on-primary text-primary border border-border shadow-sm transition-all duration-200 ${
            showTop
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 translate-y-4 pointer-events-none"
          }`}
        >
          <ArrowUpIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile Circular Floating Actions (WhatsApp + Direct Call) */}
      <div
        aria-label="أزرار التواصل العائمة للجوال"
        className="flex lg:hidden fixed bottom-[calc(84px+env(safe-area-inset-bottom))] left-3.5 sm:left-4 z-30 flex-col items-center gap-2.5 sm:gap-3"
      >
        <a
          href={`https://wa.me/${whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="تواصل مباشر عبر واتساب"
          title="واتساب مباشر"
          className="group relative flex items-center justify-center w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full bg-[#25D366] hover:bg-[#1ebe5d] active:scale-95 text-white ring-2 ring-white/90 shadow-[0_8px_24px_rgba(37,211,102,0.42)] transition-all duration-200 ease-out"
        >
          <span
            aria-hidden="true"
            className="animate-ping absolute inset-0 rounded-full bg-[#25D366]/45"
          />
          <WhatsAppIcon className="relative w-6 h-6 transition-transform duration-200 group-hover:scale-110" />
        </a>

        <a
          href={`tel:${phone}`}
          aria-label={`اتصال مباشر ${phone}`}
          title="اتصال مباشر"
          className="group relative flex items-center justify-center w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full bg-primary hover:bg-accent active:scale-95 text-on-primary ring-2 ring-white/90 shadow-[0_8px_24px_rgba(20,36,67,0.34)] transition-all duration-200 ease-out"
        >
          <PhoneCallIcon className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-200 group-hover:scale-110" />
        </a>
      </div>
    </>
  );
}
