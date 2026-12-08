import { NextResponse } from "next/server";
import {
  deletePortfolioItem,
  getPortfolioById,
  updatePortfolioItem,
} from "@/lib/db";
import { requireAdmin, revalidateSite } from "@/lib/api-helpers";

const CATEGORY_LABELS: Record<string, string> = {
  channel: "الحروف البارزة",
  signs: "لوحات المحلات",
  cladding: "الكلادنج",
  fencing: "تسوير المشاريع",
  printing: "الطباعة والاستيكرات",
  decor: "الديكورات",
};

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const numId = Number(id);
  const existing = await getPortfolioById(numId);

  if (!existing) {
    return NextResponse.json({ error: "المشروع غير موجود" }, { status: 404 });
  }

  const body = await request.json();
  const category =
    body.category !== undefined ? String(body.category) : existing.category;
  const imageUrl =
    body.image_url !== undefined ? String(body.image_url) : existing.image_url;

  await updatePortfolioItem(numId, {
    title: body.title !== undefined ? String(body.title) : existing.title,
    category,
    category_label:
      body.category_label !== undefined
        ? String(body.category_label)
        : CATEGORY_LABELS[category] || existing.category_label,
    summary: body.summary !== undefined ? String(body.summary) : existing.summary,
    description:
      body.description !== undefined ? String(body.description) : existing.description,
    materials:
      body.materials !== undefined ? String(body.materials) : existing.materials,
    lighting: body.lighting !== undefined ? String(body.lighting) : existing.lighting,
    location: body.location !== undefined ? String(body.location) : existing.location,
    image_url: imageUrl,
    gallery: Array.isArray(body.gallery) ? body.gallery : existing.gallery,
    is_featured:
      body.is_featured !== undefined ? Number(body.is_featured) : existing.is_featured,
    is_demo: body.is_demo !== undefined ? Number(body.is_demo) : existing.is_demo,
    sort_order:
      body.sort_order !== undefined ? Number(body.sort_order) : existing.sort_order,
  });

  revalidateSite();
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  await deletePortfolioItem(Number(id));
  return NextResponse.json({ ok: true });
}
