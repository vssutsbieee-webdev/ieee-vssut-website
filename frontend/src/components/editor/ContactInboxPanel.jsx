import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";

const STATUS_TABS = [
  { id: "", label: "All" },
  { id: "new", label: "New" },
  { id: "read", label: "Read" },
  { id: "resolved", label: "Resolved" },
];

export default function ContactInboxPanel() {
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
      const res = await apiRequest(`/api/contact/messages${qs}`);
      setItems(res.items || []);
      setUnreadCount(res.unreadCount || 0);
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Failed to load inbox." });
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleStatusChange = async (id, nextStatus) => {
    setFeedback({ type: "", text: "" });
    try {
      await apiRequest(`/api/contact/messages/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadMessages();
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Update failed." });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this message permanently?")) return;
    setFeedback({ type: "", text: "" });
    try {
      await apiRequest(`/api/contact/messages/${id}`, { method: "DELETE" });
      setFeedback({ type: "success", text: "Message deleted." });
      await loadMessages();
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Delete failed." });
    }
  };

  return (
    <div className="panel-card">
      <div className="editor-list-panel__head">
        <div>
          <span className="eyebrow">CONTACT INBOX</span>
          <h2 className="panel-card__title">
            Submitted Messages{" "}
            {unreadCount > 0 && (
              <span className="inbox-unread-badge">{unreadCount} new</span>
            )}
          </h2>
        </div>

        <div className="editor-item-row__actions">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.id || "all"}
              type="button"
              className={`ec-filter-tab ${
                statusFilter === tab.id ? "ec-filter-tab--active" : ""
              }`}
              onClick={() => setStatusFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {feedback.text && (
        <div
          className={`alert alert--${feedback.type}`}
          role={feedback.type === "error" ? "alert" : "status"}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <p className="loading-text">Loading messages…</p>
      ) : items.length === 0 ? (
        <p className="section-subtitle">
          No contact form messages found for this filter.
        </p>
      ) : (
        <div className="admin-users-list">
          {items.map((msg) => (
            <article
              key={msg._id}
              className={`editor-item-row inbox-msg-card ${
                msg.status === "new" ? "editor-item-row--active" : ""
              }`}
            >
              <div className="inbox-msg-card__body">
                <div className="inbox-msg-card__top">
                  <strong>{msg.subject}</strong>
                  <span className={`inbox-status-pill inbox-status-pill--${msg.status}`}>
                    {msg.status}
                  </span>
                </div>
                <p className="inbox-msg-card__meta">
                  {msg.name} ·{" "}
                  <a href={`mailto:${msg.email}`} className="text-link">
                    {msg.email}
                  </a>
                  {msg.phone ? ` · ${msg.phone}` : ""} ·{" "}
                  {msg.createdAt
                    ? new Date(msg.createdAt).toLocaleString()
                    : ""}
                </p>
                <p className="inbox-msg-card__text">{msg.message}</p>
              </div>

              <div className="editor-item-row__actions">
                {msg.status === "new" && (
                  <button
                    type="button"
                    className="ec-filter-tab"
                    onClick={() => handleStatusChange(msg._id, "read")}
                  >
                    Mark Read
                  </button>
                )}
                {msg.status !== "resolved" && (
                  <button
                    type="button"
                    className="ec-filter-tab ec-filter-tab--active"
                    onClick={() => handleStatusChange(msg._id, "resolved")}
                  >
                    Resolve
                  </button>
                )}
                <button
                  type="button"
                  className="btn-danger-link"
                  onClick={() => handleDelete(msg._id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
