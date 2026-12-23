import { Router } from "express";
import {
  cleanupArchive,
  getAdminStats,
  listUsers,
  updateUserAccess,
} from "../controllers/adminController.js";
import { requireRole, verifyAuth } from "../middleware/auth.js";

const router = Router();

router.use(verifyAuth, requireRole("superadmin", "admin"));

router.get("/stats", getAdminStats);
router.get("/users", listUsers);
router.put("/users/:id/access", updateUserAccess);

// Strictly superadmin-only bulk MongoDB + Cloudinary archive cleanup
router.post("/cleanup", requireRole("superadmin"), cleanupArchive);

export default router;
