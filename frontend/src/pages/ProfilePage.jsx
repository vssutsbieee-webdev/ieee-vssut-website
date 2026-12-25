import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageBanner from "../components/PageBanner.jsx";
import ImageField from "../components/ImageField.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { API_BASE, apiRequest, PERMISSION_SECTIONS } from "../services/api.js";

export default function ProfilePage() {
  const { user, updateProfile, logout, canEditAny, isAdmin } = useAuth();
  const [form, setForm] = useState({
    name: "",
    avatar: "",
    avatarPublicId: "",
    ieeeMemberId: "",
    bio: "",
  });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [saving, setSaving] = useState(false);
  const [secEmail, setSecEmail] = useState(user?.secondaryEmail || "");
  const [secToken, setSecToken] = useState("");
  const [secMsg, setSecMsg] = useState("");
  const [myCerts, setMyCerts] = useState([]);

  useEffect(() => {
    if (!user) {
      setMyCerts([]);
      return;
    }
    let active = true;
    apiRequest("/api/certificates/my")
      .then((res) => {
        if (active && Array.isArray(res?.items)) {
          setMyCerts(res.items);
        }
      })
      .catch(() => {
        if (active) setMyCerts([]);
      });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        avatar: user.avatar || "",
        avatarPublicId: user.avatarPublicId || "",
        ieeeMemberId: user.ieeeMemberId || "",
        bio: user.bio || "",
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: "", message: "" });
    try {
      await updateProfile(form);
      setStatus({ type: "success", message: "Profile saved successfully." });
    } catch (err) {
      setStatus({
        type: "error",
        message: err.message || "Failed to update profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  const grantedPermissions =
    user?.role === "superadmin"
      ? PERMISSION_SECTIONS
      : PERMISSION_SECTIONS.filter((s) => Boolean(user?.permissions?.[s.key]));

  return (
    <div className="events-page">
      <PageBanner
        eyebrow="USER PROFILE"
        title={user?.name || "My Profile"}
        description={user?.email || ""}
        cardLabel="ACCOUNT ROLE"
        cardTitle={(user?.role || "member").toUpperCase()}
        cardText={
          grantedPermissions.length > 0
            ? `Can edit ${grantedPermissions.length} website section(s).`
            : "Standard member access."
        }
      />

      <section className="section section--transparent">
        <div className="container profile-grid">
          <form className="panel-card auth-form" onSubmit={handleSubmit}>
            <span className="eyebrow">EDIT PROFILE</span>
            <h2 className="panel-card__title">Account Details</h2>

            {status.message && (
              <div
                className={`alert alert--${status.type}`}
                role={status.type === "error" ? "alert" : "status"}
              >
                {status.message}
              </div>
            )}

            <div className="form-field">
              <label htmlFor="prof-name">Full Name</label>
              <input
                id="prof-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prof-member-id">IEEE Member ID (optional)</label>
              <input
                id="prof-member-id"
                type="text"
                placeholder="e.g. 99123456"
                value={form.ieeeMemberId}
                onChange={(e) =>
                  setForm({ ...form, ieeeMemberId: e.target.value })
                }
              />
            </div>

            <ImageField
              id="prof-avatar"
              label="Profile Photo"
              value={form.avatar}
              publicId={form.avatarPublicId}
              section="avatars"
              onChange={({ url, publicId }) =>
                setForm({ ...form, avatar: url, avatarPublicId: publicId })
              }
            />

            <div className="form-field">
              <label htmlFor="prof-bio">Short Bio</label>
              <textarea
                id="prof-bio"
                rows={3}
                maxLength={400}
                placeholder="Branch, year, or IEEE interests"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn--primary"
                disabled={saving}
              >
                {saving ? "Saving…" : "Save Changes"}
              </button>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={logout}
              >
                Log out
              </button>
            </div>
          </form>

          <aside className="profile-aside">
            <div className="panel-card">
              <span className="card-kicker">SECONDARY EMAIL &amp; CREDENTIALS</span>
              <h3 className="info-card__title">Verification &amp; Certificates</h3>
              <p className="info-card__desc" style={{ marginBottom: "0.75rem" }}>
                Status:{" "}
                <strong>
                  {user?.secondaryEmail
                    ? `${user.secondaryEmail} (${
                        user.secondaryEmailVerified ? "Verified" : "Pending"
                      })`
                    : "Not set"}
                </strong>
              </p>
              <div style={{ display: "grid", gap: "0.5rem" }}>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  <input
                    type="email"
                    placeholder="Secondary email…"
                    value={secEmail}
                    onChange={(e) => setSecEmail(e.target.value)}
                    style={{ flex: "1 1 160px" }}
                  />
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={async () => {
                      setSecMsg("");
                      try {
                        const r = await apiRequest("/api/auth/secondary-email", {
                          method: "POST",
                          body: { secondaryEmail: secEmail },
                        });
                        setSecMsg(r.message || "Verification sent!");
                      } catch (err) {
                        setSecMsg(err.message || "Failed to send.");
                      }
                    }}
                  >
                    Send Code
                  </button>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  <input
                    type="text"
                    placeholder="Paste verification token…"
                    value={secToken}
                    onChange={(e) => setSecToken(e.target.value)}
                    style={{ flex: "1 1 160px" }}
                  />
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={async () => {
                      setSecMsg("");
                      try {
                        const r = await apiRequest(
                          `/api/auth/verify-secondary-email?token=${encodeURIComponent(
                            secToken.trim()
                          )}`
                        );
                        setSecMsg(r.message || "Verified!");
                      } catch (err) {
                        setSecMsg(err.message || "Verification failed.");
                      }
                    }}
                  >
                    Verify
                  </button>
                </div>
                {secMsg && (
                  <p style={{ margin: 0, fontSize: "0.84rem" }}>{secMsg}</p>
                )}
              </div>
              <div style={{ marginTop: "0.9rem", display: "grid", gap: "0.6rem" }}>
                <strong style={{ fontSize: "0.9rem" }}>
                  My Certificates ({myCerts.length})
                </strong>
                {myCerts.length > 0 && (
                  <div style={{ display: "grid", gap: "0.45rem" }}>
                    {myCerts.map((c) => (
                      <div key={c._id} className="editor-item-row">
                        <div className="editor-item-row__info">
                          <strong>{c.eventTitle}</strong>
                          <span>
                            {c.role} · <code>{c.certificateId}</code>
                          </span>
                        </div>
                        <div className="editor-item-row__actions">
                          <a
                            href={`${API_BASE}/api/certificates/download/${encodeURIComponent(
                              c.certificateId
                            )}`}
                            className="btn btn--primary btn--sm"
                            download
                          >
                            Download PDF
                          </a>
                          <Link
                            to={`/certificate/${encodeURIComponent(c.certificateId)}`}
                            className="btn btn--secondary btn--sm"
                          >
                            Verify
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div>
                  <Link to="/certificate" className="btn btn--secondary btn--sm">
                    Open Certificate Verification Portal
                  </Link>
                </div>
              </div>
            </div>

            <div className="panel-card">
              <span className="card-kicker">PERMISSIONS</span>
              <h3 className="info-card__title">Assigned Access</h3>
              {grantedPermissions.length > 0 ? (
                <div className="perm-pill-list">
                  {grantedPermissions.map((p) => (
                    <span key={p.key} className="perm-pill">
                      {p.label}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="info-card__desc">
                  You have standard member access. Contact a branch superadmin
                  to request editing permissions.
                </p>
              )}

              {(canEditAny || isAdmin) && (
                <div className="profile-quick-actions">
                  {canEditAny && (
                    <Link to="/editor" className="btn btn--primary">
                      Open Editor Panel
                    </Link>
                  )}
                  {isAdmin && (
                    <Link to="/admin" className="btn btn--secondary">
                      Open Admin Panel
                    </Link>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
