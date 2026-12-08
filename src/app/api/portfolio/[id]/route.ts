import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";

const CATEGORY_LABELS: Record<string, string> = {
  channel: "الحروف البارزة",
  signs: "لوحات المحلات",
  cladding: "الكلادنج",
  fencing: "تسوير المشاريع",
  printing: "الطباعة والاستيكرات",
  decor: "الديكورات",
};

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
    .prepare("SELECT * FROM portfolio_items WHERE id = ?")
    .get(numId) as Record<string, unknown> | undefined;

  if (!existing) {
    return NextResponse.json({ error: "المشروع غير موجود" }, { status: 404 });
  }

  const body = await request.json();
  const category = body.category !== undefined ? String(body.category) : String(existing.category);
  const imageUrl = body.image_url !== undefined ? String(body.image_url) : String(existing.image_url);

  db.prepare(`
    UPDATE portfolio_items SET
      title = ?, category = ?, category_label = ?, summary = ?, description = ?,
      materials = ?, lighting = ?, location = ?, image_url = ?, gallery_json = ?,
      is_featured = ?, is_demo = ?, sort_order = ?
    WHERE id = ?
  `).run(
    body.title !== undefined ? String(body.title) : String(existing.title),
    category,
    body.category_label !== undefined
      ? String(body.category_label)
      : CATEGORY_LABELS[category] || String(existing.category_label),
    body.summary !== undefined ? String(body.summary) : String(existing.summary),
    body.description !== undefined ? String(body.description) : String(existing.description),
    body.materials !== undefined ? String(body.materials) : String(existing.materials),
    body.lighting !== undefined ? String(body.lighting) : String(existing.lighting),
    body.location !== undefined ? String(body.location) : String(existing.location),
    imageUrl,
    Array.isArray(body.gallery) ? JSON.stringify(body.gallery) : String(existing.gallery_json),
    body.is_featured !== undefined ? Number(body.is_featured) : Number(existing.is_featured),
    body.is_demo !== undefined ? Number(body.is_demo) : Number(existing.is_demo),
    body.sort_order !== undefined ? Number(body.sort_order) : Number(existing.sort_order),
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
  db.prepare("DELETE FROM portfolio_items WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
