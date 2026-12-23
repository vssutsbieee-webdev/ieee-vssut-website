import { Router } from "express";
import {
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

export default router;
