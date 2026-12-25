import crypto from "node:crypto";
import Certificate from "../models/Certificate.js";
import Event from "../models/Event.js";
import EventRegistration from "../models/EventRegistration.js";
import { logActivity } from "../services/auditService.js";
import { buildCertificatePdf } from "../services/certificatePdfService.js";
import { isEmailConfigured, sendEmail, syncEmailSettingsFromDb } from "../services/emailService.js";

function generateCertificateCode(eventSlug = "EVENT") {
  const prefix = String(eventSlug || "EVENT")
    .replace(/[^a-z0-9]/gi, "")
    .slice(0, 8)
    .toUpperCase();
  const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `IEEE-VSSUT-${prefix}-${suffix}`;
}

export async function verifyCertificate(req, res) {
  try {
    const { certificateId } = req.params;
    const cert = await Certificate.findOne({
      certificateId: String(certificateId || "").trim(),
      unlocked: true,
    })
      .populate("eventId", "title slug displayDate venue")
      .lean();

    if (!cert) {
      return res.status(404).json({ error: "Certificate not found or not unlocked" });
    }

    return res.json({ certificate: cert });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Verification failed" });
  }
}

export async function getMyCertificates(req, res) {
  try {
    const items = await Certificate.find({
      userId: req.user._id,
      unlocked: true,
    })
      .sort({ issuedAt: -1 })
      .populate("eventId", "title slug displayDate poster")
      .lean();
    return res.json({ items });
  } catch (err) {
    return res.status(500).json({ error: "Failed to load certificates" });
  }
}

export async function downloadCertificatePdf(req, res) {
  try {
    const { certificateId } = req.params;
    const cert = await Certificate.findOne({
      certificateId: String(certificateId || "").trim(),
      unlocked: true,
    })
      .populate("eventId")
      .lean();

    if (!cert) {
      return res.status(404).json({ error: "Certificate not found or not unlocked" });
    }

    const pdfBuffer = await buildCertificatePdf({
      certificate: cert,
      event: cert.eventId || {},
    });

    const safeId = String(cert.certificateId).replace(/[^a-zA-Z0-9_-]/g, "_");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="Certificate-${safeId}.pdf"`
    );
    return res.send(pdfBuffer);
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to generate certificate PDF" });
  }
}

function normalizeTemplateUrl(rawUrl = "") {
  const clean = String(rawUrl || "").trim();
  const slidesMatch = clean.match(
    /https?:\/\/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_-]+)/i
  );
  if (slidesMatch) {
    const slideIdMatch = clean.match(/[?#&]slide=id\.([a-zA-Z0-9_-]+)/i);
    const pageParam =
      slideIdMatch && slideIdMatch[1] !== "p"
        ? `?pageid=id.${slideIdMatch[1]}`
        : "";
    return `https://docs.google.com/presentation/d/${slidesMatch[1]}/export/png${pageParam}`;
  }
  return clean;
}

