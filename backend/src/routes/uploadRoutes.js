import { Router } from "express";
import multer from "multer";
import {
  deleteImage,
  getUploadStatus,
  uploadImage,
} from "../controllers/uploadController.js";
import { verifyAuth } from "../middleware/auth.js";

const router = Router();

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter(_req, file, cb) {
    if (ALLOWED_MIME.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Only JPG, PNG, WebP, and GIF images are allowed (max 5 MB)."
        )
      );
    }
  },
});

router.get("/status", verifyAuth, getUploadStatus);
router.post("/image", verifyAuth, upload.single("file"), uploadImage);
router.delete("/image", verifyAuth, deleteImage);

export default router;
