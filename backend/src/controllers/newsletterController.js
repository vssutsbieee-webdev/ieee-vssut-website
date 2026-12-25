import crypto from "node:crypto";
import EventRegistration from "../models/EventRegistration.js";
import EmailSettings from "../models/EmailSettings.js";
import NewsletterSubscriber from "../models/NewsletterSubscriber.js";
import { logActivity } from "../services/auditService.js";
import {
  getEmailStatus,
  isEmailConfigured,
  sendEmail,
  setEmailRuntimeSettings,
  syncEmailSettingsFromDb,
} from "../services/emailService.js";

export async function subscribeNewsletter(req, res) {
  try {
    const { email, name = "" } = req.body || {};
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: "Valid email is required" });
    }

    let subscriber = await NewsletterSubscriber.findOne({ email: cleanEmail });
    if (subscriber) {
      subscriber.subscribed = true;
      subscriber.unsubscribedAt = null;
      if (name) subscriber.name = String(name).trim();
      await subscriber.save();
    } else {
      subscriber = await NewsletterSubscriber.create({
        email: cleanEmail,
        name: String(name).trim(),
        subscribed: true,
        unsubscribeToken: crypto.randomBytes(20).toString("hex"),
      });
    }

    return res.status(201).json({
      message: "Subscribed to IEEE VSSUT Student Branch updates",
      subscriber: {
        email: subscriber.email,
        subscribed: subscriber.subscribed,
      },
    });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Subscription failed" });
  }
}

export async function unsubscribeNewsletter(req, res) {
  try {
    const token = String(req.query.token || req.body?.token || "").trim();
    const email = String(req.query.email || req.body?.email || "")
      .trim()
      .toLowerCase();

    if (!token && !email) {
      return res
        .status(400)
        .json({ error: "Unsubscribe token or email is required" });
    }

    const filter = token ? { unsubscribeToken: token } : { email };
    const subscriber = await NewsletterSubscriber.findOne(filter);
    if (!subscriber) {
      return res.status(404).json({ error: "Subscriber not found" });
    }

    subscriber.subscribed = false;
    subscriber.unsubscribedAt = new Date();
    await subscriber.save();

    return res.json({
      message: "You have been unsubscribed",
      email: subscriber.email,
    });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Unsubscribe failed" });
  }
}

export async function listSubscribers(_req, res) {
  try {
    const items = await NewsletterSubscriber.find({ subscribed: true })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ items });
  } catch (err) {
    return res.status(500).json({ error: "Failed to load subscribers" });
  }
}

export async function getEmailProviderStatus(_req, res) {
  await syncEmailSettingsFromDb();
  return res.json(getEmailStatus());
}

export async function updateEmailProviderMode(req, res) {
  try {
    const { mode, mailFrom } = req.body || {};
    const update = {};
    if (mode && ["off", "auto", "resend", "smtp"].includes(String(mode).toLowerCase())) {
      update.mode = String(mode).toLowerCase();
    }
    if (mailFrom !== undefined) {
      update.mailFrom = String(mailFrom || "").trim();
    }
    await EmailSettings.findOneAndUpdate(
      { key: "default" },
      { $set: update, $setOnInsert: { key: "default" } },
      { upsert: true, new: true }
    );
    setEmailRuntimeSettings({ provider: update.mode, mailFrom: update.mailFrom });
    await syncEmailSettingsFromDb();
    return res.json(getEmailStatus());
  } catch (err) {
    return res.status(400).json({ error: err.message || "Failed to update email mode" });
  }
}

