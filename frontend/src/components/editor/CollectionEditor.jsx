import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";
import ImageField from "../ImageField.jsx";
import CustomFieldsBuilder from "./CustomFieldsBuilder.jsx";
import EventRegistrationsModal from "./EventRegistrationsModal.jsx";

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
        placeholder:
          "student-branch, cass, cs, sensors-council, comsoc, ies, wie, faculty-advisors, branch-counsellor",
        required: true,
      },
      { key: "subGroup", label: "Sub-group", placeholder: "Core Office Bearers / Team Leads" },
      { key: "chapterLabel", label: "Chapter Label" },
      { key: "session", label: "Session Year", placeholder: "2026-2027" },
      { key: "photo", label: "Photo / DP", type: "image", publicIdKey: "photoPublicId" },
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
      session: "2026-2027",
      photo: "",
      photoPublicId: "",
      linkedin: "",
      email: "",
      order: 0,
    },
    summary: (item) => `${item.role} · ${item.groupKey} (${item.session || "2026-2027"})`,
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
      {
        key: "mode",
        label: "Event Mode",
        type: "select",
        options: ["Offline", "Online"],
      },
      {
        key: "registrationEnabled",
        label: "Enable Built-in Registration",
        type: "checkbox",
      },
      { key: "dateRange", label: "Date Range", placeholder: "12 Oct 2026" },
      { key: "displayDate", label: "Display Date", placeholder: "12 Oct 2026" },
      { key: "time", label: "Schedule / Time" },
      { key: "venue", label: "Venue" },
      { key: "managedBy", label: "Organised By (comma-separated)", type: "csv" },
      { key: "poster", label: "Poster Image", type: "image", publicIdKey: "posterPublicId" },
      { key: "registrationUrl", label: "External Registration URL (optional fallback)" },
      { key: "coordinator", label: "Coordinator Info" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "customFields", label: "Custom Registration Fields", type: "customFields" },
      { key: "order", label: "Display Order", type: "number" },
    ],
    defaults: {
      slug: "",
      title: "",
      status: "upcoming",
      mode: "Offline",
      registrationEnabled: true,
      customFields: [],
      dateRange: "",
      displayDate: "",
      time: "",
      venue: "VSSUT Campus, Burla",
      managedBy: ["IEEE VSSUT Student Branch"],
      poster: "",
      posterPublicId: "",
      registrationUrl: "",
      coordinator: "",
      description: "",
      order: 0,
    },
    summary: (item) =>
      `${item.status.toUpperCase()} · ${item.mode || "Offline"} · ${item.dateRange || "TBA"}`,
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
      { key: "logo", label: "Logo Image", type: "image", publicIdKey: "logoPublicId" },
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
      logoPublicId: "",
      link: "",
      description: "",
      order: 0,
    },
    summary: (item) => `${item.code} · ${item.type}`,
  },
  gallery: {
    endpoint: "/api/gallery",
    title: "Gallery Items",
    fields: [
      { key: "title", label: "Title", required: true },
      {
        key: "imageUrl",
        label: "Gallery Photo",
        type: "image",
        publicIdKey: "imagePublicId",
        required: true,
      },
      { key: "category", label: "Category", placeholder: "Events / Campus / Achievements" },
      { key: "eventTag", label: "Event Tag" },
      { key: "date", label: "Date / Year", placeholder: "2026" },
      { key: "caption", label: "Caption", type: "textarea" },
      { key: "order", label: "Display Order", type: "number" },
    ],
    defaults: {
      title: "",
      imageUrl: "",
      imagePublicId: "",
      category: "Events",
      eventTag: "",
      date: "2026",
      caption: "",
      order: 0,
    },
    summary: (item) => `${item.category}${item.date ? ` · ${item.date}` : ""}`,
  },
  achievements: {
    endpoint: "/api/achievements",
    title: "Achievements",
    fields: [
      { key: "title", label: "Title", required: true },
      { key: "awardType", label: "Award / Milestone Type" },
      { key: "year", label: "Year", placeholder: "2026" },
      { key: "recipient", label: "Recipient" },
      { key: "imageUrl", label: "Award Image", type: "image", publicIdKey: "imagePublicId" },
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
      imagePublicId: "",
      link: "",
      description: "",
      order: 0,
    },
    summary: (item) => `${item.awardType || "Award"} · ${item.year || ""}`,
  },
};

const PAGE_SIZE = 20;

