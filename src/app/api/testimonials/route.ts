import { NextResponse } from "next/server";
import { getDb, getTestimonials } from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "1";
  return NextResponse.json({ testimonials: getTestimonials(!all) });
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

  const db = getDb();
  const res = db
    .prepare(
      "INSERT INTO testimonials (client_name, business_name, rating, content, source, is_published) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .run(
      clientName,
      String(body.business_name || ""),
      Math.min(5, Math.max(1, Number(body.rating || 5))),
      content,
      String(body.source || "google_maps"),
      body.is_published === 1 ? 1 : 0
    );

  return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
}
