import { NextResponse } from "next/server";
import { getAdminSession } from "./auth";
import type { AdminUser } from "./types";

export async function requireAdmin(): Promise<
  { user: AdminUser; errorResponse?: never } | { user?: never; errorResponse: NextResponse }
> {
  const user = await getAdminSession();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { error: "يرجى تسجيل الدخول للوصول إلى لوحة التحكم" },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export function slugify(input: string): string {
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/[^\u0600-\u06FFa-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return cleaned || `item-${Date.now()}`;
}
