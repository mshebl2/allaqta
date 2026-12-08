import { NextResponse } from "next/server";
import { getIndustries } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "1";
  const industries = await getIndustries(!all);
  return NextResponse.json({ industries });
}
