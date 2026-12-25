import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";
import ImageField from "../ImageField.jsx";

const EMPTY_FORM = {
  name: "",
  category: "junior",
  role: "Junior Developer",
  track: "Full Stack",
  photo: "",
  photoPublicId: "",
  linkedin: "",
  github: "",
  order: 0,
  visible: true,
};

export default function DevelopersAdminPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const loadDevelopers = useCallback(async (autoSeedIfEmpty = false) => {
    setLoading(true);
    try {
      const data = await apiRequest("/api/developers");
      const list = Array.isArray(data?.items) ? data.items : [];
      if (autoSeedIfEmpty && list.length === 0) {
        const seeded = await apiRequest("/api/developers/seed", { method: "POST" });
        setItems(Array.isArray(seeded?.items) ? seeded.items : []);
      } else {
        setItems(list);
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDevelopers(true);
  }, [loadDevelopers]);

  const handleSeedDefaults = async () => {
    setSeeding(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await apiRequest("/api/developers/seed", { method: "POST" });
      setItems(Array.isArray(res?.items) ? res.items : []);
      setFeedback({
        type: "success",
        message:
          res?.inserted > 0
            ? `Imported ${res.inserted} missing developer(s).`
            : "All present default developers are already in the list.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to import default developers.",
      });
    } finally {
      setSeeding(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", message: "" });
    try {
      if (editingId) {
        await apiRequest(`/api/developers/${editingId}`, {
          method: "PUT",
          body: form,
        });
        setFeedback({ type: "success", message: "Developer updated." });
      } else {
        await apiRequest("/api/developers", {
          method: "POST",
          body: { ...form, order: form.order || items.length },
        });
        setFeedback({ type: "success", message: "Developer added." });
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadDevelopers(false);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to save developer.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisible = async (item) => {
    try {
      await apiRequest(`/api/developers/${item._id}`, {
        method: "PUT",
        body: { visible: item.visible === false },
      });
      await loadDevelopers(false);
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Update failed." });
    }
  };

  const handleMove = async (groupItems, index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= groupItems.length) return;
    const current = groupItems[index];
    const swapWith = groupItems[target];
    try {
      await Promise.all([
        apiRequest(`/api/developers/${current._id}`, {
          method: "PUT",
          body: { order: target },
        }),
        apiRequest(`/api/developers/${swapWith._id}`, {
          method: "PUT",
          body: { order: index },
        }),
      ]);
      await loadDevelopers(false);
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Reorder failed." });
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/api/developers/${id}`, { method: "DELETE" });
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      await loadDevelopers(false);
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Delete failed." });
    }
  };

  const leadItems = items.filter((d) => d.category === "lead");
  const juniorItems = items.filter((d) => d.category !== "lead");

  const renderGroupList = (groupLabel, groupItems) => (
    <div style={{ display: "grid", gap: "0.7rem" }}>
      <h3 className="panel-card__title" style={{ fontSize: "1rem", margin: 0 }}>
        {groupLabel} ({groupItems.length})
      </h3>
      {groupItems.length === 0 ? (
        <p className="section-subtitle">No entries in this group yet.</p>
      ) : (
        groupItems.map((item, idx) => (
          <div key={item._id} className="editor-item-row">
            <div className="editor-item-row__info">
              <strong>{item.name}</strong>
              <span>
                {item.role}
                {item.track ? ` · ${item.track}` : ""}
                {item.visible === false ? " · Hidden" : ""}
              </span>
            </div>
            <div className="editor-item-row__actions">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                disabled={idx === 0}
                onClick={() => handleMove(groupItems, idx, -1)}
              >
                ↑
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                disabled={idx === groupItems.length - 1}
                onClick={() => handleMove(groupItems, idx, 1)}
              >
                ↓
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => handleToggleVisible(item)}
              >
                {item.visible === false ? "Show" : "Hide"}
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => {
                  setEditingId(item._id);
                  setForm({
                    name: item.name || "",
                    category: item.category || "junior",
                    role: item.role || "",
                    track: item.track || "",
                    photo: item.photo || "",
                    photoPublicId: item.photoPublicId || "",
                    linkedin: item.linkedin || "",
                    github: item.github || "",
                    order: item.order || 0,
                    visible: item.visible !== false,
                  });
                }}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={() => handleDelete(item._id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="panel-card" style={{ display: "grid", gap: "1.25rem" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "12px",
        }}
      >
        <div>
          <span className="eyebrow">WEB DEVELOPMENT TEAM</span>
          <h2 className="panel-card__title">Manage Developers</h2>
          <p className="section-subtitle">
            Add, edit, reorder, or hide Lead and Junior Developers shown on the
            Developers page.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          disabled={seeding}
          onClick={handleSeedDefaults}
        >
          {seeding ? "Importing…" : "Restore Missing Defaults"}
        </button>
      </div>

      {feedback.message && (
        <div
          className={`alert alert--${feedback.type}`}
          role={feedback.type === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="editor-subcard"
        style={{ display: "grid", gap: "0.9rem" }}
      >
        <div className="editor-grid-2">
          <div className="form-field">
            <label htmlFor="dev-name">Name *</label>
            <input
              id="dev-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="dev-category">Category *</label>
            <select
              id="dev-category"
              value={form.category}
              onChange={(e) => {
                const nextCat = e.target.value;
                setForm({
                  ...form,
                  category: nextCat,
                  role:
                    nextCat === "lead" ? "Lead Developer" : "Junior Developer",
                });
              }}
            >
              <option value="lead">Lead Developer</option>
              <option value="junior">Junior Developer</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="dev-role">Role</label>
            <input
              id="dev-role"
              type="text"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="dev-track">Specialty / Track</label>
            <input
              id="dev-track"
              type="text"
              placeholder="e.g. Full Stack, Frontend, Backend, Cybersecurity"
              value={form.track}
              onChange={(e) => setForm({ ...form, track: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="dev-linkedin">LinkedIn URL</label>
            <input
              id="dev-linkedin"
              type="url"
              placeholder="https://linkedin.com/in/..."
              value={form.linkedin}
              onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="dev-github">GitHub URL</label>
            <input
              id="dev-github"
              type="url"
              placeholder="https://github.com/..."
              value={form.github}
              onChange={(e) => setForm({ ...form, github: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="dev-order">Order</label>
            <input
              id="dev-order"
              type="number"
              value={form.order}
              onChange={(e) =>
                setForm({ ...form, order: Number(e.target.value) || 0 })
              }
            />
          </div>
          <div className="editor-span-2">
            <ImageField
              id="dev-photo"
              label="Profile Photo (optional)"
              value={form.photo}
              publicId={form.photoPublicId}
              section="developers"
              onChange={({ url, publicId }) =>
                setForm({ ...form, photo: url, photoPublicId: publicId })
              }
            />
          </div>
          <label className="admin-perm-check">
            <input
              type="checkbox"
              checked={form.visible !== false}
              onChange={(e) => setForm({ ...form, visible: e.target.checked })}
            />
            <span>Visible on Developers page</span>
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving
              ? "Saving…"
              : editingId
              ? "Update Developer"
              : "Add Developer"}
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

      {loading ? (
        <p className="loading-text">Loading developers…</p>
      ) : (
        <div style={{ display: "grid", gap: "1.25rem" }}>
          {renderGroupList("Lead Developers", leadItems)}
          {renderGroupList("Junior Developers", juniorItems)}
        </div>
      )}
    </div>
  );
}
