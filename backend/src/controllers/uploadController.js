import {
  deleteCloudinaryAsset,
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
} from "../config/cloudinary.js";
import { PERMISSION_KEYS } from "../constants/permissions.js";

const ALLOWED_FOLDERS = new Set([
  ...PERMISSION_KEYS,
  "avatars",
  "certificates",
  "sponsors",
  "developers",
  "general",
]);

export function canAccessUploadFolder(user, folder) {
  if (!user) return false;
  if (user.role === "superadmin") return true;
  if (folder === "avatars") return true; // Any signed-in user may upload their own profile photo
  if (folder === "certificates") return Boolean(user.permissions?.events);
  if (folder === "sponsors" || folder === "developers") {
    return user.role === "admin";
  }
  if (PERMISSION_KEYS.includes(folder)) {
    return Boolean(user.permissions?.[folder]);
  }
  return false;
}

export function getUploadStatus(_req, res) {
  return res.json({ configured: isCloudinaryConfigured() });
}

export async function uploadImage(req, res) {
  try {
    const requestedFolder = String(req.body.section || req.query.section || "general")
      .trim()
      .toLowerCase();
    const folder = ALLOWED_FOLDERS.has(requestedFolder)
      ? requestedFolder
      : "general";

    if (!canAccessUploadFolder(req.user, folder)) {
      return res.status(403).json({
        error: `You do not have permission to upload to "${folder}"`,
      });
    }

    if (!isCloudinaryConfigured()) {
      return res.status(503).json({
        error:
          "Cloudinary is not configured on the server yet. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
      });
    }

    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    const result = await uploadBufferToCloudinary(req.file.buffer, folder);
    return res.status(201).json(result);
  } catch (err) {
    console.error("uploadImage error:", err);
    return res.status(500).json({ error: err.message || "Image upload failed" });
  }
}

export async function deleteImage(req, res) {
  try {
    const { publicId, section = "general" } = req.body || {};
    if (!publicId) {
      return res.status(400).json({ error: "publicId is required" });
    }

    const normalizedSection = String(section).trim().toLowerCase();
    if (!canAccessUploadFolder(req.user, normalizedSection)) {
      return res.status(403).json({
        error: `You do not have permission to delete assets in "${normalizedSection}"`,
      });
    }

    // Extra safety: prevent non-superadmins from deleting assets outside their section folder
    if (
      req.user.role !== "superadmin" &&
      !String(publicId).startsWith(`ieee-vssut/${normalizedSection}/`)
    ) {
      return res.status(403).json({
        error: "Cannot delete an asset outside the permitted folder",
      });
    }

    const result = await deleteCloudinaryAsset(publicId);
    return res.json(result);
  } catch (err) {
    console.error("deleteImage error:", err);
    return res.status(500).json({ error: "Failed to delete image" });
  }
}
