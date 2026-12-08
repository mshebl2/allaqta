import { NextResponse } from "next/server";
import { getBlogPosts, getDb } from "@/lib/db";
import { requireAdmin, slugify } from "@/lib/api-helpers";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "1";
  return NextResponse.json({ posts: getBlogPosts(!all) });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "عنوان المقال مطلوب" }, { status: 400 });
    }
    const slug = slugify(String(body.slug || `${title}-${Date.now()}`));
    const db = getDb();
    const res = db
      .prepare(`
        INSERT INTO blog_posts (slug, title, category, excerpt, content, image_url, is_published)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        slug,
        title,
        String(body.category || "لوحات المحلات"),
        String(body.excerpt || ""),
        String(body.content || ""),
        String(body.image_url || "/images/blog-shop-sign.jpg"),
        body.is_published === 0 ? 0 : 1
      );
    return NextResponse.json({ id: Number(res.lastInsertRowid), slug }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "تعذر إضافة المقال" }, { status: 400 });
  }
}
