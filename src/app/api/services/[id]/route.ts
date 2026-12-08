import { NextResponse } from "next/server";
import { deleteService, getServiceById, updateService } from "@/lib/db";
import { requireAdmin, revalidateSite, slugify } from "@/lib/api-helpers";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const numId = Number(id);
  const existing = await getServiceById(numId);
  if (!existing) {
    return NextResponse.json({ error: "الخدمة غير موجودة" }, { status: 404 });
  }

  try {
    const body = await request.json();
    await updateService(numId, {
      slug: body.slug ? slugify(String(body.slug)) : existing.slug,
      title: body.title !== undefined ? String(body.title) : existing.title,
      short_desc:
        body.short_desc !== undefined ? String(body.short_desc) : existing.short_desc,
      mega_subtitle:
        body.mega_subtitle !== undefined
          ? String(body.mega_subtitle)
          : existing.mega_subtitle,
      hero_title:
        body.hero_title !== undefined ? String(body.hero_title) : existing.hero_title,
      hero_desc:
        body.hero_desc !== undefined ? String(body.hero_desc) : existing.hero_desc,
      icon: body.icon !== undefined ? String(body.icon) : existing.icon,
      image_url:
        body.image_url !== undefined ? String(body.image_url) : existing.image_url,
      variations: Array.isArray(body.variations) ? body.variations : existing.variations,
      tags: Array.isArray(body.tags) ? body.tags : existing.tags,
      benefits: Array.isArray(body.benefits) ? body.benefits : existing.benefits,
      faqs: Array.isArray(body.faqs) ? body.faqs : existing.faqs,
      sort_order:
        body.sort_order !== undefined ? Number(body.sort_order) : existing.sort_order,
      is_active:
        body.is_active !== undefined ? Number(body.is_active) : existing.is_active,
    });
    revalidateSite();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "تعذر تحديث الخدمة" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  await deleteService(Number(id));
  return NextResponse.json({ ok: true });
}
