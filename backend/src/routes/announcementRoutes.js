import { Router } from "express";
import {
  createEventAnnouncement,
  deleteEventAnnouncement,
  listEventAnnouncements,
} from "../controllers/announcementController.js";
import { requirePermission, verifyAuth } from "../middleware/auth.js";

const router = Router();

router.get("/announcements/event/:eventId", listEventAnnouncements);
router.post(
  "/announcements/event/:eventId",
  verifyAuth,
  requirePermission("events"),
  createEventAnnouncement
);
router.delete(
  "/announcements/:id",
  verifyAuth,
  requirePermission("events"),
  deleteEventAnnouncement
);

export default router;
