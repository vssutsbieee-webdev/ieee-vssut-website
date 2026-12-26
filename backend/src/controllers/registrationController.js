import crypto from "node:crypto";
import mongoose from "mongoose";
import Event from "../models/Event.js";
import EventRegistration from "../models/EventRegistration.js";
import Certificate from "../models/Certificate.js";
import { logActivity } from "../services/auditService.js";
import { sendRegistrationReceipt } from "../services/emailService.js";
import { buildEventPassPdf } from "../services/passPdfService.js";
import { getRegistrationWindow } from "../utils/eventTiming.js";

async function findEventByParam(param, includePrivate = false) {
  let event = null;
  if (mongoose.Types.ObjectId.isValid(param)) {
    const q = Event.findById(param);
    if (includePrivate) q.select("+meetingLink");
    event = await q;
  }
  if (!event) {
    const q = Event.findOne({ slug: param });
    if (includePrivate) q.select("+meetingLink");
    event = await q;
  }
  return event;
}

export function escapeCsvCell(value) {
  if (value === null || value === undefined) return "";
  let str = typeof value === "boolean" ? (value ? "Yes" : "No") : String(value);
  // Protect against spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function getMyRegistrationStatus(req, res) {
  try {
    const event = await findEventByParam(req.params.eventId, true);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }
    const existing = await EventRegistration.findOne({
      eventId: event._id,
      userId: req.user._id,
    }).lean();

    const meetingLink =
      existing && event.mode !== "Offline" && event.meetingLink
        ? event.meetingLink
        : "";

    return res.json({
      registered: Boolean(existing),
      registration: existing || null,
      meetingLink,
    });
  } catch (err) {
    console.error("getMyRegistrationStatus error:", err);
    return res.status(500).json({ error: "Failed to check registration status" });
  }
}

export async function submitRegistration(req, res) {
  try {
    const event = await findEventByParam(req.params.eventId, true);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }
    const regWindow = getRegistrationWindow(event);
    if (regWindow.closed) {
      return res.status(400).json({ error: regWindow.reason });
    }

    const already = await EventRegistration.findOne({
      eventId: event._id,
      userId: req.user._id,
    }).lean();
    if (already) {
      return res.status(409).json({
        error: "You are already registered for this event.",
        registration: already,
      });
    }

    const {
      fullName,
      email,
      phone,
      organization,
      branchDept = "",
      yearOrDesignation = "",
      rollNumber = "",
      platformHandle = "",
      sessionPreference = "",
      attendanceConfirmed = false,
      idCardAcknowledged = false,
      logisticsNotes = "",
      customResponses = {},
    } = req.body || {};

    if (
      !String(fullName || "").trim() ||
      !String(email || "").trim() ||
      !String(phone || "").trim() ||
      !String(organization || "").trim()
    ) {
      return res.status(400).json({
        error:
          "Full Name, Email Address, Phone Number, and College / Organization are required.",
      });
    }

    const eventMode =
      event.mode === "Online"
        ? "Online"
        : event.mode === "Hybrid"
        ? "Hybrid"
        : "Offline";
    if (eventMode !== "Online" && !attendanceConfirmed) {
      return res.status(400).json({
        error: `Please confirm your attendance for this ${eventMode.toLowerCase()} event.`,
      });
    }

    // Validate dynamic custom fields against the event's schema
    const sanitizedCustom = {};
    const fields = Array.isArray(event.customFields)
      ? [...event.customFields].sort((a, b) => (a.order || 0) - (b.order || 0))
      : [];

    for (const field of fields) {
      const rawVal = customResponses?.[field.id];
      if (field.type === "checkbox") {
        const boolVal = Boolean(rawVal);
        if (field.required && !boolVal) {
          return res
            .status(400)
            .json({ error: `Please check "${field.label}".` });
        }
        sanitizedCustom[field.id] = boolVal;
        continue;
      }

      const strVal = rawVal !== undefined && rawVal !== null ? String(rawVal).trim() : "";
      if (field.required && !strVal) {
        return res
          .status(400)
          .json({ error: `"${field.label}" is required.` });
      }
      if (strVal && field.type === "select" && Array.isArray(field.options) && field.options.length > 0) {
        if (!field.options.includes(strVal)) {
          return res
            .status(400)
            .json({ error: `Invalid option selected for "${field.label}".` });
        }
      }
      if (strVal && field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(strVal)) {
        return res
          .status(400)
          .json({ error: `Enter a valid email address for "${field.label}".` });
      }
      if (strVal && field.type === "number" && Number.isNaN(Number(strVal))) {
        return res
          .status(400)
          .json({ error: `Enter a valid number for "${field.label}".` });
      }
      sanitizedCustom[field.id] = strVal;
    }

    const registration = await EventRegistration.create({
      eventId: event._id,
      userId: req.user._id,
      qrToken: crypto.randomBytes(16).toString("hex"),
      fullName: String(fullName).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone).trim(),
      organization: String(organization).trim(),
      branchDept: String(branchDept || "").trim(),
      yearOrDesignation: String(yearOrDesignation || "").trim(),
      rollNumber: String(rollNumber || "").trim(),
      eventMode,
      platformHandle: eventMode !== "Offline" ? String(platformHandle || "").trim() : "",
      sessionPreference: eventMode !== "Offline" ? String(sessionPreference || "").trim() : "",
      attendanceConfirmed: eventMode !== "Online" ? Boolean(attendanceConfirmed) : false,
      idCardAcknowledged: eventMode !== "Online" ? Boolean(idCardAcknowledged) : false,
      logisticsNotes: eventMode !== "Online" ? String(logisticsNotes || "").trim() : "",
      customResponses: sanitizedCustom,
    });

    // Send confirmation email asynchronously (non-blocking)
    let emailStatus = "skipped";
    try {
      const mailRes = await sendRegistrationReceipt({ event, registration });
      emailStatus = mailRes.sent ? "sent" : mailRes.reason || "skipped";
      if (!mailRes.sent && mailRes.reason !== "not_configured") {
        console.warn("Registration email not sent:", mailRes.reason);
      }
    } catch (mailErr) {
      console.warn("Registration email error:", mailErr.message);
      emailStatus = "error";
    }

    return res.status(201).json({
      message: "Registration submitted successfully!",
      registration,
      emailStatus,
      meetingLink:
        event.mode !== "Offline" && event.meetingLink ? event.meetingLink : "",
    });
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ error: "You are already registered for this event." });
    }
    console.error("submitRegistration error:", err);
    return res.status(500).json({ error: err.message || "Registration failed" });
  }
}

