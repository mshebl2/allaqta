import { NextResponse } from "next/server";
import { createContactMessage, getContactMessages } from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || undefined;
  const messages = await getContactMessages(status);
  return NextResponse.json({ messages });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName || body.full_name || "").trim();
    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim();
    const subject = String(body.subject || "استفسار عام").trim();
    const preferredContact = String(
      body.preferredContact || body.preferred_contact || "whatsapp"
    ).trim();
    const district = String(body.district || "").trim();
    const attachmentUrl = String(body.attachmentUrl || body.attachment_url || "").trim();
    const message = String(body.message || "").trim();

    if (!fullName || !phone || !message) {
      return NextResponse.json(
        { error: "يرجى تعبئة الاسم ورقم الجوال ونص الرسالة." },
        { status: 400 }
      );
    }

    const id = await createContactMessage({
      full_name: fullName,
      phone,
      email,
      subject,
      preferred_contact: preferredContact,
      district,
      attachment_url: attachmentUrl,
      message,
    });

    return NextResponse.json(
      {
        id,
        message: "تم استلام رسالتك بنجاح، وسيتواصل معك فريق اللقطة عبر وسيلتك المفضلة قريبًا.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Message POST error:", err);
    return NextResponse.json({ error: "تعذر إرسال الرسالة" }, { status: 500 });
  }
}
