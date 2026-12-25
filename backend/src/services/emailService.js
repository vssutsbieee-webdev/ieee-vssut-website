import nodemailer from "nodemailer";

let cachedTransporter = null;

function isResendConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);
}

function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  );
}

export function isEmailConfigured() {
  return isResendConfigured() || isSmtpConfigured();
}

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;
  const port = Number(process.env.SMTP_PORT || 587);
  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  return cachedTransporter;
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
export async function sendEmail({ to, subject, text, html, attachments = [] }) {
  if (!to || !subject) {
    return { sent: false, reason: "missing_to_or_subject" };
  }

  const from =
    process.env.MAIL_FROM ||
    process.env.SMTP_USER ||
    "IEEE VSSUT Student Branch <no-reply@ieeevssutsb.pages.dev>";

  if (isResendConfigured()) {
    try {
      const payload = { from, to: [to], subject, text, html };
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
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        return { sent: false, provider: "resend", reason: `HTTP ${res.status}: ${body}` };
      }
      return { sent: true, provider: "resend" };
    } catch (err) {
      return { sent: false, provider: "resend", reason: err.message };
    }
  }

  if (isSmtpConfigured()) {
    try {
      const transporter = getTransporter();
      const mailOptions = { from, to, subject, text, html };
      if (Array.isArray(attachments) && attachments.length > 0) {
        mailOptions.attachments = attachments;
      }
      await transporter.sendMail(mailOptions);
      return { sent: true, provider: "smtp" };
    } catch (err) {
      return { sent: false, provider: "smtp", reason: err.message };
    }
  }

  return { sent: false, reason: "not_configured" };
}

/**
 * Builds and sends an event registration confirmation email.
 * Includes the private meeting link for Online events when configured on the event.
 */
export async function sendRegistrationReceipt({ event, registration }) {
  const mode = event.mode === "Online" ? "Online" : "Offline";
  const dateLabel = event.displayDate || event.dateRange || "TBA";
  const timeLabel = event.time || "TBA";
  const venueLine =
    mode === "Online"
      ? event.meetingLink
        ? `Meeting Link: ${event.meetingLink}`
        : "The meeting link will be shared prior to the session."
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
