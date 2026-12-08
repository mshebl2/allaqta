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
  const body = await request.json();
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM contact_messages WHERE id = ?")
    .get(numId) as { status: string; admin_notes: string } | undefined;

  if (!existing) {
    return NextResponse.json({ error: "الرسالة غير موجودة" }, { status: 404 });
  }

  const status = ["unread", "read", "replied"].includes(body.status)
    ? body.status
    : existing.status;
  const adminNotes =
    typeof body.admin_notes === "string" ? body.admin_notes : existing.admin_notes;

  db.prepare("UPDATE contact_messages SET status = ?, admin_notes = ? WHERE id = ?").run(
    status,
    adminNotes,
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
  db.prepare("DELETE FROM contact_messages WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
