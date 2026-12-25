import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";

export default function ActivityLogsPanel() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const logRes = await apiRequest("/api/admin/activity-logs?limit=40");
      if (Array.isArray(logRes?.items)) setLogs(logRes.items);
    } catch {
      // Ignore errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="panel-card" style={{ display: "grid", gap: "1rem" }}>
      <div className="editor-section-head">
        <div>
          <span className="eyebrow">OPERATIONS &amp; AUDIT</span>
          <h2 className="panel-card__title">
            Recent Activity Logs ({logs.length})
          </h2>
        </div>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={load}
          disabled={loading}
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {loading ? (
        <p className="loading-text">Loading activity logs…</p>
      ) : logs.length === 0 ? (
        <p className="section-subtitle">No activity logs yet.</p>
      ) : (
        <div style={{ display: "grid", gap: "0.45rem" }}>
          {logs.map((l) => (
            <div key={l._id} className="editor-subcard">
              <strong>{l.action}</strong> —{" "}
              <span>{l.actorEmail || "system"}</span>
              <span style={{ float: "right", fontSize: "0.8rem" }}>
                {l.createdAt ? new Date(l.createdAt).toLocaleString() : ""}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
