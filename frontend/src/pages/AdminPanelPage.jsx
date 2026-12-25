import { useCallback, useEffect, useState } from "react";
import ContactInboxPanel from "../components/editor/ContactInboxPanel.jsx";
import DevelopersAdminPanel from "../components/editor/DevelopersAdminPanel.jsx";
import SingletonEditor from "../components/editor/SingletonEditor.jsx";
import SponsorsAdminPanel from "../components/editor/SponsorsAdminPanel.jsx";
import PageBanner from "../components/PageBanner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest, PERMISSION_SECTIONS } from "../services/api.js";

const ROLE_OPTIONS = ["member", "editor", "admin"];

function ImportDefaultsPanel({ onImported }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleImport = async () => {
    setBusy(true);
    setMessage({ type: "", text: "" });
    try {
      const res = await apiRequest("/api/admin/import-defaults", {
        method: "POST",
      });
      const s = res?.summary || {};
      const ecText = s.ecMembersSkipped
        ? "EC Members skipped (already populated)"
        : `EC Members inserted: ${s.ecMembersInserted || 0}`;
      setMessage({
        type: "success",
        text: `Import complete — Home: ${s.home}, About: ${s.about}, Contact: ${s.contact}, Societies inserted: ${s.societiesInserted || 0} (${s.societiesExisting || 0} already existed), ${ecText}.`,
      });
      if (onImported) onImported();
    } catch (err) {
      setMessage({
        type: "error",
        text: err.message || "Failed to import default data.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel-card">
      <div>
        <span className="eyebrow">SUPERADMIN · ONE-CLICK IMPORT</span>
        <h2 className="panel-card__title">Import Branch Data to MongoDB</h2>
        <p className="section-subtitle">
          Safely imports the real 2026–2027 EC Members (51), 6 Societies &amp;
          AGs, and Home / About / Contact base content. Existing live edits are
          never overwritten, and no dummy events, gallery photos, or
          achievements are added.
        </p>
      </div>

      {message.text && (
        <div
          className={`alert alert--${message.type}`}
          role={message.type === "error" ? "alert" : "status"}
        >
          {message.text}
        </div>
      )}

      <div>
        <button
          type="button"
          className="btn btn--primary"
          disabled={busy}
          onClick={handleImport}
        >
          {busy ? "Importing…" : "Import Default Data"}
        </button>
      </div>
    </div>
  );
}

function ArchiveCleanupPanel({ onDeleted }) {
  const [target, setTarget] = useState("gallery");
  const [filterValue, setFilterValue] = useState("");
  const [preview, setPreview] = useState(null);
  const [confirmPhrase, setConfirmPhrase] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const expectedPhrase = `DELETE ${target.toUpperCase()}`;

  const filterPlaceholder =
    target === "events"
      ? "e.g. past (blank = all)"
      : target === "ec_members"
      ? "e.g. 2025-2026 (session)"
      : target === "achievements"
      ? "e.g. 2025 (year)"
      : "e.g. 2025 (date text)";

  const handlePreview = async () => {
    setBusy(true);
    setMessage({ type: "", text: "" });
    try {
      const res = await apiRequest("/api/admin/cleanup", {
        method: "POST",
        body: JSON.stringify({ target, filterValue, dryRun: true }),
      });
      setPreview(res);
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage({ type: "", text: "" });
    try {
      const res = await apiRequest("/api/admin/cleanup", {
        method: "POST",
        body: JSON.stringify({
          target,
          filterValue,
          dryRun: false,
          confirmPhrase,
          confirmPassword,
        }),
      });
      setMessage({
        type: "success",
        text: `Deleted ${res.deletedRecords} MongoDB record(s) and ${res.deletedAssets} Cloudinary asset(s)${
          res.failedAssets > 0 ? ` (${res.failedAssets} asset(s) already missing or skipped)` : ""
        }.`,
      });
      setPreview(null);
      setConfirmPhrase("");
      setConfirmPassword("");
      if (onDeleted) onDeleted();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel-card cleanup-panel">
      <div>
        <span className="eyebrow">SUPERADMIN · DUAL CLEANUP</span>
        <h2 className="panel-card__title">
          Yearly Storage Cleanup (MongoDB + Cloudinary)
        </h2>
        <p className="section-subtitle">
          Preview how many records and Cloudinary images match an older year or
          session, then permanently delete both with password re-verification.
        </p>
      </div>

      {message.text && (
        <div
          className={`alert alert--${message.type}`}
          role={message.type === "error" ? "alert" : "status"}
        >
          {message.text}
        </div>
      )}

      <div className="editor-grid-2">
        <div className="form-field">
          <label htmlFor="cleanup-target">Target Collection</label>
          <select
            id="cleanup-target"
            value={target}
            onChange={(e) => {
              setTarget(e.target.value);
              setPreview(null);
              setConfirmPhrase("");
            }}
          >
            <option value="gallery">Gallery Items</option>
            <option value="events">Events</option>
            <option value="ec_members">EC Members</option>
            <option value="achievements">Achievements</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="cleanup-filter">Optional Filter</label>
          <input
            id="cleanup-filter"
            type="text"
            placeholder={filterPlaceholder}
            value={filterValue}
            onChange={(e) => {
              setFilterValue(e.target.value);
              setPreview(null);
            }}
          />
        </div>
      </div>

      <div>
        <button
          type="button"
          className="btn btn--secondary"
          disabled={busy}
          onClick={handlePreview}
        >
          {busy ? "Checking…" : "Preview Matching Data (Dry Run)"}
        </button>
      </div>

      {preview && (
        <form className="cleanup-confirm-box" onSubmit={handleDelete}>
          <p>
            <strong>Preview:</strong> Found{" "}
            <strong>{preview.matchingRecords}</strong> MongoDB record(s) and{" "}
            <strong>{preview.matchingCloudinaryAssets}</strong> linked
            Cloudinary image(s)
            {preview.filterValue ? ` matching "${preview.filterValue}"` : ""}.
          </p>

          {preview.matchingRecords > 0 && (
            <>
              <div className="editor-grid-2">
                <div className="form-field">
                  <label htmlFor="cleanup-phrase">
                    Type <code>{expectedPhrase}</code> to confirm
                  </label>
                  <input
                    id="cleanup-phrase"
                    type="text"
                    required
                    placeholder={expectedPhrase}
                    value={confirmPhrase}
                    onChange={(e) => setConfirmPhrase(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="cleanup-password">
                    Re-enter Superadmin Password
                  </label>
                  <input
                    id="cleanup-password"
                    type="password"
                    required
                    placeholder="Your current password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
              <button
                type="submit"
                className="btn btn--danger"
                disabled={busy || confirmPhrase.trim() !== expectedPhrase}
              >
                {busy
                  ? "Deleting…"
                  : "Permanently Delete from MongoDB & Cloudinary"}
              </button>
            </>
          )}
        </form>
      )}
    </div>
  );
}

function NewsletterNotifyPanel() {
  const [open, setOpen] = useState(false);
  const [subscribers, setSubscribers] = useState([]);
  const [events, setEvents] = useState([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [showSubs, setShowSubs] = useState(false);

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
    setLoadingSubs(true);
    try {
      const [subRes, evRes, mailRes] = await Promise.all([
        apiRequest("/api/newsletter/subscribers"),
        apiRequest("/api/events"),
        apiRequest("/api/newsletter/email-status"),
      ]);
      if (Array.isArray(subRes?.items)) setSubscribers(subRes.items);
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
        text: err.message || "Failed to load subscribers or events.",
      });
    } finally {
      setLoadingSubs(false);
    }
  }, [eventId]);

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

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) loadPanelData();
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
    <div className="panel-card">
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
          className="btn btn--secondary"
          onClick={handleToggle}
        >
          {open ? "Hide Panel" : "Open Notification Center"}
        </button>
      </div>

      {open && (
        <div style={{ display: "grid", gap: "1rem", marginTop: "0.5rem" }}>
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
                <div className="form-field" style={{ minWidth: "220px" }}>
                  <select
                    aria-label="Email delivery mode"
                    value={emailStatus.mode || "auto"}
                    onChange={(e) => handleModeChange(e.target.value)}
                  >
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
                <strong>Connected Gmail / SMTP Senders (Managed Here)</strong>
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
                    No Gmail/SMTP accounts added here yet. Add one below (uses Google App Password—no backend edits needed).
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

          <div className="editor-subcard">
            <div className="editor-section-head">
              <div>
                <strong>
                  Active Subscribers:{" "}
                  {loadingSubs ? "Loading…" : subscribers.length}
                </strong>
              </div>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => setShowSubs((prev) => !prev)}
                  disabled={loadingSubs || subscribers.length === 0}
                >
                  {showSubs ? "Hide List" : "View Subscribers"}
                </button>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={loadPanelData}
                  disabled={loadingSubs}
                >
                  Refresh
                </button>
              </div>
            </div>

            {showSubs && subscribers.length > 0 && (
              <div
                style={{
                  maxHeight: "180px",
                  overflowY: "auto",
                  display: "grid",
                  gap: "0.35rem",
                  paddingTop: "0.5rem",
                }}
              >
                {subscribers.map((s) => (
                  <div
                    key={s._id || s.email}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "0.5rem",
                      fontSize: "0.85rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <span>
                      {s.email}
                      {s.name ? ` (${s.name})` : ""}
                    </span>
                    <span style={{ opacity: 0.7 }}>
                      {s.createdAt
                        ? new Date(s.createdAt).toLocaleDateString()
                        : ""}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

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
                    All Newsletter Subscribers ({subscribers.length})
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
      )}
    </div>
  );
}

function SubscribersAdminPanel() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const loadSubscribers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/api/newsletter/subscribers");
      setSubscribers(Array.isArray(res?.subscribers) ? res.subscribers : []);
    } catch (err) {
      setError(err.message || "Failed to load subscribers.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubscribers();
  }, [loadSubscribers]);

  const q = search.trim().toLowerCase();
  const filtered = q
    ? subscribers.filter(
        (s) =>
          String(s.email || "").toLowerCase().includes(q) ||
          String(s.name || "").toLowerCase().includes(q)
      )
    : subscribers;

  return (
    <div className="panel-card" style={{ display: "grid", gap: "1rem" }}>
      <div className="editor-section-head">
        <div>
          <span className="eyebrow">NEWSLETTER AUDIENCE</span>
          <h2 className="panel-card__title">
            Subscribers ({subscribers.length})
          </h2>
          <p className="section-subtitle">
            People subscribed to IEEE VSSUT Student Branch updates and announcements.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={loadSubscribers}
          disabled={loading}
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      <div className="form-field">
        <label htmlFor="sub-search">Search subscribers</label>
        <input
          id="sub-search"
          type="search"
          placeholder="Filter by email or name…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="loading-text">Loading subscribers…</p>
      ) : filtered.length === 0 ? (
        <p className="section-subtitle">No subscribers found.</p>
      ) : (
        <div style={{ display: "grid", gap: "0.55rem" }}>
          {filtered.map((s, idx) => (
            <div key={s._id || s.email || idx} className="editor-item-row">
              <div className="editor-item-row__info">
                <strong>{s.email}</strong>
                <span>
                  {s.name ? `${s.name} · ` : ""}
                  {s.createdAt
                    ? `Subscribed ${new Date(s.createdAt).toLocaleDateString()}`
                    : "Active subscriber"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function JoinRequestsAdminPanel() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState("");

  const loadApps = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const appRes = await apiRequest("/api/join-team");
      setApps(Array.isArray(appRes?.items) ? appRes.items : []);
    } catch (err) {
      setError(err.message || "Failed to load join requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApps();
  }, [loadApps]);

  const filtered =
    statusFilter === "all"
      ? apps
      : apps.filter((a) => a.status === statusFilter);

  return (
    <div className="panel-card" style={{ display: "grid", gap: "1rem" }}>
      <div className="editor-section-head">
        <div>
          <span className="eyebrow">MEMBERSHIP &amp; TEAM</span>
          <h2 className="panel-card__title">
            Join Requests ({apps.length})
          </h2>
          <p className="section-subtitle">
            Review students who applied to join IEEE VSSUT Student Branch teams.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={loadApps}
          disabled={loading}
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      <div className="form-field" style={{ maxWidth: "240px" }}>
        <label htmlFor="join-status-filter">Filter by status</label>
        <select
          id="join-status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All ({apps.length})</option>
          <option value="pending">pending</option>
          <option value="shortlisted">shortlisted</option>
          <option value="accepted">accepted</option>
          <option value="rejected">rejected</option>
        </select>
      </div>

      {loading ? (
        <p className="loading-text">Loading join requests…</p>
      ) : filtered.length === 0 ? (
        <p className="section-subtitle">No join requests match this filter.</p>
      ) : (
        <div style={{ display: "grid", gap: "0.65rem" }}>
          {filtered.map((a) => (
            <div key={a._id} className="editor-item-row">
              <div className="editor-item-row__info">
                <strong>
                  {a.name} · {a.preferredTeam}
                </strong>
                <span>
                  {a.email}
                  {a.branch ? ` · ${a.branch}` : ""}
                  {a.year ? ` · ${a.year}` : ""}
                  {a.createdAt
                    ? ` · ${new Date(a.createdAt).toLocaleDateString()}`
                    : ""}
                </span>
              </div>
              <select
                aria-label={`Status for ${a.name}`}
                value={a.status}
                onChange={async (e) => {
                  const status = e.target.value;
                  await apiRequest(`/api/join-team/${a._id}`, {
                    method: "PATCH",
                    body: { status },
                  });
                  setApps((prev) =>
                    prev.map((it) =>
                      it._id === a._id ? { ...it, status } : it
                    )
                  );
                }}
              >
                <option value="pending">pending</option>
                <option value="shortlisted">shortlisted</option>
                <option value="accepted">accepted</option>
                <option value="rejected">rejected</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ActivityLogsPanel() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const logRes = await apiRequest("/api/admin/activity-logs?limit=25");
      if (Array.isArray(logRes?.items)) setLogs(logRes.items);
    } catch {
      // Ignore errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="panel-card" style={{ display: "grid", gap: "1rem" }}>
      <div className="editor-section-head">
        <div>
          <span className="eyebrow">OPERATIONS &amp; AUDIT</span>
          <h2 className="panel-card__title">
            Recent Activity Logs ({logs.length})
          </h2>
        </div>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={load}
          disabled={loading}
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {loading ? (
        <p className="loading-text">Loading activity logs…</p>
      ) : logs.length === 0 ? (
        <p className="section-subtitle">No activity logs yet.</p>
      ) : (
        <div style={{ display: "grid", gap: "0.45rem" }}>
          {logs.map((l) => (
            <div key={l._id} className="editor-subcard">
              <strong>{l.action}</strong> —{" "}
              <span>{l.actorEmail || "system"}</span>
              <span style={{ float: "right", fontSize: "0.8rem" }}>
                {l.createdAt ? new Date(l.createdAt).toLocaleString() : ""}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminPanelPage() {
  const { user: currentUser, hasPermission } = useAuth();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [activeTab, setActiveTab] = useState("users");
  const [expandedUserId, setExpandedUserId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (roleFilter) qs.set("role", roleFilter);

      const [usersRes, statsRes] = await Promise.all([
        apiRequest(`/api/admin/users?${qs.toString()}`),
        apiRequest("/api/admin/stats"),
      ]);
      setUsers(usersRes.users || []);
      setStats(statsRes.stats || null);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to load admin data.",
      });
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLocalChange = (userId, updater) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? updater(u) : u)));
  };

  const handleTogglePermission = (userId, permKey) => {
    handleLocalChange(userId, (u) => ({
      ...u,
      permissions: {
        ...(u.permissions || {}),
        [permKey]: !u.permissions?.[permKey],
      },
    }));
  };

  const handleSaveUser = async (targetUser) => {
    setSavingId(targetUser.id);
    setFeedback({ type: "", message: "" });
    try {
      const allowedSocieties =
        typeof targetUser.allowedSocietiesInput === "string"
          ? targetUser.allowedSocietiesInput
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : targetUser.allowedSocieties || [];

      const res = await apiRequest(`/api/admin/users/${targetUser.id}/access`, {
        method: "PUT",
        body: JSON.stringify({
          role: targetUser.role,
          permissions: targetUser.permissions,
          allowedSocieties,
        }),
      });

      handleLocalChange(targetUser.id, () => res.user);
      setFeedback({
        type: "success",
        message: `Updated access for ${targetUser.email}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to update user.",
      });
    } finally {
      setSavingId(null);
    }
  };

  const adminTabs = [
    { key: "users", label: "Users & Access" },
    ...(hasPermission("home") ? [{ key: "slider", label: "Hero Slider" }] : []),
    ...(hasPermission("contact") ? [{ key: "inbox", label: "Contact Inbox" }] : []),
    { key: "notifications", label: "Notifications" },
    { key: "subscribers", label: "Subscribers" },
    { key: "joinRequests", label: "Join Requests" },
    { key: "sponsors", label: "Sponsors" },
    { key: "developers", label: "Developers" },
    { key: "operations", label: "Activity Logs" },
    ...(currentUser?.role === "superadmin"
      ? [{ key: "system", label: "System Tools" }]
      : []),
  ];

  return (
    <div className="events-page admin-page">
      <PageBanner
        eyebrow="ADMIN PANEL"
        title="Branch Control Center"
        description="Manage user roles, section permissions, notifications, applications, and branch operations from one organized workspace."
        cardLabel="SIGNED IN AS"
        cardTitle={(currentUser?.role || "admin").toUpperCase()}
        cardText={currentUser?.email || ""}
      />

      <section className="section section--transparent studio-section">
        <div className="container admin-stack">
          {stats && (
            <div className="stats-strip stats-strip--6">
              <div className="stat-box">
                <strong>{stats.users}</strong>
                <span>Registered Users</span>
              </div>
              <div className="stat-box">
                <strong>{stats.events}</strong>
                <span>Events</span>
              </div>
              <div className="stat-box">
                <strong>{stats.ecMembers}</strong>
                <span>EC Members</span>
              </div>
              <div className="stat-box">
                <strong>{stats.societies}</strong>
                <span>Societies &amp; AGs</span>
              </div>
              <div className="stat-box">
                <strong>{stats.gallery}</strong>
                <span>Gallery Items</span>
              </div>
              <div className="stat-box">
                <strong>{stats.achievements}</strong>
                <span>Achievements</span>
              </div>
            </div>
          )}

          <div
            className="studio-tabs"
            role="tablist"
            aria-label="Admin workspace sections"
          >
            {adminTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`studio-tab-pill ${
                  activeTab === tab.key ? "is-active" : ""
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {feedback.message && (
            <div
              className={`alert alert--${feedback.type}`}
              role={feedback.type === "error" ? "alert" : "status"}
            >
              {feedback.message}
            </div>
          )}

          {activeTab === "users" && (
            <div className="panel-card admin-users-panel">
              <div className="admin-toolbar">
                <input
                  type="search"
                  placeholder="Search users by name or email…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="admin-search"
                />
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="admin-select"
                  aria-label="Filter by role"
                >
                  <option value="">All roles</option>
                  <option value="superadmin">Superadmin</option>
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="member">Member</option>
                </select>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={loadData}
                >
                  Refresh
                </button>
              </div>

              {loading ? (
                <p className="loading-text">Loading users…</p>
              ) : users.length === 0 ? (
                <p className="section-subtitle">No matching users found.</p>
              ) : (
                <div className="admin-users-list">
                  {users.map((u) => {
                    const isTargetSuper = u.role === "superadmin";
                    const locked =
                      isTargetSuper && currentUser?.role !== "superadmin";
                    const isExpanded = expandedUserId === u.id;
                    const enabledPermCount = isTargetSuper
                      ? PERMISSION_SECTIONS.length
                      : PERMISSION_SECTIONS.filter(
                          (sec) => u.permissions?.[sec.key]
                        ).length;
                    const socString =
                      u.allowedSocietiesInput !== undefined
                        ? u.allowedSocietiesInput
                        : (u.allowedSocieties || []).join(", ");

                    return (
                      <article key={u.id} className="admin-user-card">
                        <div className="admin-user-card__head">
                          <div className="admin-user-card__identity">
                            <h3>{u.name}</h3>
                            <p className="admin-user-card__email">
                              {u.email} · <span>{u.authProvider}</span> ·{" "}
                              <strong>{enabledPermCount}</strong> section(s)
                            </p>
                          </div>

                          <div className="admin-user-card__controls">
                            <label className="sr-only" htmlFor={`role-${u.id}`}>
                              Role for {u.email}
                            </label>
                            <select
                              id={`role-${u.id}`}
                              value={u.role}
                              disabled={locked || isTargetSuper}
                              onChange={(e) =>
                                handleLocalChange(u.id, (prev) => ({
                                  ...prev,
                                  role: e.target.value,
                                }))
                              }
                              className="admin-select"
                            >
                              {isTargetSuper && (
                                <option value="superadmin">superadmin</option>
                              )}
                              {ROLE_OPTIONS.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              className="btn btn--secondary btn--sm"
                              onClick={() =>
                                setExpandedUserId(isExpanded ? null : u.id)
                              }
                            >
                              {isExpanded ? "Hide Perms" : "Permissions"}
                            </button>

                            <button
                              type="button"
                              className="btn btn--primary btn--sm"
                              disabled={locked || savingId === u.id}
                              onClick={() => handleSaveUser(u)}
                            >
                              {savingId === u.id ? "Saving…" : "Save"}
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="admin-user-card__drawer">
                            <div className="admin-perms-grid">
                              {PERMISSION_SECTIONS.map((sec) => {
                                const checked =
                                  isTargetSuper ||
                                  Boolean(u.permissions?.[sec.key]);
                                return (
                                  <label
                                    key={sec.key}
                                    className={`admin-perm-check ${
                                      checked ? "admin-perm-check--on" : ""
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      disabled={locked || isTargetSuper}
                                      onChange={() =>
                                        handleTogglePermission(u.id, sec.key)
                                      }
                                    />
                                    <span>{sec.label}</span>
                                  </label>
                                );
                              })}
                            </div>

                            <div className="admin-society-scope">
                              <label htmlFor={`soc-${u.id}`}>
                                Allowed societies (optional comma-separated, e.g.{" "}
                                <code>CASS, CS</code> — blank = all):
                              </label>
                              <input
                                id={`soc-${u.id}`}
                                type="text"
                                disabled={locked || isTargetSuper}
                                placeholder="All societies"
                                value={socString}
                                onChange={(e) =>
                                  handleLocalChange(u.id, (prev) => ({
                                    ...prev,
                                    allowedSocietiesInput: e.target.value,
                                  }))
                                }
                              />
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "slider" && hasPermission("home") && (
            <div className="panel-card">
              <div className="editor-section-head">
                <div>
                  <span className="eyebrow">HOME HERO BANNER</span>
                  <h2 className="panel-card__title">Master Slider Editor</h2>
                  <p className="section-subtitle">
                    Upload banner photos to Cloudinary, reorder slides, and
                    configure focus framing for desktop and mobile.
                  </p>
                </div>
              </div>
              <SingletonEditor sectionKey="home" />
            </div>
          )}

          {activeTab === "inbox" && hasPermission("contact") && (
            <ContactInboxPanel />
          )}

          {activeTab === "notifications" && <NewsletterNotifyPanel />}

          {activeTab === "subscribers" && <SubscribersAdminPanel />}

          {activeTab === "joinRequests" && <JoinRequestsAdminPanel />}

          {activeTab === "sponsors" && <SponsorsAdminPanel />}

          {activeTab === "developers" && <DevelopersAdminPanel />}

          {activeTab === "operations" && <ActivityLogsPanel />}

          {activeTab === "system" && currentUser?.role === "superadmin" && (
            <div className="admin-stack">
              <ImportDefaultsPanel onImported={loadData} />
              <ArchiveCleanupPanel onDeleted={loadData} />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
