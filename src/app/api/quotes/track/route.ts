import { NextResponse } from "next/server";
import { getQuoteRequestById } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawId = (searchParams.get("id") || "").replace(/\D/g, "");
  const rawPhone = (searchParams.get("phone") || "").replace(/\D/g, "");

  if (!rawId || rawPhone.length < 4) {
    return NextResponse.json(
      { error: "يرجى إدخال رقم الطلب ورقم الجوال المسجل للتحقق." },
      { status: 400 }
    );
  }

  const row = await getQuoteRequestById(Number(rawId));
  if (!row) {
    return NextResponse.json(
      { error: "لم يتم العثور على طلب بهذا الرقم. يرجى التأكد من رقم الطلب." },
      { status: 404 }
    );
  }

  const storedDigits = row.phone.replace(/\D/g, "");
  const last4Match =
    storedDigits.slice(-4) === rawPhone.slice(-4) ||
    storedDigits.endsWith(rawPhone) ||
    rawPhone.endsWith(storedDigits);

  if (!last4Match) {
    return NextResponse.json(
      { error: "رقم الجوال غير مطابق لرقم الطلب المدخل." },
      { status: 403 }
    );
  }

  return NextResponse.json({
    quote: {
      id: row.id,
      full_name: row.full_name,
      service_type: row.service_type,
      location: row.location,
      dimensions: row.dimensions,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
    },
  });
}
