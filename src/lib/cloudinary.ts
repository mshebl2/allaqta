import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

let configured = false;

function ensureCloudinaryConfigured(): boolean {
  if (configured) return true;
  if (process.env.CLOUDINARY_URL) {
    // Parse cloudinary://<api_key>:<api_secret>@<cloud_name> explicitly for reliability across runtimes
    try {
      const parsed = new URL(process.env.CLOUDINARY_URL);
      cloudinary.config({
        cloud_name: parsed.hostname,
        api_key: decodeURIComponent(parsed.username),
        api_secret: decodeURIComponent(parsed.password),
        secure: true,
      });
      configured = true;
      return true;
    } catch {
      cloudinary.config({ secure: true });
      configured = true;
      return true;
    }
  }
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
    return true;
  }
  return false;
}

export function isCloudinaryEnabled(): boolean {
  return ensureCloudinaryConfigured();
}

export async function uploadBufferToCloudinary(
  buffer: Buffer,
  options: {
    folder?: string;
    publicId?: string;
    resourceType?: "image" | "raw" | "auto";
  } = {}
): Promise<UploadApiResponse> {
  if (!ensureCloudinaryConfigured()) {
    throw new Error("Cloudinary is not configured.");
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || "al-laqta/uploads",
        public_id: options.publicId,
        resource_type: options.resourceType || "auto",
        use_filename: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Cloudinary upload failed"));
          return;
        }
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

export async function deleteFromCloudinary(
  publicId: string,
  resourceType: "image" | "raw" = "image"
): Promise<void> {
  if (!ensureCloudinaryConfigured()) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}
