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
  const existing = db.prepare("SELECT * FROM faqs WHERE id = ?").get(numId) as
    | Record<string, unknown>
    | undefined;
  if (!existing) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const body = await request.json();
  db.prepare(
    "UPDATE faqs SET question = ?, answer = ?, sort_order = ?, is_active = ? WHERE id = ?"
  ).run(
    body.question !== undefined ? String(body.question) : String(existing.question),
    body.answer !== undefined ? String(body.answer) : String(existing.answer),
    body.sort_order !== undefined ? Number(body.sort_order) : Number(existing.sort_order),
    body.is_active !== undefined ? Number(body.is_active) : Number(existing.is_active),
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
  db.prepare("DELETE FROM faqs WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