async function attachCertificateStatus(eventId, items) {
  const certs = await Certificate.find({ eventId })
    .select("userId registrationId certificateId unlocked issuedAt emailedAt")
    .lean();
  const byRegId = new Map();
  const byUserId = new Map();
  for (const cert of certs) {
    if (cert.registrationId) byRegId.set(String(cert.registrationId), cert);
    if (cert.userId) byUserId.set(String(cert.userId), cert);
  }
  return items.map((reg) => {
    const cert =
      byRegId.get(String(reg._id)) ||
      (reg.userId ? byUserId.get(String(reg.userId)) : null) ||
      null;
    const certificateIssued = Boolean(cert && cert.unlocked !== false);
    return {
      ...reg,
      checkedIn: Boolean(reg.checkedIn),
      checkedInAt: reg.checkedInAt || null,
      certificateIssued,
      certificateId: certificateIssued ? cert.certificateId || "" : "",
      certificateIssuedAt: certificateIssued ? cert.issuedAt || null : null,
      certificateEmailedAt: certificateIssued ? cert.emailedAt || null : null,
    };
  });
}

export async function listEventRegistrations(req, res) {
  try {
    const event = await findEventByParam(req.params.eventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }
    const rawItems = await EventRegistration.find({ eventId: event._id })
      .sort({ createdAt: -1 })
      .lean();
    const items = await attachCertificateStatus(event._id, rawItems);

    return res.json({
      event: {
        _id: event._id,
        slug: event.slug,
        title: event.title,
        mode: event.mode || "Offline",
        status: event.status,
        customFields: event.customFields || [],
        certificateTemplate: event.certificateTemplate || {},
      },
      total: items.length,
      items,
    });
  } catch (err) {
    console.error("listEventRegistrations error:", err);
    return res.status(500).json({ error: "Failed to load registrations" });
  }
}

export async function exportEventRegistrationsCsv(req, res) {
  try {
    const event = await findEventByParam(req.params.eventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }
    const rawItems = await EventRegistration.find({ eventId: event._id })
      .sort({ createdAt: 1 })
      .lean();
    const items = await attachCertificateStatus(event._id, rawItems);

    const customFields = Array.isArray(event.customFields)
      ? [...event.customFields].sort((a, b) => (a.order || 0) - (b.order || 0))
      : [];

    const headers = [
      "Registration Timestamp",
      "Full Name",
      "Email Address",
      "Phone / WhatsApp",
      "College / Organization",
      "Branch / Department",
      "Year / Designation",
      "Roll / Reg Number",
      "Event Mode",
      "Check-In Status",
      "Checked-In At",
      "Certificate Issued",
      "Certificate ID",
      ...(event.mode === "Online"
        ? ["Platform / Handle", "Session Preference"]
        : ["Attendance Confirmed", "ID Card Acknowledged", "Logistics / Dietary Notes"]),
      ...customFields.map((f) => f.label),
    ];

    const rows = items.map((reg) => [
      reg.createdAt ? new Date(reg.createdAt).toISOString() : "",
      reg.fullName,
      reg.email,
      reg.phone,
      reg.organization,
      reg.branchDept,
      reg.yearOrDesignation,
      reg.rollNumber,
      reg.eventMode || event.mode || "Offline",
      reg.checkedIn ? "Checked In" : "Not Checked In",
      reg.checkedInAt ? new Date(reg.checkedInAt).toISOString() : "",
      reg.certificateIssued ? "Issued" : "Not Issued",
      reg.certificateId || "",
      ...(event.mode === "Online"
        ? [reg.platformHandle, reg.sessionPreference]
        : [reg.attendanceConfirmed, reg.idCardAcknowledged, reg.logisticsNotes]),
      ...customFields.map((f) => reg.customResponses?.[f.id] ?? ""),
    ]);

    const csv = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((r) => r.map(escapeCsvCell).join(",")),
    ].join("\r\n");

    const safeSlug = String(event.slug || event._id).replace(/[^a-zA-Z0-9_-]/g, "_");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${safeSlug}-registrations.csv"`
    );
    return res.send(`\uFEFF${csv}`);
  } catch (err) {
    console.error("exportEventRegistrationsCsv error:", err);
    return res.status(500).json({ error: "Failed to export CSV" });
  }
}

