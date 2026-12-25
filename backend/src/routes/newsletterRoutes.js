import { Router } from "express";
import {
  addSmtpAccount,
  getEmailProviderStatus,
  listSubscribers,
  removeSmtpAccount,
  sendTargetedNotification,
  sendTestNotificationEmail,
  subscribeNewsletter,
  unsubscribeNewsletter,
  updateEmailProviderMode,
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
router.get(
  "/newsletter/email-status",
  verifyAuth,
  requireRole("superadmin", "admin"),
  getEmailProviderStatus
);
router.put(
  "/newsletter/email-mode",
  verifyAuth,
  requireRole("superadmin", "admin"),
  updateEmailProviderMode
);
router.post(
  "/newsletter/test-email",
  verifyAuth,
  requireRole("superadmin", "admin"),
  sendTestNotificationEmail
);
router.post(
  "/newsletter/smtp-accounts",
  verifyAuth,
  requireRole("superadmin", "admin"),
  addSmtpAccount
);
router.delete(
  "/newsletter/smtp-accounts/:accountId",
  verifyAuth,
  requireRole("superadmin", "admin"),
  removeSmtpAccount
);

export default router;
