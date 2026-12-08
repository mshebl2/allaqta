"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { ServiceItem, SiteSettings } from "@/lib/types";
import { MapPinIcon, PhoneCallIcon, WhatsAppIcon } from "./ModernIcons";

interface SiteHeaderProps {
  settings: SiteSettings;
  services: ServiceItem[];
}

export function SiteHeader({ settings, services }: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navClass = (href: string) =>
    isActive(href)
      ? "font-label text-label-lg text-accent border-b-2 border-accent py-1 transition-colors"
      : "font-label text-label-lg text-primary hover:text-accent transition-colors py-1";

  return (
    <>
      {/* Top Navy Bar */}
      <div className="bg-primary text-on-primary border-b border-primary-dark">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 h-11 flex items-center justify-between text-label-sm">
          <div className="flex items-center gap-4 lg:gap-6">
            <span className="inline-flex items-center gap-1.5">
              <MapPinIcon className="w-4 h-4 text-accent shrink-0" />
              <span className="truncate max-w-[180px] sm:max-w-none">{settings.city}</span>
            </span>
            <a
              href={`tel:${settings.phone}`}
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-accent px-2.5 py-1 rounded transition-colors"
            >
              <PhoneCallIcon className="w-3.5 h-3.5 text-on-primary" />
              <span dir="ltr" className="font-mono text-mono-sm tabular-nums font-medium">
                {settings.phone}
              </span>
            </a>
          </div>
          <div className="hidden sm:flex items-center gap-3">
            <a
              href={`https://wa.me/${settings.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-3 py-1 rounded font-label text-label-sm transition-colors"
            >
              <WhatsAppIcon className="w-3.5 h-3.5" />
              <span>واتساب مباشر</span>
            </a>
            <a
              href={settings.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-primary-soft transition-colors"
            >
              <MapPinIcon className="w-3.5 h-3.5" />
              <span>خرائط جوجل</span>
            </a>
          </div>
        </div>
      </div>

      {/* Sticky White Header */}
      <header className="sticky top-0 z-50 bg-surface border-b border-border">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 h-16 lg:h-20 flex items-center justify-between gap-4 lg:gap-6 relative">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center shrink-0"
            aria-label="اللقطة - الصفحة الرئيسية"
          >
            <img
              src="/images/logo.png"
              alt="شعار اللقطة للوحات والحروف البارزة"
              className="h-10 lg:h-12 w-auto object-contain"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="التنقل الرئيسي" className="hidden lg:flex items-center gap-7">
            <Link href="/" className={navClass("/")}>
              الرئيسية
            </Link>
            <Link href="/about" className={navClass("/about")}>
              من نحن
            </Link>

            {/* Services with Mega Menu */}
            <div className="relative group">
              <Link
                href="/services"
                className={`inline-flex items-center gap-1 ${navClass("/services")}`}
              >
                <span>خدماتنا</span>
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  expand_more
                </span>
              </Link>

              <div className="hidden group-hover:block absolute top-full right-0 pt-3 w-[760px] z-50">
                <div className="bg-surface border border-border rounded-md shadow-sm p-6">
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-border">
                    <span className="font-title text-title-md text-primary">
                      حلول اللقطة المتكاملة للوحات والواجهات
                    </span>
                    <Link
                      href="/services"
                      className="font-label text-label-md text-accent hover:underline"
                    >
                      عرض جميع الخدمات
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {services.map((service, idx) => (
                      <Link
                        key={service.id}
                        href={`/services/${service.slug}`}
                        className={`flex items-center gap-3 p-2 rounded hover:bg-surface-secondary transition-colors ${
                          idx === services.length - 1 && services.length % 2 === 1
                            ? "col-span-2"
                            : ""
                        }`}
                      >
                        <img
                          src={service.image_url}
                          alt={service.title}
                          className="w-14 h-12 rounded-sm object-cover shrink-0 border border-border"
                        />
                        <div>
                          <p className="font-label text-label-lg text-primary">{service.title}</p>
                          <p className="font-body text-label-sm text-on-surface-secondary">
                            {service.mega_subtitle || service.short_desc}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <Link href="/portfolio" className={navClass("/portfolio")}>
              أعمالنا
            </Link>
            <Link href="/industries" className={navClass("/industries")}>
              القطاعات
            </Link>
            <Link href="/blog" className={navClass("/blog")}>
              المدونة
            </Link>
            <Link href="/contact" className={navClass("/contact")}>
              اتصل بنا
            </Link>
          </nav>

          {/* Desktop & Mobile CTA + Mobile Drawer Trigger */}
          <div className="flex items-center gap-2 lg:gap-3 shrink-0">
            <Link
              href="/request-quote"
              className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-on-accent px-3.5 lg:px-5 py-2 lg:py-2.5 rounded font-label text-label-md lg:text-label-lg transition-colors duration-state-change"
            >
              <span className="hidden sm:inline">اطلب عرض سعر</span>
              <span className="sm:hidden">عرض سعر</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="فتح القائمة"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-border text-primary hover:bg-surface-secondary"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                menu
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-primary text-on-primary flex flex-col justify-between p-6 overflow-y-auto">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-primary-soft/20">
              <span className="font-headline text-title-lg text-on-primary">القائمة الرئيسية</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="إغلاق القائمة"
                className="w-10 h-10 rounded border border-primary-soft/30 flex items-center justify-center"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <nav className="flex flex-col gap-3 mt-6 font-headline text-title-lg">
              {[
                { href: "/", label: "الرئيسية" },
                { href: "/about", label: "من نحن" },
                { href: "/services", label: "خدماتنا" },
                { href: "/portfolio", label: "أعمالنا" },
                { href: "/industries", label: "القطاعات" },
                { href: "/blog", label: "المدونة" },
                { href: "/contact", label: "اتصل بنا" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-2.5 border-b border-primary-soft/15 ${
                    isActive(link.href) ? "text-accent-soft" : "text-on-primary"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex flex-col gap-3 pt-6">
            <Link
              href="/request-quote"
              onClick={() => setMobileOpen(false)}
              className="w-full text-center bg-accent hover:bg-accent-hover text-on-accent py-3.5 rounded font-label text-label-lg"
            >
              اطلب عرض سعر الآن
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="w-full text-center border border-primary-soft/30 text-primary-soft py-2.5 rounded font-label text-label-md"
            >
              لوحة التحكم
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
