import { NextResponse } from "next/server";
import { deleteQuoteRequest, getQuoteRequestById, updateQuoteRequest } from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";
import type { QuoteRequest } from "@/lib/types";

const VALID_STATUSES: QuoteRequest["status"][] = [
  "new",
  "contacted",
  "quoted",
  "in_progress",
  "completed",
  "archived",
];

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
    const existing = await getQuoteRequestById(numId);
    if (!existing) {
      return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
    }

    const status =
      body.status && VALID_STATUSES.includes(body.status)
        ? (body.status as QuoteRequest["status"])
        : existing.status;
    const adminNotes =
      typeof body.admin_notes === "string" ? body.admin_notes : existing.admin_notes;

    await updateQuoteRequest(numId, { status, admin_notes: adminNotes });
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
  await deleteQuoteRequest(Number(id));
  return NextResponse.json({ ok: true });
}
