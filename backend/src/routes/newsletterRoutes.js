import { Router } from "express";
import {
  listSubscribers,
  sendTargetedNotification,
  subscribeNewsletter,
  unsubscribeNewsletter,
} from "../controllers/newsletterController.js";
import { requireRole, verifyAuth } from "../middleware/auth.js";

const router = Router();

router.post("/newsletter/subscribe", subscribeNewsletter);
router.get("/newsletter/unsubscribe", unsubscribeNewsletter);
router.post("/newsletter/unsubscribe", unsubscribeNewsletter);

router.get(
  "/newsletter/subscribers",
  verifyAuth,
  requireRole("superadmin", "admin"),
  listSubscribers
);
router.post(
  "/newsletter/notify",
  verifyAuth,
  requireRole("superadmin", "admin"),
  sendTargetedNotification
);

export default router;
