import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isCloudinaryEnabled } from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

export async function GET() {
  const hasMongoUri = Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim());
  const cloudinaryConfigured = isCloudinaryEnabled();

  let dbConnected = false;
  let dbError: string | null = null;

  if (!hasMongoUri) {
    dbError = "MONGODB_URI environment variable is not set.";
  } else {
    try {
      const db = await getDb(true);
      await db.command({ ping: 1 });
      dbConnected = true;
    } catch (err) {
      dbError = err instanceof Error ? err.message : "Unknown MongoDB connection error";
    }
  }

  return NextResponse.json(
    {
      ok: dbConnected,
      mongodb: {
        configured: hasMongoUri,
        connected: dbConnected,
        dbName: (process.env.MONGODB_DB || "al_laqta").trim() || "al_laqta",
        error: dbError,
      },
      cloudinary: {
        configured: cloudinaryConfigured,
      },
    },
    { status: dbConnected ? 200 : 503 }
  );
}
