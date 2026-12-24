import Event from "../models/Event.js";
import EventAnnouncement from "../models/EventAnnouncement.js";
import EventRegistration from "../models/EventRegistration.js";
import { logActivity } from "../services/auditService.js";
import { sendEmail } from "../services/emailService.js";

export async function listEventAnnouncements(req, res) {
  try {
    const { eventId } = req.params;
    const items = await EventAnnouncement.find({ eventId })
      .sort({ createdAt: -1 })
      .populate("createdBy", "name role")
      .lean();
    return res.json({ items });
  } catch (err) {
    return res
      .status(400)
      .json({ error: err.message || "Failed to load announcements" });
  }
}

export async function createEventAnnouncement(req, res) {
  try {
    const { eventId } = req.params;
    const { title, message, priority = "normal", notifyRegistered = false } =
      req.body || {};

    if (!title || !String(title).trim() || !message || !String(message).trim()) {
      return res.status(400).json({ error: "Title and message are required" });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    const item = await EventAnnouncement.create({
      eventId: event._id,
      title: String(title).trim(),
      message: String(message).trim(),
      priority,
      notifyRegistered: Boolean(notifyRegistered),
      createdBy: req.user._id,
    });

    if (notifyRegistered) {
      const regs = await EventRegistration.find({ eventId: event._id })
        .select("email")
        .lean();
      const emails = Array.from(new Set(regs.map((r) => r.email).filter(Boolean)));
      await Promise.allSettled(
        emails.map((to) =>
          sendEmail({
            to,
            subject: `[${event.title}] ${item.title}`,
            html: `<p><strong>${item.title}</strong></p><p>${item.message}</p>`,
          })
        )
      );
    }

    await logActivity({
      req,
      action: "announcement.create",
      resourceType: "EventAnnouncement",
      resourceId: item._id,
      details: { eventId: event._id, priority: item.priority },
    });

    return res.status(201).json({ item });
  } catch (err) {
    return res
      .status(400)
      .json({ error: err.message || "Failed to create announcement" });
  }
}

export async function deleteEventAnnouncement(req, res) {
  try {
    const { id } = req.params;
    const existing = await EventAnnouncement.findById(id);
    if (!existing) {
      return res.status(404).json({ error: "Announcement not found" });
    }
    await existing.deleteOne();
    await logActivity({
      req,
      action: "announcement.delete",
      resourceType: "EventAnnouncement",
      resourceId: id,
    });
    return res.json({ message: "Announcement deleted", id });
  } catch (err) {
    return res
      .status(400)
      .json({ error: err.message || "Failed to delete announcement" });
  }
}
