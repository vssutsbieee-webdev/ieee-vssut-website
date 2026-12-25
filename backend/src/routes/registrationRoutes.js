import { Router } from "express";
import {
  checkInByQrToken,
  deleteEventRegistrations,
  exportEventRegistrationsCsv,
  getMyRegistrationPass,
  getMyRegistrationStatus,
  listEventRegistrations,
  submitRegistration,
} from "../controllers/registrationController.js";
import {
  requirePermission,
  requireRole,
  verifyAuth,
} from "../middleware/auth.js";

const router = Router();

// Logged-in user: check duplicate status & submit registration
router.get(
  "/events/:eventId/registrations/me",
  verifyAuth,
  getMyRegistrationStatus
);
router.get(
  "/events/:eventId/registrations/pass",
  verifyAuth,
  getMyRegistrationPass
);
router.post(
  "/registrations/check-in",
  verifyAuth,
  requireRole("superadmin", "admin", "editor"),
  checkInByQrToken
);
router.post(
  "/events/:eventId/registrations",
  verifyAuth,
  submitRegistration
);

// Event coordinators / editors / admins with `events` permission: view & CSV export
router.get(
  "/events/:eventId/registrations",
  verifyAuth,
  requirePermission("events"),
  listEventRegistrations
);
router.get(
  "/events/:eventId/registrations/export",
  verifyAuth,
  requirePermission("events"),
  exportEventRegistrationsCsv
);

// Strictly Admin & Super Admin only: wipe post-event registrations (keeps event itself)
router.delete(
  "/events/:eventId/registrations",
  verifyAuth,
  requireRole("superadmin", "admin"),
  deleteEventRegistrations
);

export default router;
