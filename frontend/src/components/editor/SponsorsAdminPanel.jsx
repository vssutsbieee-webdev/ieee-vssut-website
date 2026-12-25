import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";
import ImageField from "../ImageField.jsx";

const EMPTY_FORM = {
  name: "",
  logo: "",
  logoPublicId: "",
  website: "",
  type: "sponsor",
  order: 0,
  visible: true,
};

export default function SponsorsAdminPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const loadSponsors = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest("/api/sponsors");
      setItems(Array.isArray(data?.items) ? data.items : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSponsors();
  }, [loadSponsors]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", message: "" });
    try {
      if (editingId) {
        await apiRequest(`/api/sponsors/${editingId}`, {
          method: "PUT",
          body: form,
        });
        setFeedback({ type: "success", message: "Sponsor updated." });
      } else {
        await apiRequest("/api/sponsors", {
          method: "POST",
          body: { ...form, order: form.order || items.length },
        });
        setFeedback({ type: "success", message: "Sponsor added." });
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadSponsors();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to save sponsor.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisible = async (item) => {
    try {
      await apiRequest(`/api/sponsors/${item._id}`, {
        method: "PUT",
        body: { visible: item.visible === false },
      });
      await loadSponsors();
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Update failed." });
    }
  };

  const handleMove = async (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const current = items[index];
    const swapWith = items[target];
    try {
      await Promise.all([
        apiRequest(`/api/sponsors/${current._id}`, {
          method: "PUT",
          body: { order: target },
        }),
        apiRequest(`/api/sponsors/${swapWith._id}`, {
          method: "PUT",
          body: { order: index },
        }),
      ]);
      await loadSponsors();
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Reorder failed." });
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/api/sponsors/${id}`, { method: "DELETE" });
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      await loadSponsors();
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Delete failed." });
    }
  };

  return (
    <div className="panel-card" style={{ display: "grid", gap: "1.25rem" }}>
      <div>
        <span className="eyebrow">SPONSORS &amp; COLLABORATORS</span>
        <h2 className="panel-card__title">Manage Sponsors &amp; Partners</h2>
        <p className="section-subtitle">
          Add, edit, reorder, or hide sponsors and collaborators displayed on
          the homepage.
        </p>
      </div>

      {feedback.message && (
        <div
          className={`alert alert--${feedback.type}`}
          role={feedback.type === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="editor-subcard" style={{ display: "grid", gap: "0.9rem" }}>
        <div className="editor-grid-2">
          <div className="form-field">
            <label htmlFor="sp-name">Name *</label>
            <input
              id="sp-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="sp-type">Type *</label>
            <select
              id="sp-type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="sponsor">Sponsor</option>
              <option value="collaborator">Collaborator</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="sp-website">Website URL</label>
            <input
              id="sp-website"
              type="url"
              placeholder="https://..."
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="sp-order">Order</label>
            <input
              id="sp-order"
              type="number"
              value={form.order}
              onChange={(e) =>
                setForm({ ...form, order: Number(e.target.value) || 0 })
              }
            />
          </div>
          <div className="editor-span-2">
            <ImageField
              id="sp-logo"
              label="Logo Image"
              value={form.logo}
              publicId={form.logoPublicId}
              section="sponsors"
              onChange={({ url, publicId }) =>
                setForm({ ...form, logo: url, logoPublicId: publicId })
              }
            />
          </div>
          <label className="admin-perm-check">
            <input
              type="checkbox"
              checked={form.visible !== false}
              onChange={(e) => setForm({ ...form, visible: e.target.checked })}
            />
            <span>Visible on homepage</span>
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving
              ? "Saving…"
              : editingId
              ? "Update Entry"
              : "Add Sponsor / Collaborator"}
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
        <p className="loading-text">Loading sponsors…</p>
      ) : items.length === 0 ? (
        <p className="section-subtitle">No sponsors or collaborators yet.</p>
      ) : (
        <div style={{ display: "grid", gap: "0.65rem" }}>
          {items.map((item, idx) => (
            <div key={item._id} className="editor-item-row">
              <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
                {item.logo && (
                  <img
                    src={item.logo}
                    alt={item.name}
                    style={{
                      width: "48px",
                      height: "36px",
                      objectFit: "contain",
                      borderRadius: "4px",
                      background: "#ffffff",
                      padding: "2px",
                    }}
                  />
                )}
                <div>
                  <strong>{item.name}</strong>{" "}
                  <span className="card-kicker" style={{ marginLeft: "6px" }}>
                    {item.type}
                  </span>
                  {item.visible === false && (
                    <span style={{ marginLeft: "8px", fontSize: "0.8rem", opacity: 0.7 }}>
                      (Hidden)
                    </span>
                  )}
                </div>
              </div>

              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  disabled={idx === items.length - 1}
                  onClick={() => handleMove(idx, 1)}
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
                      logo: item.logo || "",
                      logoPublicId: item.logoPublicId || "",
                      website: item.website || "",
                      type: item.type || "sponsor",
                      order: item.order ?? idx,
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
          ))}
        </div>
      )}
    </div>
  );
}
