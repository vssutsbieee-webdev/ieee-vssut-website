import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";

const SCHEMAS = {
  ec_members: {
    endpoint: "/api/ec-members",
    title: "EC Members",
    fields: [
      { key: "name", label: "Name", required: true },
      { key: "role", label: "Role / Post", required: true },
      {
        key: "section",
        label: "Section",
        type: "select",
        options: ["authorising_body", "student_branch", "chapter"],
      },
      {
        key: "groupKey",
        label: "Group Key",
        placeholder: "student-branch, cass, cs, sensors-council, comsoc, ies, wie, faculty-advisors, branch-counsellor",
        required: true,
      },
      { key: "subGroup", label: "Sub-group", placeholder: "Core Office Bearers / Team Leads" },
      { key: "chapterLabel", label: "Chapter Label" },
      { key: "photo", label: "Photo / DP URL" },
      { key: "linkedin", label: "LinkedIn URL" },
      { key: "email", label: "Email" },
      { key: "order", label: "Display Order", type: "number" },
    ],
    defaults: {
      name: "",
      role: "",
      section: "student_branch",
      groupKey: "student-branch",
      subGroup: "Core Office Bearers",
      chapterLabel: "Student Branch",
      photo: "",
      linkedin: "",
      email: "",
      order: 0,
    },
    previewImg: "photo",
    summary: (item) => `${item.role} · ${item.groupKey}`,
  },
  events: {
    endpoint: "/api/events",
    title: "Events",
    fields: [
      { key: "slug", label: "URL Slug", required: true, placeholder: "ieee-day-2026" },
      { key: "title", label: "Event Title", required: true },
      {
        key: "status",
        label: "Status",
        type: "select",
        options: ["upcoming", "live", "past"],
      },
      { key: "dateRange", label: "Date Range", placeholder: "12 Oct 2026" },
      { key: "displayDate", label: "Display Date", placeholder: "12 Oct 2026" },
      { key: "time", label: "Schedule / Time" },
      { key: "venue", label: "Venue" },
      { key: "managedBy", label: "Organised By (comma-separated)", type: "csv" },
      { key: "poster", label: "Poster Image URL" },
      { key: "registrationUrl", label: "Registration URL" },
      { key: "coordinator", label: "Coordinator Info" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "order", label: "Display Order", type: "number" },
    ],
    defaults: {
      slug: "",
      title: "",
      status: "upcoming",
      dateRange: "",
      displayDate: "",
      time: "",
      venue: "VSSUT Campus, Burla",
      managedBy: ["IEEE VSSUT Student Branch"],
      poster: "",
      registrationUrl: "",
      coordinator: "",
      description: "",
      order: 0,
    },
    previewImg: "poster",
    summary: (item) => `${item.status.toUpperCase()} · ${item.dateRange || "TBA"}`,
  },
  societies: {
    endpoint: "/api/societies",
    title: "Societies & Affinity Groups",
    fields: [
      { key: "slug", label: "Slug", required: true },
      { key: "code", label: "Code", required: true, placeholder: "CASS" },
      { key: "name", label: "Full Name", required: true },
      {
        key: "type",
        label: "Type",
        type: "select",
        options: ["Society", "Council", "Affinity Group", "Community"],
      },
      { key: "facultyAdvisor", label: "Faculty Advisor" },
      { key: "leads", label: "Leads (comma-separated)", type: "csv" },
      { key: "logo", label: "Logo URL" },
      { key: "link", label: "External Link" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "order", label: "Display Order", type: "number" },
    ],
    defaults: {
      slug: "",
      code: "",
      name: "",
      type: "Society",
      facultyAdvisor: "",
      leads: [],
      logo: "",
      link: "",
      description: "",
      order: 0,
    },
    previewImg: "logo",
    summary: (item) => `${item.code} · ${item.type}`,
  },
  gallery: {
    endpoint: "/api/gallery",
    title: "Gallery Items",
    fields: [
      { key: "title", label: "Title", required: true },
      { key: "imageUrl", label: "Image URL", required: true },
      { key: "category", label: "Category", placeholder: "Events / Campus / Achievements" },
      { key: "eventTag", label: "Event Tag" },
      { key: "date", label: "Date / Year" },
      { key: "caption", label: "Caption", type: "textarea" },
      { key: "order", label: "Display Order", type: "number" },
    ],
    defaults: {
      title: "",
      imageUrl: "",
      category: "Events",
      eventTag: "",
      date: "2026",
      caption: "",
      order: 0,
    },
    previewImg: "imageUrl",
    summary: (item) => `${item.category}${item.date ? ` · ${item.date}` : ""}`,
  },
  achievements: {
    endpoint: "/api/achievements",
    title: "Achievements",
    fields: [
      { key: "title", label: "Title", required: true },
      { key: "awardType", label: "Award / Milestone Type" },
      { key: "year", label: "Year" },
      { key: "recipient", label: "Recipient" },
      { key: "imageUrl", label: "Image URL" },
      { key: "link", label: "Reference Link" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "order", label: "Display Order", type: "number" },
    ],
    defaults: {
      title: "",
      awardType: "Recognition",
      year: "2026",
      recipient: "",
      imageUrl: "",
      link: "",
      description: "",
      order: 0,
    },
    previewImg: "imageUrl",
    summary: (item) => `${item.awardType || "Award"} · ${item.year || ""}`,
  },
};

