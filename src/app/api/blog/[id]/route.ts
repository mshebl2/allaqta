import { NextResponse } from "next/server";
import { deleteBlogPost, getBlogPostById, updateBlogPost } from "@/lib/db";
import { requireAdmin, revalidateSite } from "@/lib/api-helpers";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const numId = Number(id);
  const existing = await getBlogPostById(numId);

  if (!existing) {
    return NextResponse.json({ error: "المقال غير موجود" }, { status: 404 });
  }

  const body = await request.json();
  await updateBlogPost(numId, {
    title: body.title !== undefined ? String(body.title) : existing.title,
    category: body.category !== undefined ? String(body.category) : existing.category,
    excerpt: body.excerpt !== undefined ? String(body.excerpt) : existing.excerpt,
    content: body.content !== undefined ? String(body.content) : existing.content,
    image_url: body.image_url !== undefined ? String(body.image_url) : existing.image_url,
    is_published:
      body.is_published !== undefined ? Number(body.is_published) : existing.is_published,
  });

  revalidateSite();
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  await deleteBlogPost(Number(id));
  return NextResponse.json({ ok: true });
}
