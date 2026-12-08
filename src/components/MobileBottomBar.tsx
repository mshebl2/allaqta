import Link from "next/link";
import type { SiteSettings } from "@/lib/types";
import { PhoneCallIcon, QuoteIcon, WhatsAppIcon } from "./ModernIcons";

export function MobileBottomBar({ settings }: { settings: SiteSettings }) {
  return (
    <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t border-border grid grid-cols-3 h-16 shadow-md">
      <a
        href={`tel:${settings.phone}`}
        className="flex items-center justify-center gap-2 bg-primary text-on-primary font-label text-label-md hover:bg-primary-dark transition-colors"
      >
        <PhoneCallIcon className="w-5 h-5" />
        <span>اتصال</span>
      </a>
      <a
        href={`https://wa.me/${settings.whatsapp}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-label text-label-md transition-colors"
      >
        <WhatsAppIcon className="w-5 h-5" />
        <span>واتساب</span>
      </a>
      <Link
        href="/request-quote"
        className="flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-on-accent font-label text-label-md transition-colors"
      >
        <QuoteIcon className="w-5 h-5" />
        <span>عرض سعر</span>
      </Link>
    </div>
  );
}
