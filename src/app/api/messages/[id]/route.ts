import { NextResponse } from "next/server";
import {
  deleteContactMessage,
  getContactMessageById,
  updateContactMessage,
} from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";
import type { ContactMessage } from "@/lib/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const numId = Number(id);
  const body = await request.json();
  const existing = await getContactMessageById(numId);

  if (!existing) {
    return NextResponse.json({ error: "الرسالة غير موجودة" }, { status: 404 });
  }

  const status = ["unread", "read", "replied"].includes(body.status)
    ? (body.status as ContactMessage["status"])
    : existing.status;
  const adminNotes =
    typeof body.admin_notes === "string" ? body.admin_notes : existing.admin_notes;

  await updateContactMessage(numId, { status, admin_notes: adminNotes });
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  await deleteContactMessage(Number(id));
  return NextResponse.json({ ok: true });
}
