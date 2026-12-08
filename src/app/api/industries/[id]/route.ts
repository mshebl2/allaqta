import { NextResponse } from "next/server";
import { getIndustryById, updateIndustry } from "@/lib/db";
import { requireAdmin, revalidateSite } from "@/lib/api-helpers";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const numId = Number(id);
  const existing = await getIndustryById(numId);
  if (!existing) {
    return NextResponse.json({ error: "القطاع غير موجود" }, { status: 404 });
  }

  const body = await request.json();
  await updateIndustry(numId, {
    name: body.name !== undefined ? String(body.name) : existing.name,
    description:
      body.description !== undefined ? String(body.description) : existing.description,
    image_url:
      body.image_url !== undefined ? String(body.image_url) : existing.image_url,
    is_active:
      body.is_active !== undefined ? Number(body.is_active) : existing.is_active,
  });

  revalidateSite();
  return NextResponse.json({ ok: true });
}