export default function CollectionEditor({ sectionKey }) {
  const schema = SCHEMAS[sectionKey];
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(schema.defaults);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest(schema.endpoint);
      setItems(res.items || []);
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  }, [schema.endpoint]);

  useEffect(() => {
    setEditingId(null);
    setForm(schema.defaults);
    setFeedback({ type: "", message: "" });
    loadItems();
  }, [loadItems, schema.defaults]);

  const startEdit = (item) => {
    setEditingId(item._id);
    const next = { ...schema.defaults };
    schema.fields.forEach((f) => {
      if (f.type === "csv") {
        next[f.key] = Array.isArray(item[f.key]) ? item[f.key].join(", ") : "";
      } else {
        next[f.key] = item[f.key] ?? schema.defaults[f.key];
      }
    });
    setForm(next);
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(schema.defaults);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", message: "" });

    const payload = { ...form };
    schema.fields.forEach((f) => {
      if (f.type === "csv") {
        payload[f.key] = String(payload[f.key] || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      } else if (f.type === "number") {
        payload[f.key] = Number(payload[f.key] || 0);
      }
    });

    try {
      if (editingId) {
        await apiRequest(`${schema.endpoint}/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "Record updated." });
      } else {
        await apiRequest(schema.endpoint, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "Record created." });
      }
      resetForm();
      await loadItems();
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Save failed." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this record permanently?")) return;
    setFeedback({ type: "", message: "" });
    try {
      await apiRequest(`${schema.endpoint}/${id}`, { method: "DELETE" });
      setFeedback({ type: "success", message: "Record deleted." });
      if (editingId === id) resetForm();
      await loadItems();
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Delete failed." });
    }
  };

  const previewUrl = schema.previewImg ? form[schema.previewImg] : "";

  return (
    <div className="editor-split">
      <form className="panel-card auth-form" onSubmit={handleSubmit}>
        <div className="editor-section-head">
          <h3>{editingId ? `Edit ${schema.title}` : `Add New ${schema.title}`}</h3>
          {editingId && (
            <button type="button" className="btn-danger-link" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>

        {feedback.message && (
          <div
            className={`alert alert--${feedback.type}`}
            role={feedback.type === "error" ? "alert" : "status"}
          >
            {feedback.message}
          </div>
        )}

        <div className="editor-grid-2">
          {schema.fields.map((field) => {
            const value =
              field.type === "csv" && Array.isArray(form[field.key])
                ? form[field.key].join(", ")
                : form[field.key] ?? "";

            return (
              <div
                key={field.key}
                className={`form-field ${
                  field.type === "textarea" ? "editor-span-2" : ""
                }`}
              >
                <label htmlFor={`ed-${sectionKey}-${field.key}`}>
                  {field.label}
                </label>
                {field.type === "select" ? (
                  <select
                    id={`ed-${sectionKey}-${field.key}`}
                    value={value}
                    onChange={(e) =>
                      setForm({ ...form, [field.key]: e.target.value })
                    }
                  >
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : field.type === "textarea" ? (
                  <textarea
                    id={`ed-${sectionKey}-${field.key}`}
                    rows={3}
                    value={value}
                    placeholder={field.placeholder || ""}
                    onChange={(e) =>
                      setForm({ ...form, [field.key]: e.target.value })
                    }
                  />
                ) : (
                  <input
                    id={`ed-${sectionKey}-${field.key}`}
                    type={field.type === "number" ? "number" : "text"}
                    required={field.required}
                    value={value}
                    placeholder={field.placeholder || ""}
                    onChange={(e) =>
                      setForm({ ...form, [field.key]: e.target.value })
                    }
                  />
                )}
              </div>
            );
          })}
        </div>

        {previewUrl && (
          <img
            src={previewUrl}
            alt="Preview"
            className="editor-img-preview"
          />
        )}

        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? "Saving…" : editingId ? "Update Record" : "Add Record"}
        </button>
      </form>

      <div className="panel-card">
        <h3>Existing {schema.title} ({items.length})</h3>
        {loading ? (
          <p className="loading-text">Loading records…</p>
        ) : items.length === 0 ? (
          <p className="section-subtitle">No records yet. Add one using the form.</p>
        ) : (
          <div className="editor-items-list">
            {items.map((item) => (
              <div key={item._id} className="editor-item-row">
                <div className="editor-item-row__info">
                  <strong>{item.title || item.name}</strong>
                  <span>{schema.summary(item)}</span>
                </div>
                <div className="editor-item-row__actions">
                  <button
                    type="button"
                    className="ec-filter-tab"
                    onClick={() => startEdit(item)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-danger-link"
                    onClick={() => handleDelete(item._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
