import { getServices, getSiteSettings } from "@/lib/db";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { MobileBottomBar } from "./MobileBottomBar";
import { FloatingActions, ScrollProgressBar } from "./MotionPrimitives";

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([
    getSiteSettings(),
    getServices(false),
  ]);

  return (
    <>
      <ScrollProgressBar />
      <SiteHeader settings={settings} services={services} />
      <main id="top" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} services={services} />
      <MobileBottomBar settings={settings} />
      <FloatingActions whatsapp={settings.whatsapp} phone={settings.phone} />
    </>
  );
}
