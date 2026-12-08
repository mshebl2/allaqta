import { NextResponse } from "next/server";
import { getAdminSession, hashPassword, verifyPassword } from "@/lib/auth";
import { getUserPasswordHashById, updateUserPasswordHash } from "@/lib/db";

export async function GET() {
  const user = await getAdminSession();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const user = await getAdminSession();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "يجب أن تتكون كلمة المرور الجديدة من 6 أحرف على الأقل" },
        { status: 400 }
      );
    }

    const storedHash = await getUserPasswordHashById(user.id);
    if (!storedHash || !verifyPassword(currentPassword, storedHash)) {
      return NextResponse.json(
        { error: "كلمة المرور الحالية غير صحيحة" },
        { status: 400 }
      );
    }

    const newHash = hashPassword(newPassword);
    await updateUserPasswordHash(user.id, newHash);
    return NextResponse.json({ ok: true, message: "تم تحديث كلمة المرور بنجاح" });
  } catch {
    return NextResponse.json({ error: "تعذر تحديث كلمة المرور" }, { status: 500 });
  }
}
