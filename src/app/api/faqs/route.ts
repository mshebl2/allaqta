import { NextResponse } from "next/server";
import { getDb, getFaqs } from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "1";
  return NextResponse.json({ faqs: getFaqs(!all) });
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

  const db = getDb();
  const res = db
    .prepare("INSERT INTO faqs (question, answer, sort_order, is_active) VALUES (?, ?, ?, ?)")
    .run(question, answer, Number(body.sort_order || 10), body.is_active === 0 ? 0 : 1);

  return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
}
