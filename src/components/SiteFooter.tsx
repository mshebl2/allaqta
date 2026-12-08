import Link from "next/link";
import type { ServiceItem, SiteSettings } from "@/lib/types";
import { MapPinIcon, PhoneCallIcon, WhatsAppIcon } from "./ModernIcons";

interface SiteFooterProps {
  settings: SiteSettings;
  services: ServiceItem[];
}

export function SiteFooter({ settings, services }: SiteFooterProps) {
  return (
    <footer className="bg-primary-dark text-on-primary pt-12 lg:pt-16 pb-[calc(88px+env(safe-area-inset-bottom))] lg:pb-8 border-t border-primary-soft/15">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 lg:pb-12 border-b border-primary-soft/15">
          {/* Column 1 */}
          <div className="flex flex-col gap-4">
            <div className="bg-surface rounded p-2.5 inline-flex self-start">
              <img
                src={settings.site_logo_url || "/images/logo.png"}
                alt="شعار اللقطة"
                loading="lazy"
                decoding="async"
                className="h-10 w-auto object-contain"
              />
            </div>
            <p className="font-body text-body-sm text-primary-soft">
              {settings.footer_description}
            </p>
          </div>

          {/* Column 2 */}
          <div className="flex flex-col gap-3">
            <h3 className="font-title text-title-md text-on-primary">روابط سريعة</h3>
            <ul className="flex flex-col gap-2 font-body text-body-sm text-primary-soft">
              <li>
                <Link href="/" className="hover:text-on-primary transition-colors">
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-on-primary transition-colors">
                  من نحن
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="hover:text-on-primary transition-colors">
                  أعمالنا
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-on-primary transition-colors">
                  المدونة
                </Link>
              </li>
              <li>
                <Link href="/request-quote" className="hover:text-on-primary transition-colors">
                  طلب عرض سعر
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 */}
          <div className="flex flex-col gap-3">
            <h3 className="font-title text-title-md text-on-primary">خدماتنا</h3>
            <ul className="flex flex-col gap-2 font-body text-body-sm text-primary-soft">
              {services.slice(0, 5).map((service) => (
                <li key={service.id}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="hover:text-on-primary transition-colors"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 */}
          <div className="flex flex-col gap-3">
            <h3 className="font-title text-title-md text-on-primary">القطاعات التي نخدمها</h3>
            <ul className="flex flex-col gap-2 font-body text-body-sm text-primary-soft">
              <li>
                <Link href="/industries" className="hover:text-on-primary transition-colors">
                  المطاعم والكافيهات
                </Link>
              </li>
              <li>
                <Link href="/industries" className="hover:text-on-primary transition-colors">
                  المحلات التجارية
                </Link>
              </li>
              <li>
                <Link href="/industries" className="hover:text-on-primary transition-colors">
                  الصيدليات والمراكز الطبية
                </Link>
              </li>
              <li>
                <Link href="/industries" className="hover:text-on-primary transition-colors">
                  الشركات والمؤسسات
                </Link>
              </li>
              <li>
                <Link href="/industries" className="hover:text-on-primary transition-colors">
                  المشاريع الإنشائية
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5 */}
          <div className="flex flex-col gap-3">
            <h3 className="font-title text-title-md text-on-primary">تواصل معنا</h3>
            <ul className="flex flex-col gap-3 font-body text-body-sm text-primary-soft">
              <li className="flex items-center gap-2.5">
                <MapPinIcon className="w-4 h-4 text-accent shrink-0" />
                <span>{settings.city}</span>
              </li>
              <li>
                <a
                  href={`tel:${settings.phone}`}
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-accent text-on-primary px-3 py-1.5 rounded transition-colors"
                >
                  <PhoneCallIcon className="w-4 h-4 shrink-0" />
                  <span dir="ltr" className="font-mono tabular-nums">
                    {settings.phone}
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${settings.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-3 py-1.5 rounded font-label transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>واتساب مباشر</span>
                </a>
              </li>
              <li>
                <a
                  href={settings.maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-on-primary transition-colors"
                >
                  <MapPinIcon className="w-4 h-4 text-accent shrink-0" />
                  <span>موقعنا على خرائط جوجل</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-right font-body text-body-sm text-primary-soft">
          <p>{settings.footer_copyright}</p>
          <a
            href="https://wa.me/966543907572"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-primary-soft hover:text-on-primary transition-colors"
          >
            <span>صمم بواسطة</span>
            <span className="font-semibold text-on-primary underline underline-offset-4 decoration-accent/80">
              رواد الرقمية
            </span>
          </a>
          <div className="flex items-center gap-5">
            <Link href="/privacy-policy" className="hover:text-on-primary transition-colors">
              سياسة الخصوصية
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
