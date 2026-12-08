import { NextResponse } from "next/server";
import { deleteFaq, getFaqById, updateFaq } from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const numId = Number(id);
  const existing = await getFaqById(numId);
  if (!existing) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const body = await request.json();
  await updateFaq(numId, {
    question: body.question !== undefined ? String(body.question) : existing.question,
    answer: body.answer !== undefined ? String(body.answer) : existing.answer,
    sort_order:
      body.sort_order !== undefined ? Number(body.sort_order) : existing.sort_order,
    is_active:
      body.is_active !== undefined ? Number(body.is_active) : existing.is_active,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  await deleteFaq(Number(id));
  return NextResponse.json({ ok: true });
}
