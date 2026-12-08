import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { setAdminSessionCookie, verifyPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (!username || !password) {
      return NextResponse.json(
        { error: "يرجى إدخال اسم المستخدم وكلمة المرور" },
        { status: 400 }
      );
    }

    const db = getDb();
    const userRow = db
      .prepare("SELECT id, username, full_name, email, password_hash, role FROM users WHERE username = ? OR email = ?")
      .get(username, username) as
      | {
          id: number;
          username: string;
          full_name: string;
          email: string;
          password_hash: string;
          role: string;
        }
      | undefined;

    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      return NextResponse.json(
        { error: "اسم المستخدم أو كلمة المرور غير صحيحة" },
        { status: 401 }
      );
    }

    const user = {
      id: userRow.id,
      username: userRow.username,
      full_name: userRow.full_name,
      email: userRow.email,
      role: userRow.role,
    };

    await setAdminSessionCookie(user);
    return NextResponse.json({ user });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "حدث خطأ أثناء تسجيل الدخول" },
      { status: 500 }
    );
  }
}
