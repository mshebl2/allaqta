import { NextResponse } from "next/server";
import { getDashboardStats } from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const stats = await getDashboardStats();
  return NextResponse.json(stats);
}