export async function saveCertificateTemplate(req, res) {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    const body = req.body || {};
    event.certificateTemplate = {
      templateUrl: normalizeTemplateUrl(
        body.templateUrl ?? event.certificateTemplate?.templateUrl ?? ""
      ),
      nameX: Number(body.nameX ?? event.certificateTemplate?.nameX ?? 50),
      nameY: Number(body.nameY ?? event.certificateTemplate?.nameY ?? 50),
      fontSize: Number(body.fontSize ?? event.certificateTemplate?.fontSize ?? 36),
      color: String(body.color ?? event.certificateTemplate?.color ?? "#0a2540").trim(),
      roleX: Number(body.roleX ?? event.certificateTemplate?.roleX ?? 50),
      roleY: Number(body.roleY ?? event.certificateTemplate?.roleY ?? 60),
      showRole: Boolean(body.showRole ?? event.certificateTemplate?.showRole ?? false),
      idX: Number(body.idX ?? event.certificateTemplate?.idX ?? 50),
      idY: Number(body.idY ?? event.certificateTemplate?.idY ?? 97),
      idColor: String(
        body.idColor ?? event.certificateTemplate?.idColor ?? "#ffffff"
      ).trim(),
      idFontSize: Number(
        body.idFontSize ?? event.certificateTemplate?.idFontSize ?? 12
      ),
      idBold: Boolean(body.idBold ?? event.certificateTemplate?.idBold ?? false),
      idItalic: Boolean(
        body.idItalic ?? event.certificateTemplate?.idItalic ?? false
      ),
      nameBold:
        body.nameBold === undefined
          ? Boolean(event.certificateTemplate?.nameBold ?? true)
          : Boolean(body.nameBold),
      nameItalic: Boolean(
        body.nameItalic ?? event.certificateTemplate?.nameItalic ?? false
      ),
      showId: body.showId === undefined ? true : Boolean(body.showId),
      qrX: Number(body.qrX ?? event.certificateTemplate?.qrX ?? 86),
      qrY: Number(body.qrY ?? event.certificateTemplate?.qrY ?? 82),
      qrSize: Number(body.qrSize ?? event.certificateTemplate?.qrSize ?? 96),
      showQr:
        body.showQr === undefined
          ? Boolean(event.certificateTemplate?.showQr ?? false)
          : Boolean(body.showQr),
      orgLabel: String(
        body.orgLabel ?? event.certificateTemplate?.orgLabel ?? "IEEE VSSUT STUDENT BRANCH"
      ).trim(),
      certTitle: String(
        body.certTitle ?? event.certificateTemplate?.certTitle ?? "CERTIFICATE OF PARTICIPATION"
      ).trim(),
      introLine: String(
        body.introLine ?? event.certificateTemplate?.introLine ?? "This certificate is proudly presented to"
      ).trim(),
      bodyLine: String(
        body.bodyLine ?? event.certificateTemplate?.bodyLine ?? "for active participation as {role} in"
      ).trim(),
      eventSubtitle: String(
        body.eventSubtitle ?? event.certificateTemplate?.eventSubtitle ?? ""
      ).trim(),
      signatureLeft: String(
        body.signatureLeft ?? event.certificateTemplate?.signatureLeft ?? ""
      ).trim(),
      signatureRight: String(
        body.signatureRight ?? event.certificateTemplate?.signatureRight ?? ""
      ).trim(),
      signatureLeftImg: String(
        body.signatureLeftImg ?? event.certificateTemplate?.signatureLeftImg ?? ""
      ).trim(),
      signatureRightImg: String(
        body.signatureRightImg ?? event.certificateTemplate?.signatureRightImg ?? ""
      ).trim(),
      logoLeftUrl: String(
        body.logoLeftUrl ?? event.certificateTemplate?.logoLeftUrl ?? ""
      ).trim(),
      logoRightUrl: String(
        body.logoRightUrl ?? event.certificateTemplate?.logoRightUrl ?? ""
      ).trim(),
      borderStyle: ["double", "modern", "minimal"].includes(
        String(body.borderStyle || "").toLowerCase()
      )
        ? String(body.borderStyle).toLowerCase()
        : event.certificateTemplate?.borderStyle || "double",
      titleFontSize: Number(
        body.titleFontSize ?? event.certificateTemplate?.titleFontSize ?? 34
      ),
      italicSubtitle: Boolean(
        body.italicSubtitle ?? event.certificateTemplate?.italicSubtitle ?? false
      ),
      accentColor: String(
        body.accentColor ?? event.certificateTemplate?.accentColor ?? "#00629B"
      ).trim(),
      fontFamily: ["helvetica", "times", "courier"].includes(
        String(body.fontFamily || "").toLowerCase()
      )
        ? String(body.fontFamily).toLowerCase()
        : event.certificateTemplate?.fontFamily || "helvetica",
      elements: Array.isArray(body.elements)
        ? body.elements
        : event.certificateTemplate?.elements || [],
    };
    await event.save();

    return res.json({
      message: "Certificate template saved",
      certificateTemplate: event.certificateTemplate,
    });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Failed to save template" });
  }
}

