import { NextResponse } from "next/server";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { isCloudinaryEnabled, uploadBufferToCloudinary } from "@/lib/cloudinary";

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg"]);
const RAW_EXT = new Set([".pdf", ".ai"]);
const ALLOWED_EXT = new Set([...IMAGE_EXT, ...RAW_EXT]);
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "لم يتم إرفاق أي ملف" }, { status: 400 });
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "حجم الملف يتجاوز الحد المسموح به (10 ميجابايت)" },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase() || ".png";
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json(
        { error: "صيغة الملف غير مدعومة (الصيغ المدعومة: JPG, PNG, WEBP, PDF, AI)" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Prefer Cloudinary in cloud / production environments
    if (isCloudinaryEnabled()) {
      const resourceType = RAW_EXT.has(ext) ? "raw" : "image";
      const publicId = `allaqta-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${
        resourceType === "raw" ? ext : ""
      }`;
      const uploaded = await uploadBufferToCloudinary(buffer, {
        folder: "al-laqta/uploads",
        publicId,
        resourceType,
      });

      return NextResponse.json(
        {
          url: uploaded.secure_url,
          publicId: uploaded.public_id,
          storage: "cloudinary",
          name: file.name,
          size: file.size,
        },
        { status: 201 }
      );
    }

    // Local disk fallback if CLOUDINARY_URL is not configured
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const fullPath = path.join(uploadsDir, filename);
    fs.writeFileSync(fullPath, buffer);

    return NextResponse.json(
      {
        url: `/uploads/${filename}`,
        storage: "local",
        name: file.name,
        size: file.size,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "تعذر رفع الملف" }, { status: 500 });
  }
}
