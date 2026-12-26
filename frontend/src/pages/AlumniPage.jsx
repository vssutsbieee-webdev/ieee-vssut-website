import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ImageField from "../components/ImageField.jsx";
import { LinkedinIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../services/api.js";

function getInitials(name = "") {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

export default function AlumniPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeBatch, setActiveBatch] = useState("all");
  const [failedImgs, setFailedImgs] = useState({});

  // Self-submission / edit state
  const [showForm, setShowForm] = useState(false);
  const [myStatus, setMyStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState({ type: "", text: "" });
  const [myForm, setMyForm] = useState({
    name: "",
    batch: "",
    role: "",
    currentPosition: "",
    company: "",
    linkedin: "",
    advice: "",
    photo: "",
    photoPublicId: "",
  });

  const loadApproved = () => {
    apiRequest("/api/alumni")
      .then((res) => {
        if (Array.isArray(res?.items)) {
          setItems(res.items.filter((a) => a && a.visible !== false));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadApproved();
  }, []);

  useEffect(() => {
    if (!user) return;
    apiRequest("/api/alumni/me")
      .then((res) => {
        const doc = res?.item;
        if (doc) {
          setMyStatus(doc.status || "pending");
          setMyForm({
            name: doc.name || user.name || "",
            batch: doc.batch || "",
            role: doc.role || "",
            currentPosition: doc.currentPosition || "",
            company: doc.company || "",
            linkedin: doc.linkedin || "",
            advice: doc.advice || "",
            photo: doc.photo || "",
            photoPublicId: doc.photoPublicId || "",
          });
        } else {
          setMyStatus("");
          setMyForm((prev) => ({
            ...prev,
            name: prev.name || user.name || "",
          }));
        }
      })
      .catch(() => {});
  }, [user]);

  const handleSelfSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormMsg({ type: "", text: "" });
    try {
      const res = await apiRequest("/api/alumni/me", {
        method: "PUT",
        body: myForm,
      });
      if (res?.item?.status) setMyStatus(res.item.status);
      setFormMsg({
        type: "success",
        text:
          res?.message ||
          "Saved! Your profile will appear once verified by an admin.",
      });
      loadApproved();
    } catch (err) {
      setFormMsg({
        type: "error",
        text: err.message || "Could not save your alumni profile.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const batches = useMemo(() => {
    const set = new Set();
    items.forEach((a) => {
      const b = String(a.batch || "").trim();
      if (b) set.add(b);
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [items]);

  const filtered = useMemo(() => {
    if (activeBatch === "all") return items;
    return items.filter((a) => String(a.batch || "").trim() === activeBatch);
  }, [items, activeBatch]);

  return (
    <div className="events-page">
      <PageBanner
        eyebrow="ALUMNI CORNER"
        title="Where our alumni are now"
        description="Meet former IEEE VSSUT Student Branch officers and members leading in industry, research, and academia worldwide."
        cardLabel="NETWORK"
        cardTitle="VSSUT → Global"
        cardText={`${items.length || 0} verified alumni ${
          items.length === 1 ? "profile" : "profiles"
        } across batches.`}
      />

      <section className="section section--transparent">
        <div className="container" style={{ display: "grid", gap: "24px" }}>
          <div className="events-toolbar">
            <div className="filter-pills" role="group" aria-label="Filter by batch">
              {batches.length > 0 && (
                <>
                  <button
                    type="button"
                    className={`filter-pill ${activeBatch === "all" ? "is-active" : ""}`}
                    onClick={() => setActiveBatch("all")}
                  >
                    All Batches ({items.length})
                  </button>
                  {batches.map((b) => (
                    <button
                      key={b}
                      type="button"
                      className={`filter-pill ${activeBatch === b ? "is-active" : ""}`}
                      onClick={() => setActiveBatch(b)}
                    >
                      Batch {b}
                    </button>
                  ))}
                </>
              )}
            </div>

            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => setShowForm((s) => !s)}
            >
              {showForm
                ? "Hide Alumni Form"
                : myStatus
                ? "Edit My Alumni Profile"
                : "Submit Your Alumni Profile"}
            </button>
          </div>

          {showForm && (
            <div className="panel-card">
              <div className="editor-section-head">
                <div>
                  <span className="eyebrow">ALUMNI SELF-SERVICE</span>
                  <h2 className="panel-card__title">
                    {myStatus ? "Update Your Alumni Profile" : "Add Your Alumni Profile"}
                  </h2>
                  <p className="section-subtitle">
                    Submissions are published after admin verification. Log in with
                    the same email ID anytime in the future to update your details.
                  </p>
                </div>
                {myStatus && (
                  <span
                    className={`event-status-pill ${
                      myStatus === "approved"
                        ? "event-status-pill--live"
                        : myStatus === "rejected"
                        ? "event-status-pill--past"
                        : "event-status-pill--upcoming"
                    }`}
                  >
                    {myStatus === "approved"
                      ? "Verified & Live"
                      : myStatus === "rejected"
                      ? "Needs Update"
                      : "Pending Admin Verification"}
                  </span>
                )}
              </div>

              {!user ? (
                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
                  <p className="section-subtitle" style={{ margin: 0 }}>
                    Sign in with your email ID so you can submit and edit your
                    alumni profile anytime.
                  </p>
                  <Link to="/login" className="btn btn--primary btn--sm">
                    Sign In with Email
                  </Link>
                  <Link to="/register" className="btn btn--secondary btn--sm">
                    Create Account
                  </Link>
                </div>
              ) : (
                <form className="editor-form-grid" onSubmit={handleSelfSubmit}>
                  {formMsg.text && (
                    <div
                      className={`editor-span-2 alert ${
                        formMsg.type === "error" ? "alert--error" : "alert--success"
                      }`}
                    >
                      {formMsg.text}
                    </div>
                  )}

                  <div className="form-field">
                    <label htmlFor="self-alumni-email">Linked Email ID</label>
                    <input
                      id="self-alumni-email"
                      type="email"
                      value={user.email || ""}
                      disabled
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="self-alumni-name">Full Name *</label>
                    <input
                      id="self-alumni-name"
                      type="text"
                      required
                      value={myForm.name}
                      onChange={(e) =>
                        setMyForm({ ...myForm, name: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="self-alumni-batch">Graduation Batch *</label>
                    <input
                      id="self-alumni-batch"
                      type="text"
                      required
                      placeholder="e.g. 2024"
                      value={myForm.batch}
                      onChange={(e) =>
                        setMyForm({ ...myForm, batch: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="self-alumni-role">IEEE VSSUT Role</label>
                    <input
                      id="self-alumni-role"
                      type="text"
                      placeholder="e.g. Chair · 2023-24"
                      value={myForm.role}
                      onChange={(e) =>
                        setMyForm({ ...myForm, role: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="self-alumni-pos">Current Position</label>
                    <input
                      id="self-alumni-pos"
                      type="text"
                      placeholder="e.g. Software Engineer"
                      value={myForm.currentPosition}
                      onChange={(e) =>
                        setMyForm({ ...myForm, currentPosition: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="self-alumni-company">Company / University</label>
                    <input
                      id="self-alumni-company"
                      type="text"
                      placeholder="e.g. Google / IIT Bombay"
                      value={myForm.company}
                      onChange={(e) =>
                        setMyForm({ ...myForm, company: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field editor-span-2">
                    <label htmlFor="self-alumni-linkedin">LinkedIn URL</label>
                    <input
                      id="self-alumni-linkedin"
                      type="url"
                      placeholder="https://www.linkedin.com/in/..."
                      value={myForm.linkedin}
                      onChange={(e) =>
                        setMyForm({ ...myForm, linkedin: e.target.value })
                      }
                    />
                  </div>

                  <div className="editor-span-2">
                    <ImageField
                      id="self-alumni-photo"
                      label="Profile Photo"
                      value={myForm.photo}
                      publicId={myForm.photoPublicId}
                      section="avatars"
                      onChange={({ url, publicId }) =>
                        setMyForm({ ...myForm, photo: url, photoPublicId: publicId })
                      }
                    />
                  </div>

                  <div className="form-field editor-span-2">
                    <label htmlFor="self-alumni-advice">Message / Advice to Juniors</label>
                    <textarea
                      id="self-alumni-advice"
                      rows={3}
                      placeholder="Share a short quote or advice for current IEEE VSSUT members..."
                      value={myForm.advice}
                      onChange={(e) =>
                        setMyForm({ ...myForm, advice: e.target.value })
                      }
                    />
                  </div>

                  <div className="editor-span-2">
                    <button
                      type="submit"
                      className="btn btn--primary"
                      disabled={submitting}
                    >
                      {submitting
                        ? "Saving…"
                        : myStatus
                        ? "Update My Profile"
                        : "Submit for Verification"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {loading ? (
            <div className="panel-card">
              <p className="section-subtitle">Loading alumni profiles…</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="panel-card">
              <h2 className="panel-card__title">Alumni profiles coming soon</h2>
              <p className="section-subtitle">
                Are you an IEEE VSSUT alumnus? Click &ldquo;Submit Your Alumni
                Profile&rdquo; above to add your details.
              </p>
            </div>
          ) : (
            <div className="alumni-page-grid">
              {filtered.map((alumnus) => {
                const showPhoto = Boolean(alumnus.photo) && !failedImgs[alumnus.photo];
                return (
                  <article key={alumnus._id || alumnus.name} className="alumni-card">
                    <div className="alumni-card__head">
                      <div className="alumni-card__avatar">
                        {showPhoto ? (
                          <img
                            src={alumnus.photo}
                            alt={alumnus.name}
                            loading="lazy"
                            onError={() =>
                              setFailedImgs((prev) => ({
                                ...prev,
                                [alumnus.photo]: true,
                              }))
                            }
                          />
                        ) : (
                          <span>{getInitials(alumnus.name)}</span>
                        )}
                      </div>
                      <div className="alumni-card__meta">
                        <div className="alumni-card__top-row">
                          <h3 className="alumni-card__name">{alumnus.name}</h3>
                          {alumnus.batch && (
                            <span className="alumni-card__batch">
                              Batch {alumnus.batch}
                            </span>
                          )}
                        </div>
                        {alumnus.role && (
                          <p className="alumni-card__role">{alumnus.role}</p>
                        )}
                        {(alumnus.currentPosition || alumnus.company) && (
                          <p className="alumni-card__position">
                            {[alumnus.currentPosition, alumnus.company]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                      </div>
                    </div>

                    {alumnus.advice && (
                      <blockquote className="alumni-card__quote">
                        “{alumnus.advice}”
                      </blockquote>
                    )}

                    {alumnus.linkedin && (
                      <div className="alumni-card__footer">
                        <a
                          href={alumnus.linkedin}
                          target="_blank"
                          rel="noreferrer"
                          className="text-link"
                        >
                          <LinkedinIcon size={14} />
                          Connect on LinkedIn
                        </a>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <PageTicker label="Alumni Network" />
    </div>
  );
}
