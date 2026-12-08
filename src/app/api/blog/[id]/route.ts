import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const numId = Number(id);
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM blog_posts WHERE id = ?")
    .get(numId) as Record<string, unknown> | undefined;

  if (!existing) {
    return NextResponse.json({ error: "المقال غير موجود" }, { status: 404 });
  }

  const body = await request.json();
  db.prepare(`
    UPDATE blog_posts SET
      title = ?, category = ?, excerpt = ?, content = ?, image_url = ?,
      is_published = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    body.title !== undefined ? String(body.title) : String(existing.title),
    body.category !== undefined ? String(body.category) : String(existing.category),
    body.excerpt !== undefined ? String(body.excerpt) : String(existing.excerpt),
    body.content !== undefined ? String(body.content) : String(existing.content),
    body.image_url !== undefined ? String(body.image_url) : String(existing.image_url),
    body.is_published !== undefined ? Number(body.is_published) : Number(existing.is_published),
    numId
  );

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM blog_posts WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
