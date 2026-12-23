import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  deleteContactMessage,
  listContactMessages,
  submitContactMessage,
  updateContactMessage,
} from "../controllers/contactMessageController.js";
import { requirePermission, verifyAuth } from "../middleware/auth.js";

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many messages submitted. Please try again later." },
});

// Public contact form submission
router.post("/contact/messages", contactLimiter, submitContactMessage);

// Protected inbox for users with `contact` permission (and superadmin)
router.get(
  "/contact/messages",
  verifyAuth,
  requirePermission("contact"),
  listContactMessages
);
router.put(
  "/contact/messages/:id",
  verifyAuth,
  requirePermission("contact"),
  updateContactMessage
);
router.delete(
  "/contact/messages/:id",
  verifyAuth,
  requirePermission("contact"),
  deleteContactMessage
);

export default router;
