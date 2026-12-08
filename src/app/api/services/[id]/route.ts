import { NextResponse } from "next/server";
import { getDb, getServiceById } from "@/lib/db";
import { requireAdmin, slugify } from "@/lib/api-helpers";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const numId = Number(id);
  const existing = getServiceById(numId);
  if (!existing) {
    return NextResponse.json({ error: "الخدمة غير موجودة" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const db = getDb();
    db.prepare(`
      UPDATE services SET
        slug = ?, title = ?, short_desc = ?, mega_subtitle = ?,
        hero_title = ?, hero_desc = ?, icon = ?, image_url = ?,
        variations_json = ?, tags_json = ?, benefits_json = ?, faqs_json = ?,
        sort_order = ?, is_active = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(
      body.slug ? slugify(String(body.slug)) : existing.slug,
      body.title !== undefined ? String(body.title) : existing.title,
      body.short_desc !== undefined ? String(body.short_desc) : existing.short_desc,
      body.mega_subtitle !== undefined ? String(body.mega_subtitle) : existing.mega_subtitle,
      body.hero_title !== undefined ? String(body.hero_title) : existing.hero_title,
      body.hero_desc !== undefined ? String(body.hero_desc) : existing.hero_desc,
      body.icon !== undefined ? String(body.icon) : existing.icon,
      body.image_url !== undefined ? String(body.image_url) : existing.image_url,
      JSON.stringify(Array.isArray(body.variations) ? body.variations : existing.variations),
      JSON.stringify(Array.isArray(body.tags) ? body.tags : existing.tags),
      JSON.stringify(Array.isArray(body.benefits) ? body.benefits : existing.benefits),
      JSON.stringify(Array.isArray(body.faqs) ? body.faqs : existing.faqs),
      body.sort_order !== undefined ? Number(body.sort_order) : existing.sort_order,
      body.is_active !== undefined ? Number(body.is_active) : existing.is_active,
      numId
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "تعذر تحديث الخدمة" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM services WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
