import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";
import ImageField from "../ImageField.jsx";

const EMPTY_FORM = {
  name: "",
  batch: "",
  role: "",
  currentPosition: "",
  company: "",
  linkedin: "",
  advice: "",
  photo: "",
  photoPublicId: "",
  order: 0,
  visible: true,
};

export default function AlumniAdminPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const loadAlumni = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest("/api/alumni");
      setItems(Array.isArray(data?.items) ? data.items : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlumni();
  }, [loadAlumni]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", message: "" });
    try {
      if (editingId) {
        await apiRequest(`/api/alumni/${editingId}`, {
          method: "PUT",
          body: form,
        });
        setFeedback({ type: "success", message: "Alumni profile updated." });
      } else {
        await apiRequest("/api/alumni", {
          method: "POST",
          body: { ...form, order: form.order || items.length },
        });
        setFeedback({ type: "success", message: "Alumni profile added." });
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadAlumni();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to save alumni profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name || "",
      batch: item.batch || "",
      role: item.role || "",
      currentPosition: item.currentPosition || "",
      company: item.company || "",
      linkedin: item.linkedin || "",
      advice: item.advice || "",
      photo: item.photo || "",
      photoPublicId: item.photoPublicId || "",
      order: item.order ?? 0,
      visible: item.visible !== false,
    });
    setFeedback({ type: "", message: "" });
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Remove ${item.name} from Alumni Corner?`)) return;
    try {
      await apiRequest(`/api/alumni/${item._id}`, { method: "DELETE" });
      if (editingId === item._id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      await loadAlumni();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to delete alumni profile.",
      });
    }
  };

  return (
    <div className="panel-card">
      <div className="editor-section-head">
        <div>
          <span className="eyebrow">ALUMNI CORNER</span>
          <h2 className="panel-card__title">Manage Alumni Profiles</h2>
          <p className="section-subtitle">
            Add and update alumni profiles displayed on the public{" "}
            <code>/alumni</code> page.
          </p>
        </div>
      </div>

      {feedback.message && (
        <div
          className={`alert ${
            feedback.type === "error" ? "alert--error" : "alert--success"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <form className="editor-form-grid" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="alumni-name">Full Name *</label>
          <input
            id="alumni-name"
            type="text"
            required
            placeholder="e.g. Ananya Mohanty"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div className="form-field">
          <label htmlFor="alumni-batch">Graduation Batch</label>
          <input
            id="alumni-batch"
            type="text"
            placeholder="e.g. 2024"
            value={form.batch}
            onChange={(e) => setForm({ ...form, batch: e.target.value })}
          />
        </div>

        <div className="form-field">
          <label htmlFor="alumni-role">IEEE VSSUT Role</label>
          <input
            id="alumni-role"
            type="text"
            placeholder="e.g. Chair · 2023-24"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          />
        </div>

        <div className="form-field">
          <label htmlFor="alumni-pos">Current Position</label>
          <input
            id="alumni-pos"
            type="text"
            placeholder="e.g. Software Engineer"
            value={form.currentPosition}
            onChange={(e) =>
              setForm({ ...form, currentPosition: e.target.value })
            }
          />
        </div>

        <div className="form-field">
          <label htmlFor="alumni-company">Company / University</label>
          <input
            id="alumni-company"
            type="text"
            placeholder="e.g. Google / IIT Bombay"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
          />
        </div>

        <div className="form-field">
          <label htmlFor="alumni-linkedin">LinkedIn URL</label>
          <input
            id="alumni-linkedin"
            type="url"
            placeholder="https://www.linkedin.com/in/..."
            value={form.linkedin}
            onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
          />
        </div>

        <div className="editor-span-2">
          <ImageField
            id="alumni-photo"
            label="Profile Photo"
            value={form.photo}
            publicId={form.photoPublicId}
            section="general"
            onChange={({ url, publicId }) =>
              setForm({ ...form, photo: url, photoPublicId: publicId })
            }
          />
        </div>

        <div className="form-field editor-span-2">
          <label htmlFor="alumni-advice">Message / Advice to Juniors</label>
          <textarea
            id="alumni-advice"
            rows={3}
            placeholder="Short quote or advice for current IEEE VSSUT members..."
            value={form.advice}
            onChange={(e) => setForm({ ...form, advice: e.target.value })}
          />
        </div>

        <div className="form-field">
          <label htmlFor="alumni-order">Display Order</label>
          <input
            id="alumni-order"
            type="number"
            value={form.order}
            onChange={(e) =>
              setForm({ ...form, order: Number(e.target.value) || 0 })
            }
          />
        </div>

        <div className="form-field" style={{ justifyContent: "flex-end" }}>
          <label className="admin-perm-check">
            <input
              type="checkbox"
              checked={form.visible}
              onChange={(e) => setForm({ ...form, visible: e.target.checked })}
            />
            <span>Visible on Alumni page</span>
          </label>
        </div>

        <div className="editor-span-2" style={{ display: "flex", gap: "10px" }}>
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving
              ? "Saving…"
              : editingId
              ? "Update Alumnus"
              : "Add Alumnus"}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <hr style={{ margin: "24px 0", opacity: 0.15 }} />

      {loading ? (
        <p className="section-subtitle">Loading alumni…</p>
      ) : items.length === 0 ? (
        <p className="editor-empty">No alumni profiles added yet.</p>
      ) : (
        <div className="editor-list">
          {items.map((item) => (
            <div key={item._id} className="editor-list-row">
              <div>
                <strong>{item.name}</strong>
                <div className="field-hint">
                  {[
                    item.batch ? `Batch ${item.batch}` : "",
                    item.role,
                    [item.currentPosition, item.company]
                      .filter(Boolean)
                      .join(" @ "),
                    item.visible === false ? "Hidden" : "",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => handleEdit(item)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn--danger btn--sm"
                  onClick={() => handleDelete(item)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
