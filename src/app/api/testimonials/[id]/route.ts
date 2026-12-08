import { NextResponse } from "next/server";
import {
  deleteTestimonial,
  getTestimonialById,
  updateTestimonial,
} from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const numId = Number(id);
  const existing = await getTestimonialById(numId);
  if (!existing) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const body = await request.json();
  await updateTestimonial(numId, {
    client_name:
      body.client_name !== undefined ? String(body.client_name) : existing.client_name,
    business_name:
      body.business_name !== undefined
        ? String(body.business_name)
        : existing.business_name,
    rating: body.rating !== undefined ? Number(body.rating) : existing.rating,
    content: body.content !== undefined ? String(body.content) : existing.content,
    source: body.source !== undefined ? String(body.source) : existing.source,
    is_published:
      body.is_published !== undefined ? Number(body.is_published) : existing.is_published,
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
  await deleteTestimonial(Number(id));
  return NextResponse.json({ ok: true });
}
