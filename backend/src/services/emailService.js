import mongoose from "mongoose";
import nodemailer from "nodemailer";
import EmailSettings from "../models/EmailSettings.js";

const transporterCache = new Map();
let runtimeProviderOverride = "";
let runtimeMailFromOverride = "";
let dbSmtpAccountsCache = [];
let resendPointer = 0;
let smtpPointer = 0;

export async function syncEmailSettingsFromDb() {
  if (mongoose.connection.readyState !== 1) return null;
  try {
    const doc = await EmailSettings.findOne({ key: "default" }).lean();
    if (doc) {
      if (doc.mode) runtimeProviderOverride = doc.mode;
      if (doc.mailFrom !== undefined) runtimeMailFromOverride = doc.mailFrom || "";
      dbSmtpAccountsCache = Array.isArray(doc.smtpAccounts)
        ? doc.smtpAccounts.filter((a) => a.enabled !== false && a.user && a.pass)
        : [];
    }
    return doc;
  } catch {
    return null;
  }
}

export function setEmailRuntimeSettings({ provider, mailFrom } = {}) {
  if (provider !== undefined) {
    const clean = String(provider || "").trim().toLowerCase();
    runtimeProviderOverride = ["off", "auto", "resend", "smtp"].includes(clean)
      ? clean
      : "";
  }
  if (mailFrom !== undefined) {
    runtimeMailFromOverride = String(mailFrom || "").trim();
  }
}

export function getEmailProviderMode() {
  const raw = (
    runtimeProviderOverride ||
    process.env.EMAIL_PROVIDER ||
    "off"
  )
    .trim()
    .toLowerCase();
  return ["off", "auto", "resend", "smtp"].includes(raw) ? raw : "off";
}

function getResendAccounts() {
  const accounts = [];
  const defaultFrom =
    runtimeMailFromOverride ||
    process.env.MAIL_FROM ||
    process.env.SMTP_USER ||
    "";
  const suffixes = ["", "_2", "_3", "_4", "_5"];
  for (const sfx of suffixes) {
    const apiKey = process.env[`RESEND_API_KEY${sfx}`];
    const from =
      runtimeMailFromOverride ||
      process.env[`MAIL_FROM${sfx}`] ||
      defaultFrom;
    if (apiKey && from) {
      accounts.push({ apiKey, from, label: `resend${sfx || "_1"}` });
    }
  }
  return accounts;
}

function getSmtpAccounts() {
  const accounts = [];
  const seenUsers = new Set();

  // 1. Database-configured SMTP accounts (managed from Admin Panel UI)
  for (const acc of dbSmtpAccountsCache) {
    if (!acc.user || !acc.pass) continue;
    const host = acc.host || process.env.SMTP_HOST || "smtp.gmail.com";
    const port = Number(acc.port || process.env.SMTP_PORT || 587);
    seenUsers.add(acc.user.toLowerCase());
    accounts.push({
      host,
      port,
      user: acc.user,
      pass: acc.pass,
      from: `IEEE VSSUT Student Branch <${acc.user}>`,
      label: acc.label || acc.user,
    });
  }

  // 2. Environment-configured SMTP accounts (.env / Render)
  const defaultHost = process.env.SMTP_HOST || "";
  const defaultPort = Number(process.env.SMTP_PORT || 587);
  const suffixes = ["", "_2", "_3", "_4", "_5"];
  for (const sfx of suffixes) {
    const host = process.env[`SMTP_HOST${sfx}`] || defaultHost;
    const port = Number(process.env[`SMTP_PORT${sfx}`] || defaultPort || 587);
    const user = process.env[`SMTP_USER${sfx}`];
    const pass = process.env[`SMTP_PASS${sfx}`];
    if (host && user && pass && !seenUsers.has(user.toLowerCase())) {
      const from =
        runtimeMailFromOverride ||
        process.env[`SMTP_FROM${sfx}`] ||
        `IEEE VSSUT Student Branch <${user}>`;
      accounts.push({ host, port, user, pass, from, label: `smtp${sfx || "_1"}` });
    }
  }
  return accounts;
}

function isResendConfigured() {
  return getResendAccounts().length > 0;
}

function isSmtpConfigured() {
  return getSmtpAccounts().length > 0;
}

export function isEmailConfigured() {
  const mode = getEmailProviderMode();
  if (mode === "off") return false;
  if (mode === "resend") return isResendConfigured();
  if (mode === "smtp") return isSmtpConfigured();
  return isResendConfigured() || isSmtpConfigured();
}

