import { Router } from "express";
import {
  getMyCertificates,
  issueEventCertificates,
  verifyCertificate,
} from "../controllers/certificateController.js";
import { requirePermission, verifyAuth } from "../middleware/auth.js";

const router = Router();

router.get("/certificates/verify/:certificateId", verifyCertificate);
router.get("/certificates/my", verifyAuth, getMyCertificates);
router.post(
  "/certificates/issue/:eventId",
  verifyAuth,
  requirePermission("events"),
  issueEventCertificates
);

export default router;