export async function addSmtpAccount(req, res) {
  try {
    const {
      label = "",
      host = "smtp.gmail.com",
      port = 587,
      user,
      pass,
    } = req.body || {};

    const cleanUser = String(user || "").trim().toLowerCase();
    const cleanPass = String(pass || "").trim();
    if (!cleanUser || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanUser)) {
      return res.status(400).json({ error: "Valid sender email is required" });
    }
    if (!cleanPass) {
      return res.status(400).json({ error: "App password / SMTP password is required" });
    }

    const doc = await EmailSettings.findOneAndUpdate(
      { key: "default" },
      { $setOnInsert: { key: "default" } },
      { upsert: true, new: true }
    );

    const existing = doc.smtpAccounts.find((a) => a.user === cleanUser);
    if (existing) {
      existing.label = String(label || "").trim();
      existing.host = String(host || "smtp.gmail.com").trim();
      existing.port = Number(port) || 587;
      existing.pass = cleanPass;
      existing.enabled = true;
    } else {
      doc.smtpAccounts.push({
        label: String(label || "").trim(),
        host: String(host || "smtp.gmail.com").trim(),
        port: Number(port) || 587,
        user: cleanUser,
        pass: cleanPass,
        enabled: true,
      });
    }
    await doc.save();
    await syncEmailSettingsFromDb();

    await logActivity({
      req,
      action: "email.smtp_add",
      resourceType: "EmailSettings",
      details: { user: cleanUser, host: String(host || "smtp.gmail.com") },
    });

    return res.status(201).json(getEmailStatus());
  } catch (err) {
    return res.status(400).json({ error: err.message || "Failed to add SMTP account" });
  }
}

export async function removeSmtpAccount(req, res) {
  try {
    const { accountId } = req.params;
    const doc = await EmailSettings.findOne({ key: "default" });
    if (doc) {
      doc.smtpAccounts = doc.smtpAccounts.filter(
        (a) => String(a._id) !== String(accountId)
      );
      await doc.save();
    }
    await syncEmailSettingsFromDb();

    await logActivity({
      req,
      action: "email.smtp_remove",
      resourceType: "EmailSettings",
      details: { accountId },
    });

    return res.json(getEmailStatus());
  } catch (err) {
    return res.status(400).json({ error: err.message || "Failed to remove SMTP account" });
  }
}

export async function sendTestNotificationEmail(req, res) {
  try {
    const to = String(req.body?.to || req.user?.email || "").trim();
    const providerOverride = String(req.body?.provider || "").trim();
    if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      return res.status(400).json({ error: "Valid recipient email is required" });
    }
    const result = await sendEmail({
      to,
      providerOverride,
      subject: "IEEE VSSUT SB — Email Delivery Test",
      text: "This is a test email from the IEEE VSSUT Student Branch website.",
      html: "<p>This is a <strong>test email</strong> from the IEEE VSSUT Student Branch website.</p>",
    });
    if (!result.sent) {
      return res.status(400).json({
        error: result.reason || "Test email failed",
        provider: result.provider || "",
      });
    }
    return res.json({
      message: `Test email sent to ${to} via ${result.provider?.toUpperCase()}!`,
      provider: result.provider,
    });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Test email failed" });
  }
}

export async function sendTargetedNotification(req, res) {
  try {
    const { audience = "subscribers", eventId = "", subject, html } =
      req.body || {};

    if (!subject || !String(subject).trim() || !html || !String(html).trim()) {
      return res.status(400).json({ error: "subject and html are required" });
    }

    await syncEmailSettingsFromDb();
    if (!isEmailConfigured()) {
      return res.status(400).json({
        error:
          "Email provider is not configured on the backend. Set RESEND_API_KEY + MAIL_FROM (or SMTP_HOST, SMTP_USER, SMTP_PASS) in your backend environment.",
      });
    }

    let recipients = [];
    if (audience === "event_registrants" && eventId) {
      const regs = await EventRegistration.find({ eventId })
        .select("email")
        .lean();
      recipients = regs.map((r) => r.email);
    } else {
      const subs = await NewsletterSubscriber.find({ subscribed: true })
        .select("email")
        .lean();
      recipients = subs.map((s) => s.email);
    }

    const uniqueEmails = Array.from(new Set(recipients.filter(Boolean)));
    const results = await Promise.allSettled(
      uniqueEmails.map((to) => sendEmail({ to, subject, html }))
    );

    const sent = results.filter(
      (r) => r.status === "fulfilled" && r.value?.sent
    ).length;

    await logActivity({
      req,
      action: "newsletter.notify",
      resourceType: "NewsletterSubscriber",
      details: { audience, totalTargeted: uniqueEmails.length, sent },
    });

    return res.json({
      targeted: uniqueEmails.length,
      sent,
    });
  } catch (err) {
    return res
      .status(400)
      .json({ error: err.message || "Failed to send notifications" });
  }
}
