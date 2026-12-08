import { NextResponse } from "next/server";
import { getDb, getQuoteRequests } from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || undefined;
  const quotes = getQuoteRequests(status);
  return NextResponse.json({ quotes });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName || body.full_name || "").trim();
    const phone = String(body.phone || "").trim();
    const serviceType = String(body.serviceType || body.service_type || "").trim();
    const location = String(body.location || "").trim();

    if (!fullName || !phone || !serviceType || !location) {
      return NextResponse.json(
        { error: "يرجى تعبئة جميع الحقول المطلوبة (الاسم، الجوال، الخدمة، الموقع)." },
        { status: 400 }
      );
    }

    const companyName = String(body.companyName || body.company_name || "").trim();
    const email = String(body.email || "").trim();
    const businessType = String(body.businessType || body.business_type || "").trim();
    const dimensions = String(body.dimensions || "").trim();
    const budget = String(body.budget || "").trim();
    const details = String(body.details || "").trim();
    const source = String(body.source || "quick_quote").trim();
    const sitePhotos = Array.isArray(body.sitePhotos) ? body.sitePhotos : [];
    const designFiles = Array.isArray(body.designFiles) ? body.designFiles : [];

    const db = getDb();
    const res = db
      .prepare(`
        INSERT INTO quote_requests (
          full_name, company_name, phone, email, service_type, business_type,
          location, dimensions, budget, details, site_photos_json, design_files_json, source
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        fullName,
        companyName,
        phone,
        email,
        serviceType,
        businessType,
        location,
        dimensions,
        budget,
        details,
        JSON.stringify(sitePhotos),
        JSON.stringify(designFiles),
        source
      );

    return NextResponse.json(
      {
        id: Number(res.lastInsertRowid),
        message: "تم استلام تفاصيل مشروعك بنجاح. سيتواصل معك فريق اللقطة في أقرب وقت.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Quote POST error:", err);
    return NextResponse.json(
      { error: "حدث خطأ أثناء إرسال الطلب، يرجى المحاولة مجددًا." },
      { status: 500 }
    );
  }
}
