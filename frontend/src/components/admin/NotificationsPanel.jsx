import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";

export default function NotificationsPanel() {
  const [subscribersCount, setSubscribersCount] = useState(0);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [audience, setAudience] = useState("subscribers");
  const [eventId, setEventId] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });
  const [emailStatus, setEmailStatus] = useState(null);
  const [testEmail, setTestEmail] = useState("");
  const [testingEmail, setTestingEmail] = useState(false);
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPass, setSmtpPass] = useState("");
  const [smtpLabel, setSmtpLabel] = useState("");
  const [smtpHost, setSmtpHost] = useState("smtp.gmail.com");
  const [smtpPort, setSmtpPort] = useState(587);
  const [addingSmtp, setAddingSmtp] = useState(false);

  const loadPanelData = useCallback(async () => {
    setLoading(true);
    try {
      const [subRes, evRes, mailRes] = await Promise.all([
        apiRequest("/api/newsletter/subscribers"),
        apiRequest("/api/events"),
        apiRequest("/api/newsletter/email-status"),
      ]);
      if (Array.isArray(subRes?.items)) setSubscribersCount(subRes.items.length);
      if (mailRes) setEmailStatus(mailRes);
      if (Array.isArray(evRes?.items)) {
        setEvents(evRes.items);
        if (!eventId && evRes.items[0]?._id) {
          setEventId(evRes.items[0]._id);
        }
      }
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Failed to load notification data.",
      });
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadPanelData();
  }, [loadPanelData]);

  const handleModeChange = async (nextMode) => {
    try {
      const res = await apiRequest("/api/newsletter/email-mode", {
        method: "PUT",
        body: { mode: nextMode },
      });
      setEmailStatus(res);
      setStatusMsg({
        type: "success",
        text: `Email delivery mode set to ${res.mode.toUpperCase()}.`,
      });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Failed to switch email provider mode.",
      });
    }
  };

  const handleSendTest = async (e) => {
    e.preventDefault();
    setTestingEmail(true);
    setStatusMsg({ type: "", text: "" });
    try {
      const res = await apiRequest("/api/newsletter/test-email", {
        method: "POST",
        body: { to: testEmail.trim() },
      });
      setStatusMsg({ type: "success", text: res.message || "Test email sent!" });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Test email failed.",
      });
    } finally {
      setTestingEmail(false);
    }
  };

  const handleAddSmtp = async (e) => {
    e.preventDefault();
    setAddingSmtp(true);
    setStatusMsg({ type: "", text: "" });
    try {
      const res = await apiRequest("/api/newsletter/smtp-accounts", {
        method: "POST",
        body: {
          label: smtpLabel.trim(),
          host: smtpHost.trim() || "smtp.gmail.com",
          port: Number(smtpPort) || 587,
          user: smtpUser.trim(),
          pass: smtpPass.trim(),
        },
      });
      setEmailStatus(res);
      setSmtpUser("");
      setSmtpPass("");
      setSmtpLabel("");
      setStatusMsg({
        type: "success",
        text: `Added sender ${smtpUser.trim()} (${res.smtpCount} SMTP account(s) active).`,
      });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Failed to add SMTP sender.",
      });
    } finally {
      setAddingSmtp(false);
    }
  };

  const handleRemoveSmtp = async (accountId) => {
    setStatusMsg({ type: "", text: "" });
    try {
      const res = await apiRequest(
        `/api/newsletter/smtp-accounts/${encodeURIComponent(accountId)}`,
        { method: "DELETE" }
      );
      setEmailStatus(res);
      setStatusMsg({ type: "success", text: "Removed SMTP sender account." });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Failed to remove SMTP sender.",
      });
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (audience === "event_registrants" && !eventId) {
      setStatusMsg({ type: "error", text: "Please select an event." });
      return;
    }
    setSending(true);
    setStatusMsg({ type: "", text: "" });
    try {
      const escaped = message
        .trim()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\n/g, "<br/>");
      const html = `<div style="font-family:sans-serif;line-height:1.6;color:#0f172a">${escaped}</div>`;

      const res = await apiRequest("/api/newsletter/notify", {
        method: "POST",
        body: {
          audience,
          eventId: audience === "event_registrants" ? eventId : "",
          subject: subject.trim(),
          html,
        },
      });
      setStatusMsg({
        type: "success",
        text: `Notification sent to ${res.sent ?? 0} of ${res.targeted ?? 0} recipient(s).`,
      });
      setSubject("");
      setMessage("");
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Failed to send email notification.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="panel-card" style={{ display: "grid", gap: "1rem" }}>
      <div className="editor-section-head">
        <div>
          <span className="eyebrow">EMAIL &amp; RESEND NOTIFICATIONS</span>
          <h2 className="panel-card__title">
            Newsletter &amp; Targeted Notifications
          </h2>
          <p className="section-subtitle">
            Compose and send bulk email updates via Resend/SMTP to newsletter
            subscribers or specific event registrants.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={loadPanelData}
          disabled={loading}
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {statusMsg.text && (
        <div
          className={`alert alert--${statusMsg.type}`}
          role={statusMsg.type === "error" ? "alert" : "status"}
        >
          {statusMsg.text}
        </div>
      )}

      {emailStatus && (
        <div className="editor-subcard" style={{ display: "grid", gap: "0.75rem" }}>
          <div className="editor-section-head">
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
              <strong>Email Providers:</strong>
              <span
                className={`inbox-status-pill ${
                  emailStatus.resendConfigured ? "inbox-status-pill--resolved" : ""
                }`}
              >
                Resend:{" "}
                {emailStatus.resendConfigured
                  ? `${emailStatus.resendCount || 1} Ready`
                  : "Not Set"}
              </span>
              <span
                className={`inbox-status-pill ${
                  emailStatus.smtpConfigured ? "inbox-status-pill--resolved" : ""
                }`}
              >
                SMTP:{" "}
                {emailStatus.smtpConfigured
                  ? `${emailStatus.smtpCount || 1} Account(s) Ready`
                  : "Not Set"}
              </span>
            </div>
            <div className="form-field" style={{ minWidth: "240px" }}>
              <select
                aria-label="Email delivery mode"
                value={emailStatus.mode || "off"}
                onChange={(e) => handleModeChange(e.target.value)}
              >
                <option value="off">Off (Disabled — Website Only)</option>
                <option value="auto">Auto (Resend → SMTP Fallback)</option>
                <option value="resend">Resend Only</option>
                <option value="smtp">SMTP Only (Gmail / Workspace)</option>
              </select>
            </div>
          </div>

          <form onSubmit={handleSendTest} className="event-team-form">
            <input
              type="email"
              required
              className="event-team-form__input"
              placeholder="Send a test email to…"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn--secondary btn--sm event-team-form__btn"
              disabled={testingEmail || !emailStatus.configured}
            >
              {testingEmail ? "Testing…" : "Send Test Email"}
            </button>
          </form>

          <div
            style={{
              borderTop: "1px solid var(--color-border)",
              paddingTop: "0.75rem",
              display: "grid",
              gap: "0.75rem",
            }}
          >
            <strong>Connected Gmail / SMTP Senders</strong>
            {(emailStatus.dbSmtpAccounts || []).length > 0 ? (
              <div style={{ display: "grid", gap: "0.5rem" }}>
                {emailStatus.dbSmtpAccounts.map((acc) => (
                  <div key={acc._id} className="editor-item-row">
                    <div className="editor-item-row__info">
                      <strong>{acc.user}</strong>
                      <span>
                        {acc.label ? `${acc.label} · ` : ""}
                        {acc.host}:{acc.port}
                      </span>
                    </div>
                    <div className="editor-item-row__actions">
                      <button
                        type="button"
                        className="btn-danger-link"
                        onClick={() => handleRemoveSmtp(acc._id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: "0.85rem", opacity: 0.8 }}>
                No Gmail/SMTP accounts added here yet. Add one below (uses Google
                App Password).
              </p>
            )}

            <form onSubmit={handleAddSmtp} style={{ display: "grid", gap: "0.65rem" }}>
              <div className="editor-grid-2">
                <div className="form-field">
                  <label htmlFor="smtp-user">Gmail / Sender Email</label>
                  <input
                    id="smtp-user"
                    type="email"
                    required
                    placeholder="ieeevssut.sender@gmail.com"
                    value={smtpUser}
                    onChange={(e) => setSmtpUser(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="smtp-pass">Google App Password</label>
                  <input
                    id="smtp-pass"
                    type="password"
                    required
                    placeholder="16-character App Password"
                    value={smtpPass}
                    onChange={(e) => setSmtpPass(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="smtp-label">Label (optional)</label>
                  <input
                    id="smtp-label"
                    type="text"
                    placeholder="e.g., Sender 1"
                    value={smtpLabel}
                    onChange={(e) => setSmtpLabel(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="smtp-host">SMTP Host &amp; Port</label>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <input
                      id="smtp-host"
                      type="text"
                      value={smtpHost}
                      onChange={(e) => setSmtpHost(e.target.value)}
                      style={{ flex: 1, minWidth: 0 }}
                    />
                    <input
                      type="number"
                      aria-label="SMTP Port"
                      value={smtpPort}
                      onChange={(e) => setSmtpPort(e.target.value)}
                      style={{ width: "86px" }}
                    />
                  </div>
                </div>
              </div>
              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn--secondary btn--sm"
                  disabled={addingSmtp}
                >
                  {addingSmtp ? "Adding…" : "+ Add Gmail / SMTP Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSend}
        className="editor-subcard"
        style={{ display: "grid", gap: "0.9rem" }}
      >
        <div className="editor-grid-2">
          <div className="form-field">
            <label htmlFor="notify-audience">Target Audience</label>
            <select
              id="notify-audience"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            >
              <option value="subscribers">
                All Newsletter Subscribers ({subscribersCount})
              </option>
              <option value="event_registrants">
                Specific Event Registrants
              </option>
            </select>
          </div>

          {audience === "event_registrants" && (
            <div className="form-field">
              <label htmlFor="notify-event">Select Event</label>
              <select
                id="notify-event"
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
              >
                {events.length === 0 ? (
                  <option value="">No events available</option>
                ) : (
                  events.map((ev) => (
                    <option key={ev._id} value={ev._id}>
                      {ev.title}
                    </option>
                  ))
                )}
              </select>
            </div>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="notify-subject">Email Subject</label>
          <input
            id="notify-subject"
            type="text"
            required
            placeholder="e.g., IEEE VSSUT SB — Upcoming Workshop Reminder"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="notify-message">Message</label>
          <textarea
            id="notify-message"
            rows={4}
            required
            placeholder="Write your announcement or update…"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={sending}
          >
            {sending ? "Sending…" : "Send Email Notification"}
          </button>
        </div>
      </form>
    </div>
  );
}
