import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";

const VALID_STATUSES = ["new", "contacted", "quoted", "in_progress", "completed", "archived"];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const numId = Number(id);
  if (!numId) {
    return NextResponse.json({ error: "معرف غير صالح" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const db = getDb();
    const existing = db.prepare("SELECT * FROM quote_requests WHERE id = ?").get(numId);
    if (!existing) {
      return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
    }

    const status =
      body.status && VALID_STATUSES.includes(body.status)
        ? body.status
        : (existing as { status: string }).status;
    const adminNotes =
      typeof body.admin_notes === "string"
        ? body.admin_notes
        : (existing as { admin_notes: string }).admin_notes;

    db.prepare(
      "UPDATE quote_requests SET status = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(status, adminNotes, numId);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "تعذر تحديث الطلب" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const numId = Number(id);
  const db = getDb();
  db.prepare("DELETE FROM quote_requests WHERE id = ?").run(numId);
  return NextResponse.json({ ok: true });
}
