import { NextResponse } from "next/server";
import { createPortfolioItem, getPortfolioItems } from "@/lib/db";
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
  const items = await getPortfolioItems(category);
  return NextResponse.json({ items });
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
    const gallery =
      Array.isArray(body.gallery) && body.gallery.length > 0 ? body.gallery : [imageUrl];

    const id = await createPortfolioItem({
      slug,
      title,
      category,
      category_label: String(body.category_label || CATEGORY_LABELS[category] || category),
      summary: String(body.summary || ""),
      description: String(body.description || ""),
      materials: String(body.materials || ""),
      lighting: String(body.lighting || ""),
      location: String(body.location || "جدة، السعودية"),
      image_url: imageUrl,
      gallery,
      col_span: String(body.col_span || "md:col-span-4"),
      is_featured: body.is_featured === 0 ? 0 : 1,
      is_demo: body.is_demo === 0 ? 0 : 1,
      sort_order: Number(body.sort_order || 10),
    });

    return NextResponse.json({ id, slug }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "تعذر إضافة العمل" }, { status: 400 });
  }
}