export async function issueEventCertificates(req, res) {
  try {
    const { eventId } = req.params;
    const {
      checkedInOnly = true,
      role = "Participant",
      sendEmailNow = false,
      batchLimit = 90,
    } = req.body || {};

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    const filter = { eventId: event._id };
    if (checkedInOnly) {
      filter.checkedIn = true;
    }

    const registrations = await EventRegistration.find(filter).lean();
    let issuedCount = 0;

    for (const reg of registrations) {
      const existing = await Certificate.findOne({
        eventId: event._id,
        userId: reg.userId,
      });
      if (existing) {
        if (!existing.unlocked) {
          existing.unlocked = true;
          await existing.save();
          issuedCount += 1;
        }
        continue;
      }

      await Certificate.create({
        certificateId: generateCertificateCode(event.slug),
        eventId: event._id,
        userId: reg.userId,
        registrationId: reg._id,
        recipientName: reg.fullName,
        eventTitle: event.title,
        role,
        unlocked: true,
        issuedBy: req.user._id,
      });
      issuedCount += 1;
    }

    await syncEmailSettingsFromDb();
    let emailedCount = 0;
    let pendingEmailCount = 0;
    const emailConfigured = isEmailConfigured();
    let lastEmailError = "";

    if (sendEmailNow && emailConfigured) {
      const limit = Math.max(1, Math.min(200, Number(batchLimit) || 90));
      const regEmailByUser = new Map(
        registrations.map((r) => [String(r.userId), r.email])
      );

      const unemailed = await Certificate.find({
        eventId: event._id,
        unlocked: true,
        emailedAt: null,
      });

      const batch = unemailed.slice(0, limit);
      pendingEmailCount = Math.max(0, unemailed.length - batch.length);

      for (const cert of batch) {
        const to = regEmailByUser.get(String(cert.userId));
        if (!to) continue;
        try {
          const pdfBuffer = await buildCertificatePdf({
            certificate: cert.toObject(),
            event: event.toObject(),
          });
          const safeId = String(cert.certificateId).replace(/[^a-zA-Z0-9_-]/g, "_");
          const result = await sendEmail({
            to,
            subject: `Your Certificate for ${event.title} — IEEE VSSUT SB`,
            text: `Hi ${cert.recipientName},\n\nCongratulations! Your certificate for ${event.title} is attached.\nCertificate ID: ${cert.certificateId}\n\nRegards,\nIEEE VSSUT Student Branch`,
            html: `<p>Hi <strong>${cert.recipientName}</strong>,</p><p>Congratulations! Your certificate for <strong>${event.title}</strong> is attached to this email.</p><p>Certificate ID: <code>${cert.certificateId}</code></p><p>Regards,<br/>IEEE VSSUT Student Branch</p>`,
            attachments: [
              {
                filename: `Certificate-${safeId}.pdf`,
                content: pdfBuffer,
              },
            ],
          });
          if (result?.sent) {
            cert.emailedAt = new Date();
            await cert.save();
            emailedCount += 1;
          } else {
            pendingEmailCount += 1;
            if (result?.reason) lastEmailError = result.reason;
          }
          await new Promise((r) => setTimeout(r, 220));
        } catch (err) {
          pendingEmailCount += 1;
          if (err?.message) lastEmailError = err.message;
        }
      }
    }

    await logActivity({
      req,
      action: "certificate.issue_bulk",
      resourceType: "Event",
      resourceId: event._id,
      details: {
        issuedCount,
        emailedCount,
        pendingEmailCount,
        checkedInOnly: Boolean(checkedInOnly),
        sendEmailNow: Boolean(sendEmailNow),
      },
    });

    const summary = sendEmailNow
      ? !emailConfigured
        ? `Issued/unlocked ${issuedCount} certificate(s) in user accounts, but email is not configured on the backend.`
        : `Issued/unlocked ${issuedCount} certificate(s). Emailed ${emailedCount}${
            pendingEmailCount > 0
              ? ` (${pendingEmailCount} remaining for next batch)`
              : ""
          }.`
      : `Issued & unlocked ${issuedCount} certificate(s) in registered users' accounts. Users can now log in to verify and download their PDFs.`;

    return res.json({
      message: summary,
      issuedCount,
      emailedCount,
      pendingEmailCount,
      emailConfigured,
      emailError: lastEmailError,
    });
  } catch (err) {
    return res
      .status(400)
      .json({ error: err.message || "Failed to issue certificates" });
  }
}
