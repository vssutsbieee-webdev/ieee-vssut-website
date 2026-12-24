import crypto from "node:crypto";
import EventRegistration from "../models/EventRegistration.js";
import NewsletterSubscriber from "../models/NewsletterSubscriber.js";
import { logActivity } from "../services/auditService.js";
import { sendEmail } from "../services/emailService.js";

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

export async function sendTargetedNotification(req, res) {
  try {
    const { audience = "subscribers", eventId = "", subject, html } =
      req.body || {};

    if (!subject || !String(subject).trim() || !html || !String(html).trim()) {
      return res.status(400).json({ error: "subject and html are required" });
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
