import crypto from "node:crypto";
import Certificate from "../models/Certificate.js";
import Event from "../models/Event.js";
import EventRegistration from "../models/EventRegistration.js";
import { logActivity } from "../services/auditService.js";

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

export async function issueEventCertificates(req, res) {
  try {
    const { eventId } = req.params;
    const { checkedInOnly = true, role = "Participant" } = req.body || {};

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

    await logActivity({
      req,
      action: "certificate.issue_bulk",
      resourceType: "Event",
      resourceId: event._id,
      details: { issuedCount, checkedInOnly: Boolean(checkedInOnly) },
    });

    return res.json({
      message: `Issued/unlocked ${issuedCount} certificate(s)`,
      issuedCount,
    });
  } catch (err) {
    return res
      .status(400)
      .json({ error: err.message || "Failed to issue certificates" });
  }
}
