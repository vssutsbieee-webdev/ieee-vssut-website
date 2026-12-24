import { useState } from "react";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../services/api.js";

const TEAMS = [
  "Technical & Web Development",
  "Event Management",
  "Design & Media",
  "Content & Editorial",
  "Public Relations & Outreach",
  "Robotics & Hardware",
];

export default function JoinTeamPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    rollNumber: "",
    branch: "",
    year: "",
    preferredTeam: TEAMS[0],
    skills: "",
    portfolioUrl: "",
    motivation: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: "", message: "" });
    try {
      await apiRequest("/api/join-team", {
        method: "POST",
        body: form,
      });
      setFeedback({
        type: "success",
        message: "Application submitted! Our coordinators will review it soon.",
      });
      setForm((prev) => ({
        ...prev,
        skills: "",
        portfolioUrl: "",
        motivation: "",
      }));
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to submit application.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="events-page">
      <PageBanner
        eyebrow="RECRUITMENT"
        title="Join IEEE VSSUT Team"
        subtitle="Apply to contribute to technical projects, events, design, and student branch operations."
      />

      <section className="section section--transparent">
        <div className="container">
          <form className="panel-card auth-form" onSubmit={handleSubmit}>
            <h2 className="panel-card__title">Volunteer &amp; Team Application</h2>
            <div className="editor-grid-2">
              <div className="form-field">
                <label htmlFor="jt-name">Full Name *</label>
                <input
                  id="jt-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="jt-email">Email *</label>
                <input
                  id="jt-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="jt-roll">Roll Number</label>
                <input
                  id="jt-roll"
                  type="text"
                  value={form.rollNumber}
                  onChange={(e) =>
                    setForm({ ...form, rollNumber: e.target.value })
                  }
                />
              </div>
              <div className="form-field">
                <label htmlFor="jt-branch">Branch / Department</label>
                <input
                  id="jt-branch"
                  type="text"
                  placeholder="e.g. CSE, EE, ECE"
                  value={form.branch}
                  onChange={(e) => setForm({ ...form, branch: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="jt-year">Year of Study</label>
                <input
                  id="jt-year"
                  type="text"
                  placeholder="e.g. 2nd Year"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="jt-team">Preferred Team *</label>
                <select
                  id="jt-team"
                  value={form.preferredTeam}
                  onChange={(e) =>
                    setForm({ ...form, preferredTeam: e.target.value })
                  }
                >
                  {TEAMS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field editor-span-2">
                <label htmlFor="jt-skills">Key Skills</label>
                <input
                  id="jt-skills"
                  type="text"
                  placeholder="e.g. React, Embedded Systems, Figma, Public Speaking"
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                />
              </div>
              <div className="form-field editor-span-2">
                <label htmlFor="jt-portfolio">GitHub / LinkedIn / Portfolio URL</label>
                <input
                  id="jt-portfolio"
                  type="url"
                  placeholder="https://..."
                  value={form.portfolioUrl}
                  onChange={(e) =>
                    setForm({ ...form, portfolioUrl: e.target.value })
                  }
                />
              </div>
              <div className="form-field editor-span-2">
                <label htmlFor="jt-motivation">Why do you want to join?</label>
                <textarea
                  id="jt-motivation"
                  rows={4}
                  value={form.motivation}
                  onChange={(e) =>
                    setForm({ ...form, motivation: e.target.value })
                  }
                />
              </div>
            </div>

            {feedback.message && (
              <p
                className={`auth-feedback ${
                  feedback.type === "error"
                    ? "auth-feedback--error"
                    : "auth-feedback--success"
                }`}
              >
                {feedback.message}
              </p>
            )}

            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting ? "Submitting…" : "Submit Application"}
            </button>
          </form>
        </div>
      </section>

      <PageTicker label="Join the Branch" />
    </div>
  );
}
