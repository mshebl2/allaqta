import Link from "next/link";
import { getPortfolioItems } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { PortfolioCatalog } from "@/components/PortfolioCatalog";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "معرض أعمالنا | اللقطة جدة",
};

export default async function PortfolioPage() {
  const items = await getPortfolioItems();

  return (
    <PublicShell>
      <section className="bg-primary text-on-primary py-14">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-4">
          <nav className="flex items-center gap-2 font-label text-label-sm text-primary-soft">
            <Link href="/" className="hover:text-on-primary">
              الرئيسية
            </Link>
            <span>/</span>
            <span className="text-on-primary">معرض أعمالنا</span>
          </nav>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-primary">
            أفكار تتحول إلى واجهات مميزة
          </h1>
          <p className="font-body text-body-md text-primary-soft max-w-2xl">
            لقطات واقعية من مشاريع اللوحات والحروف البارزة والكلادنج وتسوير المشاريع المنفذة بواسطة اللقطة في جدة والمملكة.
          </p>
        </div>
      </section>

      <PortfolioCatalog items={items} />
    </PublicShell>
  );
}
