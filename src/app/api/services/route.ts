import { NextResponse } from "next/server";
import { getDb, getServices } from "@/lib/db";
import { requireAdmin, slugify } from "@/lib/api-helpers";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "1";
  return NextResponse.json({ services: getServices(all) });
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
    const db = getDb();
    const res = db
      .prepare(`
        INSERT INTO services (
          slug, title, short_desc, mega_subtitle, hero_title, hero_desc,
          icon, image_url, variations_json, tags_json, benefits_json, faqs_json,
          sort_order, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        slug,
        title,
        String(body.short_desc || ""),
        String(body.mega_subtitle || ""),
        String(body.hero_title || title),
        String(body.hero_desc || body.short_desc || ""),
        String(body.icon || "storefront"),
        String(body.image_url || "/images/service-commercial-signs.jpg"),
        JSON.stringify(Array.isArray(body.variations) ? body.variations : []),
        JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
        JSON.stringify(Array.isArray(body.benefits) ? body.benefits : []),
        JSON.stringify(Array.isArray(body.faqs) ? body.faqs : []),
        Number(body.sort_order || 10),
        body.is_active === 0 ? 0 : 1
      );
    return NextResponse.json({ id: Number(res.lastInsertRowid), slug }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "تعذر إنشاء الخدمة (قد يكون الرابط مكررًا)" }, { status: 400 });
  }
}