export function getEmailStatus() {
  const resendAccounts = getResendAccounts();
  const smtpAccounts = getSmtpAccounts();
  return {
    configured: isEmailConfigured(),
    mode: getEmailProviderMode(),
    resendConfigured: resendAccounts.length > 0,
    resendCount: resendAccounts.length,
    smtpConfigured: smtpAccounts.length > 0,
    smtpCount: smtpAccounts.length,
    dbSmtpAccounts: dbSmtpAccountsCache.map((a) => ({
      _id: a._id,
      label: a.label || "",
      host: a.host || "smtp.gmail.com",
      port: a.port || 587,
      user: a.user,
      enabled: a.enabled !== false,
    })),
    mailFrom:
      runtimeMailFromOverride ||
      process.env.MAIL_FROM ||
      process.env.SMTP_USER ||
      "",
  };
}

function getTransporterFor(account) {
  const key = `${account.host}:${account.port}:${account.user}`;
  if (transporterCache.has(key)) return transporterCache.get(key);
  const transporter = nodemailer.createTransport({
    host: account.host,
    port: account.port,
    secure: account.port === 465,
    auth: {
      user: account.user,
      pass: account.pass,
    },
  });
  transporterCache.set(key, transporter);
  return transporter;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Sends email via Resend HTTP API (if RESEND_API_KEY is set) or Nodemailer SMTP.
 * Returns { sent: boolean, provider?: string, reason?: string }.
 */
export async function sendEmail({ to, subject, text, html, attachments = [], providerOverride = "" }) {
  if (!to || !subject) {
    return { sent: false, reason: "missing_to_or_subject" };
  }
  await syncEmailSettingsFromDb();

  const from =
    runtimeMailFromOverride ||
    process.env.MAIL_FROM ||
    process.env.SMTP_USER ||
    "IEEE VSSUT Student Branch <no-reply@ieeevssutsb.pages.dev>";

  const mode = ["off", "auto", "resend", "smtp"].includes(String(providerOverride).toLowerCase())
    ? String(providerOverride).toLowerCase()
    : getEmailProviderMode();

  if (mode === "off") {
    return { sent: false, reason: "Email delivery is turned off in Admin Panel" };
  }

  const tryResendPool = async () => {
    const accounts = getResendAccounts();
    if (accounts.length === 0) {
      return { sent: false, reason: "resend_not_configured" };
    }
    let lastErr = { sent: false, provider: "resend", reason: "resend_failed" };
    const start = resendPointer % accounts.length;
    resendPointer = (resendPointer + 1) % accounts.length;

    for (let i = 0; i < accounts.length; i += 1) {
      const acc = accounts[(start + i) % accounts.length];
      try {
        const payload = { from: acc.from, to: [to], subject, text, html };
        if (Array.isArray(attachments) && attachments.length > 0) {
          payload.attachments = attachments.map((att) => ({
            filename: att.filename,
            content: Buffer.isBuffer(att.content)
              ? att.content.toString("base64")
              : att.content,
          }));
        }
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${acc.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          return { sent: true, provider: acc.label };
        }
        const body = await res.text().catch(() => "");
        lastErr = { sent: false, provider: acc.label, reason: `HTTP ${res.status}: ${body}` };
      } catch (err) {
        lastErr = { sent: false, provider: acc.label, reason: err.message };
      }
    }
    return lastErr;
  };

  const trySmtpPool = async () => {
    const accounts = getSmtpAccounts();
    if (accounts.length === 0) {
      return { sent: false, reason: "smtp_not_configured" };
    }
    let lastErr = { sent: false, provider: "smtp", reason: "smtp_failed" };
    const start = smtpPointer % accounts.length;
    smtpPointer = (smtpPointer + 1) % accounts.length;

    for (let i = 0; i < accounts.length; i += 1) {
      const acc = accounts[(start + i) % accounts.length];
      try {
        const transporter = getTransporterFor(acc);
        const mailOptions = { from: acc.from, to, subject, text, html };
        if (Array.isArray(attachments) && attachments.length > 0) {
          mailOptions.attachments = attachments;
        }
        await transporter.sendMail(mailOptions);
        return { sent: true, provider: acc.label };
      } catch (err) {
        lastErr = { sent: false, provider: acc.label, reason: err.message };
      }
    }
    return lastErr;
  };

  if (mode === "resend") {
    return tryResendPool();
  }

  if (mode === "smtp") {
    return trySmtpPool();
  }

  // Auto mode: try Resend pool first, and automatically fall back to SMTP pool (round-robin across all accounts)
  let lastResult = { sent: false, reason: "not_configured" };
  if (isResendConfigured()) {
    lastResult = await tryResendPool();
    if (lastResult.sent) return lastResult;
  }
  if (isSmtpConfigured()) {
    return trySmtpPool();
  }

  return lastResult;
}

/**
 * Builds and sends an event registration confirmation email.
 * Includes the private meeting link for Online events when configured on the event.
 */
export async function sendRegistrationReceipt({ event, registration }) {
  const mode =
    event.mode === "Online"
      ? "Online"
      : event.mode === "Hybrid"
      ? "Hybrid"
      : "Offline";
  const dateLabel = event.displayDate || event.dateRange || "TBA";
  const timeLabel = event.time || "TBA";
  const venueLine =
    mode === "Online"
      ? event.meetingLink
        ? `Meeting Link: ${event.meetingLink}`
        : "The meeting link will be shared prior to the session."
      : mode === "Hybrid"
      ? `Venue: ${event.venue || "VSSUT Campus, Burla"}${event.meetingLink ? ` · Online Link: ${event.meetingLink}` : ""}`
      : `Venue: ${event.venue || "VSSUT Campus, Burla"}`;

  const subject = `Registration Confirmed — ${event.title}`;

  const text = [
    `Hello ${registration.fullName},`,
    "",
    `Your registration for "${event.title}" with IEEE VSSUT Student Branch is confirmed!`,
    "",
    `Mode: ${mode}`,
    `Date: ${dateLabel}`,
    `Schedule: ${timeLabel}`,
    venueLine,
    `Registered Email: ${registration.email}`,
    `Phone: ${registration.phone}`,
    `Organization: ${registration.organization}`,
    "",
    "Thank you for participating!",
    "— IEEE VSSUT Student Branch, Burla, Odisha",
  ].join("\n");

  const safeMeetingHtml =
    mode === "Online"
      ? event.meetingLink
        ? `<p style="margin:12px 0;padding:12px 14px;background:#eaf5fc;border-left:4px solid #00629b;"><strong>Meeting Link:</strong> <a href="${escapeHtml(event.meetingLink)}" style="color:#00629b;">${escapeHtml(event.meetingLink)}</a></p>`
        : `<p style="margin:12px 0;padding:12px 14px;background:#eaf5fc;border-left:4px solid #00629b;">The meeting link will be sent to this email address before the event begins.</p>`
      : `<p style="margin:12px 0;padding:12px 14px;background:#eff6fa;border-left:4px solid #00629b;"><strong>Venue:</strong> ${escapeHtml(event.venue || "VSSUT Campus, Burla")}</p>`;

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #d1e1ed;background:#ffffff;">
      <div style="background:#00629b;color:#ffffff;padding:20px 24px;">
        <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#bce5ff;">IEEE VSSUT Student Branch</div>
        <h1 style="margin:6px 0 0;font-size:22px;">Registration Confirmed</h1>
      </div>
      <div style="padding:24px;color:#09243b;font-size:14px;line-height:1.6;">
        <p style="margin-top:0;">Hello <strong>${escapeHtml(registration.fullName)}</strong>,</p>
        <p>Your registration for <strong>${escapeHtml(event.title)}</strong> is confirmed.</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:13.5px;">
          <tr><td style="padding:8px;border:1px solid #d1e1ed;background:#eff6fa;width:36%;"><strong>Mode</strong></td><td style="padding:8px;border:1px solid #d1e1ed;">${escapeHtml(mode)}</td></tr>
          <tr><td style="padding:8px;border:1px solid #d1e1ed;background:#eff6fa;"><strong>Date</strong></td><td style="padding:8px;border:1px solid #d1e1ed;">${escapeHtml(dateLabel)}</td></tr>
          <tr><td style="padding:8px;border:1px solid #d1e1ed;background:#eff6fa;"><strong>Schedule</strong></td><td style="padding:8px;border:1px solid #d1e1ed;">${escapeHtml(timeLabel)}</td></tr>
          <tr><td style="padding:8px;border:1px solid #d1e1ed;background:#eff6fa;"><strong>Email</strong></td><td style="padding:8px;border:1px solid #d1e1ed;">${escapeHtml(registration.email)}</td></tr>
          <tr><td style="padding:8px;border:1px solid #d1e1ed;background:#eff6fa;"><strong>Organization</strong></td><td style="padding:8px;border:1px solid #d1e1ed;">${escapeHtml(registration.organization)}</td></tr>
        </table>
        ${safeMeetingHtml}
        <p style="color:#425b6f;font-size:12.5px;margin-bottom:0;">— IEEE VSSUT Student Branch · Veer Surendra Sai University of Technology, Burla, Odisha</p>
      </div>
    </div>
  `;

  return sendEmail({ to: registration.email, subject, text, html });
}
