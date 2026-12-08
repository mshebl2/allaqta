import { NextResponse } from "next/server";
import { createQuoteRequest, getQuoteRequests } from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || undefined;
  const quotes = await getQuoteRequests(status);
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

    const id = await createQuoteRequest({
      full_name: fullName,
      company_name: String(body.companyName || body.company_name || "").trim(),
      phone,
      email: String(body.email || "").trim(),
      service_type: serviceType,
      business_type: String(body.businessType || body.business_type || "").trim(),
      location,
      dimensions: String(body.dimensions || "").trim(),
      budget: String(body.budget || "").trim(),
      details: String(body.details || "").trim(),
      site_photos: Array.isArray(body.sitePhotos) ? body.sitePhotos : [],
      design_files: Array.isArray(body.designFiles) ? body.designFiles : [],
      source: String(body.source || "quick_quote").trim(),
    });

    return NextResponse.json(
      {
        id,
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
