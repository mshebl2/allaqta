import { NextResponse } from "next/server";
import { createService, getServices } from "@/lib/db";
import { requireAdmin, slugify } from "@/lib/api-helpers";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "1";
  const services = await getServices(all);
  return NextResponse.json({ services });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "عنوان الخدمة مطلوب" }, { status: 400 });
    }
    const slug = slugify(String(body.slug || title));
    const id = await createService({
      slug,
      title,
      short_desc: String(body.short_desc || ""),
      mega_subtitle: String(body.mega_subtitle || ""),
      hero_title: String(body.hero_title || title),
      hero_desc: String(body.hero_desc || body.short_desc || ""),
      icon: String(body.icon || "storefront"),
      image_url: String(body.image_url || "/images/service-commercial-signs.jpg"),
      variations: Array.isArray(body.variations) ? body.variations : [],
      tags: Array.isArray(body.tags) ? body.tags : [],
      benefits: Array.isArray(body.benefits) ? body.benefits : [],
      faqs: Array.isArray(body.faqs) ? body.faqs : [],
      sort_order: Number(body.sort_order || 10),
      is_active: body.is_active === 0 ? 0 : 1,
    });
    return NextResponse.json({ id, slug }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "تعذر إنشاء الخدمة (قد يكون الرابط مكررًا)" },
      { status: 400 }
    );
  }
}
