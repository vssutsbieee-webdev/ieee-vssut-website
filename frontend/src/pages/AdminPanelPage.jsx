import { useCallback, useEffect, useState } from "react";
import ContactInboxPanel from "../components/editor/ContactInboxPanel.jsx";
import SingletonEditor from "../components/editor/SingletonEditor.jsx";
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

  const loadPanelData = useCallback(async () => {
    setLoadingSubs(true);
    try {
      const [subRes, evRes] = await Promise.all([
        apiRequest("/api/newsletter/subscribers"),
        apiRequest("/api/events"),
      ]);
      if (Array.isArray(subRes?.items)) setSubscribers(subRes.items);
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

function ActivityAndApplicationsPanel() {
  const [logs, setLogs] = useState([]);
  const [apps, setApps] = useState([]);
  const [open, setOpen] = useState(false);

  const load = async () => {
    try {
      const [logRes, appRes] = await Promise.all([
        apiRequest("/api/admin/activity-logs?limit=25"),
        apiRequest("/api/join-team"),
      ]);
      if (Array.isArray(logRes?.items)) setLogs(logRes.items);
      if (Array.isArray(appRes?.items)) setApps(appRes.items);
    } catch {
      // Ignore errors
    }
  };

  return (
    <div className="panel-card">
      <div className="editor-section-head">
        <div>
          <span className="eyebrow">OPERATIONS &amp; AUDIT</span>
          <h2 className="panel-card__title">
            Team Applications &amp; Activity Logs
          </h2>
        </div>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => {
            const next = !open;
            setOpen(next);
            if (next) load();
          }}
        >
          {open ? "Hide Panel" : "View Logs & Applications"}
        </button>
      </div>

      {open && (
        <div style={{ display: "grid", gap: "1.25rem", marginTop: "1rem" }}>
          <div>
            <h3 style={{ marginBottom: "0.5rem" }}>
              Join Team Applications ({apps.length})
            </h3>
            {apps.length === 0 ? (
              <p className="section-subtitle">No applications yet.</p>
            ) : (
              <div style={{ display: "grid", gap: "0.65rem" }}>
                {apps.map((a) => (
                  <div key={a._id} className="editor-item-row">
                    <div>
                      <strong>{a.name}</strong> · {a.preferredTeam} ({a.status})
                      <p style={{ margin: 0, fontSize: "0.85rem" }}>
                        {a.email}
                        {a.branch ? ` · ${a.branch}` : ""}
                        {a.year ? ` · ${a.year}` : ""}
                      </p>
                    </div>
                    <select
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

          <div>
            <h3 style={{ marginBottom: "0.5rem" }}>
              Recent Activity Logs ({logs.length})
            </h3>
            {logs.length === 0 ? (
              <p className="section-subtitle">No activity logs yet.</p>
            ) : (
              <div style={{ display: "grid", gap: "0.45rem" }}>
                {logs.map((l) => (
                  <div key={l._id} className="editor-subcard">
                    <strong>{l.action}</strong> —{" "}
                    <span>{l.actorEmail || "system"}</span>
                    <span style={{ float: "right", fontSize: "0.8rem" }}>
                      {l.createdAt
                        ? new Date(l.createdAt).toLocaleString()
                        : ""}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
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
  const [showSliderEditor, setShowSliderEditor] = useState(true);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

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

  return (
    <div className="events-page">
      <PageBanner
        eyebrow="ADMIN PANEL"
        title="Access & User Management"
        description="Manage registered users, assign roles, toggle granular per-section editing permissions, and run authenticated yearly storage cleanup."
        cardLabel="SIGNED IN AS"
        cardTitle={(currentUser?.role || "admin").toUpperCase()}
        cardText={currentUser?.email || ""}
      />

      <section className="section section--transparent">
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

          {feedback.message && (
            <div
              className={`alert alert--${feedback.type}`}
              role={feedback.type === "error" ? "alert" : "status"}
            >
              {feedback.message}
            </div>
          )}

          <div>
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
              <div className="panel-card">
                <p className="section-subtitle">No matching users found.</p>
              </div>
            ) : (
              <div className="admin-users-list">
                {users.map((u) => {
                  const isTargetSuper = u.role === "superadmin";
                  const locked =
                    isTargetSuper && currentUser?.role !== "superadmin";
                  const socString =
                    u.allowedSocietiesInput !== undefined
                      ? u.allowedSocietiesInput
                      : (u.allowedSocieties || []).join(", ");

                  return (
                    <article key={u.id} className="admin-user-card">
                      <div className="admin-user-card__head">
                        <div>
                          <h3>{u.name}</h3>
                          <p className="admin-user-card__email">
                            {u.email} · <span>{u.authProvider}</span>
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
                            className="btn btn--primary"
                            disabled={locked || savingId === u.id}
                            onClick={() => handleSaveUser(u)}
                          >
                            {savingId === u.id ? "Saving…" : "Save"}
                          </button>
                        </div>
                      </div>

                      <div className="admin-perms-grid">
                        {PERMISSION_SECTIONS.map((sec) => {
                          const checked =
                            isTargetSuper || Boolean(u.permissions?.[sec.key]);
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
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {hasPermission("home") && (
            <div className="panel-card">
              <div className="editor-section-head">
                <div>
                  <span className="eyebrow">HOME HERO BANNER</span>
                  <h2 className="panel-card__title">Master Slider Editor</h2>
                  <p className="section-subtitle">
                    Upload banner photos to Cloudinary, add/edit/remove slides,
                    and update hero headings and CTA buttons right from the
                    Admin Panel.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => setShowSliderEditor((prev) => !prev)}
                >
                  {showSliderEditor ? "Hide Editor" : "Edit Master Slider"}
                </button>
              </div>
              {showSliderEditor && <SingletonEditor sectionKey="home" />}
            </div>
          )}

          {hasPermission("contact") && <ContactInboxPanel />}

          <NewsletterNotifyPanel />

          <ActivityAndApplicationsPanel />

          {currentUser?.role === "superadmin" && (
            <>
              <ImportDefaultsPanel onImported={loadData} />
              <ArchiveCleanupPanel onDeleted={loadData} />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
