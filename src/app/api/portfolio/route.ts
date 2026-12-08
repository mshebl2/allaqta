import { NextResponse } from "next/server";
import { getDb, getPortfolioItems } from "@/lib/db";
import { requireAdmin, slugify } from "@/lib/api-helpers";

const CATEGORY_LABELS: Record<string, string> = {
  channel: "الحروف البارزة",
  signs: "لوحات المحلات",
  cladding: "الكلادنج",
  fencing: "تسوير المشاريع",
  printing: "الطباعة والاستيكرات",
  decor: "الديكورات",
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  return NextResponse.json({ items: getPortfolioItems(category) });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const category = String(body.category || "channel").trim();
    if (!title) {
      return NextResponse.json({ error: "عنوان العمل مطلوب" }, { status: 400 });
    }

    const slug = slugify(String(body.slug || `${title}-${Date.now()}`));
    const imageUrl = String(body.image_url || "/images/portfolio-restaurant.jpg");
    const gallery = Array.isArray(body.gallery) && body.gallery.length > 0 ? body.gallery : [imageUrl];

    const db = getDb();
    const res = db
      .prepare(`
        INSERT INTO portfolio_items (
          slug, title, category, category_label, summary, description,
          materials, lighting, location, image_url, gallery_json, col_span,
          is_featured, is_demo, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        slug,
        title,
        category,
        String(body.category_label || CATEGORY_LABELS[category] || category),
        String(body.summary || ""),
        String(body.description || ""),
        String(body.materials || ""),
        String(body.lighting || ""),
        String(body.location || "جدة، السعودية"),
        imageUrl,
        JSON.stringify(gallery),
        String(body.col_span || "md:col-span-4"),
        body.is_featured === 0 ? 0 : 1,
        body.is_demo === 0 ? 0 : 1,
        Number(body.sort_order || 10)
      );

    return NextResponse.json({ id: Number(res.lastInsertRowid), slug }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "تعذر إضافة العمل" }, { status: 400 });
  }
}
