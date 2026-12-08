import Link from "next/link";
import { getSiteSettings } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { ContactForm } from "@/components/ContactForm";
import {
  ExternalLinkIcon,
  MapPinIcon,
  PhoneCallIcon,
  WhatsAppIcon,
} from "@/components/ModernIcons";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "اتصل بنا | اللقطة جدة",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <PublicShell>
      <div className="py-12">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="mb-10 flex flex-col gap-2">
            <nav className="flex items-center gap-2 font-label text-label-sm text-on-surface-secondary">
              <Link href="/" className="hover:text-primary">
                الرئيسية
              </Link>
              <span>/</span>
              <span className="text-primary">اتصل بنا</span>
            </nav>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-primary">
              تواصل مع فريق اللقطة في جدة
            </h1>
            <p className="font-body text-body-md text-on-surface-secondary">
              يسعدنا استقبال استفساراتكم ومناقشة مشاريع اللوحات والواجهات التجارية.
            </p>
          </div>

          {/* 3 Modern Contact Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <a
              href={`tel:${settings.phone}`}
              className="group bg-primary hover:bg-primary-dark text-on-primary border border-primary rounded-md p-6 flex items-center gap-4 transition-all duration-200 hover:-translate-y-1"
            >
              <div className="w-14 h-14 rounded-md bg-accent text-on-accent flex items-center justify-center shrink-0">
                <PhoneCallIcon className="w-7 h-7" />
              </div>
              <div>
                <h2 className="font-title text-title-md text-on-primary">الاتصال المباشر</h2>
                <p dir="ltr" className="font-mono text-title-md text-primary-soft mt-0.5 text-right tabular-nums">
                  {settings.phone}
                </p>
              </div>
            </a>

            <a
              href={`https://wa.me/${settings.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-[#25D366] hover:bg-[#1ebe5d] text-white border border-[#1da851] rounded-md p-6 flex items-center gap-4 transition-all duration-200 hover:-translate-y-1"
            >
              <div className="w-14 h-14 rounded-md bg-white/20 text-white flex items-center justify-center shrink-0">
                <WhatsAppIcon className="w-8 h-8" />
              </div>
              <div>
                <h2 className="font-title text-title-md text-white">واتساب مباشر</h2>
                <p className="font-body text-body-sm text-white/90 mt-0.5">
                  تواصل فوري وإرسال صور الموقع
                </p>
              </div>
            </a>

            <a
              href={settings.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-surface-secondary border border-border hover:border-primary rounded-md p-6 flex items-center gap-4 transition-all duration-200 hover:-translate-y-1"
            >
              <div className="w-14 h-14 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
                <MapPinIcon className="w-7 h-7" />
              </div>
              <div>
                <h2 className="font-title text-title-md text-primary">الموقع على الخريطة</h2>
                <p className="font-body text-body-sm text-on-surface-secondary mt-0.5">
                  {settings.city}
                </p>
              </div>
            </a>
          </div>

          {/* Contact Form & LIVE Google Map */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <ContactForm whatsapp={settings.whatsapp} />

            <div className="lg:col-span-6 bg-surface-secondary border border-border rounded-md p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-primary">
                  <MapPinIcon className="w-5 h-5 text-accent" />
                  <h2 className="font-title text-title-md">موقعنا في جدة — خرائط جوجل</h2>
                </div>
                <a
                  href={settings.maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 bg-surface border border-border hover:border-primary text-primary px-3 py-1.5 rounded font-label text-label-sm transition-colors"
                >
                  <span>فتح الخريطة</span>
                  <ExternalLinkIcon className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="flex-1 min-h-[340px] rounded overflow-hidden border border-border bg-surface">
                <iframe
                  src={settings.maps_embed_url}
                  title="موقع اللقطة لتركيب لوحات المحلات والحروف البارزة"
                  className="w-full h-full min-h-[340px] border-0"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
