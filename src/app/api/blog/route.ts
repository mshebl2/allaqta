import { NextResponse } from "next/server";
import { createBlogPost, getBlogPosts } from "@/lib/db";
import { requireAdmin, slugify } from "@/lib/api-helpers";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "1";
  const posts = await getBlogPosts(!all);
  return NextResponse.json({ posts });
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
    const id = await createBlogPost({
      slug,
      title,
      category: String(body.category || "لوحات المحلات"),
      excerpt: String(body.excerpt || ""),
      content: String(body.content || ""),
      image_url: String(body.image_url || "/images/blog-shop-sign.jpg"),
      is_published: body.is_published === 0 ? 0 : 1,
    });
    return NextResponse.json({ id, slug }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "تعذر إضافة المقال" }, { status: 400 });
  }
}
