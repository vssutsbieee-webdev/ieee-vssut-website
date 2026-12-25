import { Router } from "express";
import {
  downloadCertificatePdf,
  getMyCertificates,
  issueEventCertificates,
  saveCertificateTemplate,
  verifyCertificate,
} from "../controllers/certificateController.js";
import { requirePermission, verifyAuth } from "../middleware/auth.js";

const router = Router();

router.get("/certificates/verify/:certificateId", verifyCertificate);
router.get("/certificates/download/:certificateId", downloadCertificatePdf);
router.get("/certificates/my", verifyAuth, getMyCertificates);
router.put(
  "/certificates/template/:eventId",
  verifyAuth,
  requirePermission("events"),
  saveCertificateTemplate
);
router.post(
  "/certificates/issue/:eventId",
  verifyAuth,
  requirePermission("events"),
  issueEventCertificates
);

export default router;