export default function CollectionEditor({ sectionKey }) {
  const schema = SCHEMAS[sectionKey];
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [registrationsEvent, setRegistrationsEvent] = useState(null);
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
    setSearchQuery("");
    setCurrentPage(1);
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
      } else if (f.type === "customFields") {
        next[f.key] = Array.isArray(item[f.key]) ? item[f.key] : [];
      } else {
        next[f.key] = item[f.key] ?? schema.defaults[f.key];
      }
      if (f.publicIdKey) {
        next[f.publicIdKey] = item[f.publicIdKey] || "";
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
        setFeedback({ type: "success", message: "Record updated (old Cloudinary image cleaned up if replaced)." });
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
    if (
      !window.confirm(
        "Delete this record permanently from BOTH MongoDB and Cloudinary?"
      )
    ) {
      return;
    }
    setFeedback({ type: "", message: "" });
    try {
      const res = await apiRequest(`${schema.endpoint}/${id}`, {
        method: "DELETE",
      });
      setFeedback({
        type: "success",
        message: `Deleted from MongoDB${
          res.deletedAssets > 0
            ? ` and removed ${res.deletedAssets} image(s) from Cloudinary.`
            : "."
        }`,
      });
      if (editingId === id) resetForm();
      await loadItems();
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Delete failed." });
    }
  };

  const filteredItems = items.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      item.title,
      item.name,
      item.role,
      item.groupKey,
      item.chapterLabel,
      item.category,
      item.status,
      item.session,
      item.year,
      item.code,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const paginatedItems = filteredItems.slice(startIdx, startIdx + PAGE_SIZE);

  return (
    <div className="editor-stack">
      <form className="panel-card auth-form editor-form-panel" onSubmit={handleSubmit}>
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
            if (field.type === "image") {
              return (
                <div key={field.key} className="editor-span-2">
                  <ImageField
                    id={`ed-${sectionKey}-${field.key}`}
                    label={field.label}
                    value={form[field.key] || ""}
                    publicId={form[field.publicIdKey] || ""}
                    section={sectionKey}
                    required={field.required}
                    onChange={({ url, publicId }) =>
                      setForm({
                        ...form,
                        [field.key]: url,
                        [field.publicIdKey]: publicId,
                      })
                    }
                  />
                </div>
              );
            }

            if (field.type === "customFields") {
              return (
                <div key={field.key} className="editor-span-2">
                  <CustomFieldsBuilder
                    value={form[field.key] || []}
                    onChange={(nextFields) =>
                      setForm({ ...form, [field.key]: nextFields })
                    }
                  />
                </div>
              );
            }

            if (field.type === "checkbox") {
              return (
                <div key={field.key} className="form-field">
                  <label className="admin-perm-check">
                    <input
                      id={`ed-${sectionKey}-${field.key}`}
                      type="checkbox"
                      checked={Boolean(form[field.key])}
                      onChange={(e) =>
                        setForm({ ...form, [field.key]: e.target.checked })
                      }
                    />
                    <span>{field.label}</span>
                  </label>
                </div>
              );
            }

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

        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? "Saving…" : editingId ? "Update Record" : "Add Record"}
        </button>
      </form>

      <div className="panel-card editor-list-panel">
        <div className="editor-list-panel__head">
          <div>
            <h3>
              Existing {schema.title} ({items.length})
            </h3>
            {filteredItems.length > 0 && (
              <p className="editor-list-count">
                Showing {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, filteredItems.length)} of{" "}
                {filteredItems.length}
                {searchQuery.trim() ? ` (filtered from ${items.length})` : ""}
              </p>
            )}
          </div>
          {items.length > 5 && (
            <input
              type="search"
              className="editor-list-search"
              placeholder="Filter by name, role, group…"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              aria-label={`Filter ${schema.title}`}
            />
          )}
        </div>

        {loading ? (
          <p className="loading-text">Loading records…</p>
        ) : items.length === 0 ? (
          <p className="section-subtitle">
            No records yet. Add one using the form above.
          </p>
        ) : filteredItems.length === 0 ? (
          <p className="section-subtitle">
            No matches for &ldquo;{searchQuery}&rdquo;.
          </p>
        ) : (
          <>
            <div className="editor-items-grid">
              {paginatedItems.map((item) => (
                <div
                  key={item._id}
                  className={`editor-item-row ${
                    editingId === item._id ? "editor-item-row--active" : ""
                  }`}
                >
                  <div className="editor-item-row__info">
                    <strong>{item.title || item.name}</strong>
                    <span>{schema.summary(item)}</span>
                  </div>
                  <div className="editor-item-row__actions">
                    {sectionKey === "events" && (
                      <button
                        type="button"
                        className="ec-filter-tab ec-filter-tab--active"
                        onClick={() => setRegistrationsEvent(item)}
                      >
                        Registrations
                      </button>
                    )}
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

            {totalPages > 1 && (
              <nav
                className="editor-pagination"
                aria-label={`${schema.title} pagination`}
              >
                <button
                  type="button"
                  className="ec-filter-tab"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>

                <div className="editor-pagination__pages">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        aria-current={pageNum === safePage ? "page" : undefined}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`ec-filter-tab ${
                          pageNum === safePage ? "ec-filter-tab--active" : ""
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  className="ec-filter-tab"
                  disabled={safePage === totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </div>

      {registrationsEvent && (
        <EventRegistrationsModal
          event={registrationsEvent}
          onClose={() => setRegistrationsEvent(null)}
        />
      )}
    </div>
  );
}
