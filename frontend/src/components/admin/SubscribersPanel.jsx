import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";

export default function SubscribersPanel() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const loadSubscribers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/api/newsletter/subscribers");
      setSubscribers(Array.isArray(res?.items) ? res.items : []);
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
            People subscribed to IEEE VSSUT Student Branch updates and
            announcements.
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
