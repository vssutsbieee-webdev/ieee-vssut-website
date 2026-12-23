import { v2 as cloudinary } from "cloudinary";

let configured = false;

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function ensureConfigured() {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env"
    );
  }
  if (!configured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
}

/**
 * Streams an in-memory Multer buffer directly to Cloudinary.
 */
export function uploadBufferToCloudinary(buffer, folder = "general") {
  ensureConfigured();
  const safeFolder = `ieee-vssut/${String(folder || "general").replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: safeFolder,
        resource_type: "image",
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
        });
      }
    );
    stream.end(buffer);
  });
}

/**
 * Safely extracts Cloudinary public_id from a URL belonging to our configured cloud.
 */
export function extractPublicIdFromUrl(url) {
  if (!url || typeof url !== "string") return "";
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  if (!cloudName || !url.includes(`res.cloudinary.com/${cloudName}/`)) {
    return "";
  }
  try {
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?$/);
    return match ? match[1] : "";
  } catch {
    return "";
  }
}

/**
 * Deletes an asset from Cloudinary by public_id (or URL fallback).
 * Returns { deleted: boolean, reason?: string }.
 */
export async function deleteCloudinaryAsset(publicIdOrUrl) {
  if (!publicIdOrUrl) return { deleted: false, reason: "empty" };
  if (!isCloudinaryConfigured()) {
    return { deleted: false, reason: "not_configured" };
  }
  ensureConfigured();

  const publicId = String(publicIdOrUrl).startsWith("http")
    ? extractPublicIdFromUrl(publicIdOrUrl)
    : String(publicIdOrUrl).trim();

  if (!publicId) return { deleted: false, reason: "no_public_id" };

  try {
    const res = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      invalidate: true,
    });
    return {
      deleted: res.result === "ok",
      result: res.result,
      publicId,
    };
  } catch (err) {
    console.warn(`Cloudinary delete failed for ${publicId}:`, err.message);
    return { deleted: false, reason: err.message, publicId };
  }
}
