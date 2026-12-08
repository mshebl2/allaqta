"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { SiteSettings } from "@/lib/types";
import { PhoneCallIcon, QuoteIcon, WhatsAppIcon } from "./ModernIcons";

function HomeTabIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={active ? 1.8 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
      aria-hidden="true"
    >
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5Z" />
    </svg>
  );
}

function ServicesTabIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
    </svg>
  );
}

function PortfolioTabIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2.2 : 1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.5" fill={active ? "currentColor" : "none"} />
      <path d="m21 15-4.5-4.5a1.5 1.5 0 0 0-2.1 0L7 18" />
    </svg>
  );
}

function ContactTabIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
    </svg>
  );
}

export function MobileBottomBar({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const [contactOpen, setContactOpen] = useState(false);

  // Close quick contact sheet on route change
  useEffect(() => {
    setContactOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Backdrop when quick contact sheet is open */}
      {contactOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-primary-dark/40 backdrop-blur-[2px]"
          onClick={() => setContactOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Quick Contact Sheet (WhatsApp + Direct Call + Contact Page) */}
      {contactOpen && (
        <div
          role="dialog"
          aria-label="خيارات التواصل السريع"
          className="lg:hidden fixed bottom-[82px] inset-x-4 z-50 bg-surface border border-border rounded-md shadow-xl p-4 flex flex-col gap-2.5 animate-fade-in-up"
        >
          <div className="flex items-center justify-between pb-2 border-b border-border">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#25D366] opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#25D366]" />
              </span>
              <span className="font-title text-label-lg text-primary">
                تواصل سريع مع فريق اللقطة
              </span>
            </div>
            <button
              type="button"
              onClick={() => setContactOpen(false)}
              aria-label="إغلاق"
              className="w-7 h-7 rounded bg-surface-secondary text-on-surface-secondary hover:text-primary flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>

          <a
            href={`https://wa.me/${settings.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-4 py-3 rounded font-label text-label-md transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <WhatsAppIcon className="w-5 h-5 shrink-0" />
              <span>محادثة واتساب فورية</span>
            </span>
            <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded">رد سريع</span>
          </a>

          <a
            href={`tel:${settings.phone}`}
            className="flex items-center justify-between gap-3 bg-primary hover:bg-primary-dark text-on-primary px-4 py-3 rounded font-label text-label-md transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <PhoneCallIcon className="w-5 h-5 shrink-0" />
              <span>اتصال هاتفي مباشر</span>
            </span>
            <span dir="ltr" className="font-mono text-mono-sm tabular-nums text-primary-soft">
              {settings.phone}
            </span>
          </a>

          <Link
            href="/contact"
            onClick={() => setContactOpen(false)}
            className="flex items-center justify-between gap-3 bg-surface-secondary hover:bg-border/50 text-primary border border-border px-4 py-2.5 rounded font-label text-label-md transition-colors"
          >
            <span>إرسال رسالة أو موقعنا على الخريطة</span>
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          </Link>
        </div>
      )}

      {/* Modern App-Style Mobile Bottom Navigation Bar */}
      <nav
        aria-label="شريط التنقل السفلي"
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-surface/95 backdrop-blur-md border-t border-border shadow-[0_-6px_24px_rgba(20,36,67,0.09)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 items-end h-[66px] max-w-lg mx-auto px-1">
          {/* 1. Home */}
          <Link
            href="/"
            className={`relative flex flex-col items-center justify-center gap-1 h-full transition-colors ${
              isActive("/") ? "text-primary font-bold" : "text-on-surface-secondary hover:text-primary"
            }`}
          >
            {isActive("/") && (
              <span className="absolute top-0 inset-x-4 h-[2.5px] bg-accent rounded-b" />
            )}
            <HomeTabIcon active={isActive("/")} />
            <span className="font-label text-[11px] leading-none">الرئيسية</span>
          </Link>

          {/* 2. Services */}
          <Link
            href="/services"
            className={`relative flex flex-col items-center justify-center gap-1 h-full transition-colors ${
              isActive("/services")
                ? "text-primary font-bold"
                : "text-on-surface-secondary hover:text-primary"
            }`}
          >
            {isActive("/services") && (
              <span className="absolute top-0 inset-x-4 h-[2.5px] bg-accent rounded-b" />
            )}
            <ServicesTabIcon active={isActive("/services")} />
            <span className="font-label text-[11px] leading-none">خدماتنا</span>
          </Link>

          {/* 3. Center Featured CTA: Request Quote */}
          <Link
            href="/request-quote"
            className="relative flex flex-col items-center justify-end pb-2 h-full group"
          >
            <span
              className={`-mt-6 w-12 h-12 rounded-md flex items-center justify-center shadow-lg ring-4 ring-surface transition-transform duration-150 group-active:scale-95 ${
                isActive("/request-quote")
                  ? "bg-primary text-on-primary"
                  : "bg-accent hover:bg-accent-hover text-on-accent"
              }`}
            >
              <QuoteIcon className="w-6 h-6" />
            </span>
            <span
              className={`font-label text-[11px] font-bold leading-none mt-1.5 ${
                isActive("/request-quote") ? "text-primary" : "text-accent"
              }`}
            >
              عرض سعر
            </span>
          </Link>

          {/* 4. Portfolio */}
          <Link
            href="/portfolio"
            className={`relative flex flex-col items-center justify-center gap-1 h-full transition-colors ${
              isActive("/portfolio")
                ? "text-primary font-bold"
                : "text-on-surface-secondary hover:text-primary"
            }`}
          >
            {isActive("/portfolio") && (
              <span className="absolute top-0 inset-x-4 h-[2.5px] bg-accent rounded-b" />
            )}
            <PortfolioTabIcon active={isActive("/portfolio")} />
            <span className="font-label text-[11px] leading-none">أعمالنا</span>
          </Link>

          {/* 5. Quick Contact (WhatsApp + Call + Contact Page) */}
          <button
            type="button"
            onClick={() => setContactOpen((prev) => !prev)}
            aria-expanded={contactOpen}
            className={`relative flex flex-col items-center justify-center gap-1 h-full transition-colors ${
              contactOpen || isActive("/contact")
                ? "text-primary font-bold"
                : "text-on-surface-secondary hover:text-primary"
            }`}
          >
            {(contactOpen || isActive("/contact")) && (
              <span className="absolute top-0 inset-x-4 h-[2.5px] bg-[#25D366] rounded-b" />
            )}
            <span className="relative">
              <ContactTabIcon active={contactOpen || isActive("/contact")} />
              <span
                className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#25D366] ring-2 ring-surface"
                aria-hidden="true"
              />
            </span>
            <span className="font-label text-[11px] leading-none">تواصل</span>
          </button>
        </div>
      </nav>
    </>
  );
}
