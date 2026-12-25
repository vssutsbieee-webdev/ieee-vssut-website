import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";

export default function JoinRequestsPanel() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState("");

  const loadApps = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const appRes = await apiRequest("/api/join-team");
      setApps(Array.isArray(appRes?.items) ? appRes.items : []);
    } catch (err) {
      setError(err.message || "Failed to load join requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApps();
  }, [loadApps]);

  const filtered =
    statusFilter === "all"
      ? apps
      : apps.filter((a) => a.status === statusFilter);

  return (
    <div className="panel-card" style={{ display: "grid", gap: "1rem" }}>
      <div className="editor-section-head">
        <div>
          <span className="eyebrow">MEMBERSHIP &amp; TEAM</span>
          <h2 className="panel-card__title">Join Requests ({apps.length})</h2>
          <p className="section-subtitle">
            Review students who applied to join IEEE VSSUT Student Branch teams.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={loadApps}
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

      <div className="form-field" style={{ maxWidth: "240px" }}>
        <label htmlFor="join-status-filter">Filter by status</label>
        <select
          id="join-status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All ({apps.length})</option>
          <option value="pending">pending</option>
          <option value="shortlisted">shortlisted</option>
          <option value="accepted">accepted</option>
          <option value="rejected">rejected</option>
        </select>
      </div>

      {loading ? (
        <p className="loading-text">Loading join requests…</p>
      ) : filtered.length === 0 ? (
        <p className="section-subtitle">No join requests match this filter.</p>
      ) : (
        <div style={{ display: "grid", gap: "0.65rem" }}>
          {filtered.map((a) => (
            <div key={a._id} className="editor-item-row">
              <div className="editor-item-row__info">
                <strong>
                  {a.name} · {a.preferredTeam}
                </strong>
                <span>
                  {a.email}
                  {a.branch ? ` · ${a.branch}` : ""}
                  {a.year ? ` · ${a.year}` : ""}
                  {a.createdAt
                    ? ` · ${new Date(a.createdAt).toLocaleDateString()}`
                    : ""}
                </span>
              </div>
              <select
                aria-label={`Status for ${a.name}`}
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
  );
}
