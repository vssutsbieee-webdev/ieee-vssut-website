import ContactMessage from "../models/ContactMessage.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function submitContactMessage(req, res) {
  try {
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const phone = String(req.body?.phone || "").trim();
    const subject = String(req.body?.subject || "").trim();
    const message = String(req.body?.message || "").trim();

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        error: "Name, email, subject, and message are required.",
      });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: "Please provide a valid email address." });
    }
    if (message.length < 10) {
      return res
        .status(400)
        .json({ error: "Message should be at least 10 characters long." });
    }

    const doc = await ContactMessage.create({
      name,
      email,
      phone,
      subject,
      message,
    });

    return res.status(201).json({
      message: "Your message has been sent to IEEE VSSUT Student Branch.",
      id: doc._id,
    });
  } catch (err) {
    console.error("submitContactMessage error:", err);
    return res.status(500).json({ error: "Failed to submit message." });
  }
}

export async function listContactMessages(req, res) {
  try {
    const statusFilter = String(req.query.status || "").trim();
    const filter = {};
    if (["new", "read", "resolved"].includes(statusFilter)) {
      filter.status = statusFilter;
    }

    const [items, unreadCount] = await Promise.all([
      ContactMessage.find(filter).sort({ createdAt: -1 }).lean(),
      ContactMessage.countDocuments({ status: "new" }),
    ]);

    return res.json({ items, total: items.length, unreadCount });
  } catch (err) {
    console.error("listContactMessages error:", err);
    return res.status(500).json({ error: "Failed to load inbox messages." });
  }
}

export async function updateContactMessage(req, res) {
  try {
    const doc = await ContactMessage.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ error: "Message not found." });
    }

    const { status, adminNotes } = req.body || {};
    if (status !== undefined) {
      if (!["new", "read", "resolved"].includes(status)) {
        return res.status(400).json({ error: "Invalid status value." });
      }
      doc.status = status;
    }
    if (adminNotes !== undefined) {
      doc.adminNotes = String(adminNotes).trim();
    }

    await doc.save();
    return res.json({ item: doc });
  } catch (err) {
    console.error("updateContactMessage error:", err);
    return res.status(500).json({ error: "Failed to update message." });
  }
}

export async function deleteContactMessage(req, res) {
  try {
    const doc = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!doc) {
      return res.status(404).json({ error: "Message not found." });
    }
    return res.json({ message: "Message deleted.", id: req.params.id });
  } catch (err) {
    console.error("deleteContactMessage error:", err);
    return res.status(500).json({ error: "Failed to delete message." });
  }
}
