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
  const existing = db.prepare("SELECT * FROM testimonials WHERE id = ?").get(numId) as
    | Record<string, unknown>
    | undefined;
  if (!existing) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const body = await request.json();
  db.prepare(
    "UPDATE testimonials SET client_name = ?, business_name = ?, rating = ?, content = ?, source = ?, is_published = ? WHERE id = ?"
  ).run(
    body.client_name !== undefined ? String(body.client_name) : String(existing.client_name),
    body.business_name !== undefined ? String(body.business_name) : String(existing.business_name),
    body.rating !== undefined ? Number(body.rating) : Number(existing.rating),
    body.content !== undefined ? String(body.content) : String(existing.content),
    body.source !== undefined ? String(body.source) : String(existing.source),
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
  db.prepare("DELETE FROM testimonials WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
