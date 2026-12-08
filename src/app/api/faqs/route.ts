import { NextResponse } from "next/server";
import { createFaq, getFaqs } from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "1";
  const faqs = await getFaqs(!all);
  return NextResponse.json({ faqs });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  const question = String(body.question || "").trim();
  const answer = String(body.answer || "").trim();
  if (!question || !answer) {
    return NextResponse.json({ error: "السؤال والإجابة مطلوبان" }, { status: 400 });
  }

  const id = await createFaq({
    question,
    answer,
    sort_order: Number(body.sort_order || 10),
    is_active: body.is_active === 0 ? 0 : 1,
  });

  return NextResponse.json({ id }, { status: 201 });
}