export async function deleteEventRegistrations(req, res) {
  try {
    const event = await findEventByParam(req.params.eventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    const confirmText = String(req.body?.confirmText || "").trim();
    const matchesDelete = confirmText === "DELETE";
    const matchesTitle =
      confirmText.toLowerCase() === String(event.title || "").trim().toLowerCase();

    if (!matchesDelete && !matchesTitle) {
      return res.status(400).json({
        error: `Confirmation mismatch. Type "DELETE" or "${event.title}" exactly.`,
      });
    }

    const result = await EventRegistration.deleteMany({ eventId: event._id });
    return res.json({
      message: "Registration data deleted successfully. Event record preserved.",
      deletedCount: result.deletedCount,
      eventTitle: event.title,
    });
  } catch (err) {
    console.error("deleteEventRegistrations error:", err);
    return res
      .status(500)
      .json({ error: "Failed to delete registration data" });
  }
}


export async function getMyRegistrationPass(req, res) {
  try {
    const event = await findEventByParam(req.params.eventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }
    const reg = await EventRegistration.findOne({
      eventId: event._id,
      userId: req.user._id,
    });
    if (!reg) {
      return res.status(404).json({ error: "Registration not found" });
    }
    if (!reg.qrToken) {
      reg.qrToken = crypto.randomBytes(16).toString("hex");
      await reg.save();
    }
    return res.json({
      pass: {
        registrationId: reg._id,
        eventId: event._id,
        eventTitle: event.title,
        fullName: reg.fullName,
        email: reg.email,
        qrToken: reg.qrToken,
        checkedIn: Boolean(reg.checkedIn),
        checkedInAt: reg.checkedInAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: "Failed to load QR pass" });
  }
}

export async function downloadMyRegistrationPassPdf(req, res) {
  try {
    const event = await findEventByParam(req.params.eventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }
    const reg = await EventRegistration.findOne({
      eventId: event._id,
      userId: req.user._id,
    });
    if (!reg) {
      return res.status(404).json({ error: "Registration not found" });
    }
    if (!reg.qrToken) {
      reg.qrToken = crypto.randomBytes(16).toString("hex");
      await reg.save();
    }
    const pdfBuffer = await buildEventPassPdf({
      event: event.toObject(),
      registration: reg.toObject(),
    });
    const safeSlug = String(event.slug || "event").replace(/[^a-zA-Z0-9_-]/g, "_");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="Event-Pass-${safeSlug}.pdf"`
    );
    return res.send(pdfBuffer);
  } catch (err) {
    return res.status(500).json({ error: "Failed to generate event pass PDF" });
  }
}

export async function checkInByQrToken(req, res) {
  try {
    const token = String(req.body?.qrToken || req.body?.token || "").trim();
    if (!token) {
      return res.status(400).json({ error: "qrToken is required" });
    }
    const reg = await EventRegistration.findOne({ qrToken: token }).populate(
      "eventId",
      "title slug"
    );
    if (!reg) {
      return res.status(404).json({ error: "Invalid QR pass token" });
    }
    const alreadyCheckedIn = Boolean(reg.checkedIn);
    if (!alreadyCheckedIn) {
      reg.checkedIn = true;
      reg.checkedInAt = new Date();
      reg.checkedInBy = req.user._id;
      await reg.save();

      await logActivity({
        req,
        action: "registration.check_in",
        resourceType: "EventRegistration",
        resourceId: reg._id,
        details: { eventId: reg.eventId?._id, email: reg.email },
      });
    }
    return res.json({
      alreadyCheckedIn,
      registration: {
        id: reg._id,
        fullName: reg.fullName,
        email: reg.email,
        eventTitle: reg.eventId?.title || "",
        checkedIn: reg.checkedIn,
        checkedInAt: reg.checkedInAt,
      },
    });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Check-in failed" });
  }
}
