import { NextResponse } from "next/server";
import { createTestimonial, getTestimonials } from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "1";
  const testimonials = await getTestimonials(!all);
  return NextResponse.json({ testimonials });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  const clientName = String(body.client_name || "").trim();
  const content = String(body.content || "").trim();
  if (!clientName || !content) {
    return NextResponse.json({ error: "اسم العميل ونص التقييم مطلوبان" }, { status: 400 });
  }

  const id = await createTestimonial({
    client_name: clientName,
    business_name: String(body.business_name || ""),
    rating: Math.min(5, Math.max(1, Number(body.rating || 5))),
    content,
    source: String(body.source || "google_maps"),
    is_published: body.is_published === 1 ? 1 : 0,
  });

  return NextResponse.json({ id }, { status: 201 });
}
