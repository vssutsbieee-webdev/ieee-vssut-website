import { Router } from "express";
import {
  createCollege,
  listColleges,
  listTeamApplications,
  submitTeamApplication,
  updateTeamApplicationStatus,
} from "../controllers/communityController.js";
import { requireRole, verifyAuth } from "../middleware/auth.js";

const router = Router();

router.get("/colleges", listColleges);
router.post(
  "/colleges",
  verifyAuth,
  requireRole("superadmin", "admin"),
  createCollege
);

router.post("/join-team", submitTeamApplication);
router.get(
  "/join-team",
  verifyAuth,
  requireRole("superadmin", "admin", "editor"),
  listTeamApplications
);
router.patch(
  "/join-team/:id",
  verifyAuth,
  requireRole("superadmin", "admin"),
  updateTeamApplicationStatus
);

export default router;
