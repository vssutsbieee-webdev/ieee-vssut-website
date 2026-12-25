import { useCallback, useEffect, useState } from "react";
import { apiRequest, PERMISSION_SECTIONS } from "../../services/api.js";

const ROLE_OPTIONS = ["member", "editor", "admin"];

export default function UsersAccessPanel({ currentUser, onUserUpdated }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [roleCounts, setRoleCounts] = useState({
    all: 0,
    staff: 0,
    superadmin: 0,
    admin: 0,
    editor: 0,
    member: 0,
  });

  const [savingId, setSavingId] = useState(null);
  const [modalUserId, setModalUserId] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  // Debounce search input to avoid spamming API
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", String(limit));
      if (searchQuery) params.set("search", searchQuery);
      if (roleFilter) params.set("role", roleFilter);

      const res = await apiRequest(`/api/admin/users?${params.toString()}`);
      setUsers(Array.isArray(res?.users) ? res.users : []);
      setTotal(res?.total ?? 0);
      setTotalPages(res?.totalPages ?? 1);
      if (res?.roleCounts) setRoleCounts(res.roleCounts);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to load users.",
      });
    } finally {
      setLoading(false);
    }
  }, [page, limit, searchQuery, roleFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleLocalChange = (userId, updater) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? updater(u) : u))
    );
  };

  const handleTogglePermission = (userId, key) => {
    handleLocalChange(userId, (u) => ({
      ...u,
      permissions: {
        ...(u.permissions || {}),
        [key]: !u.permissions?.[key],
      },
    }));
  };

  const handleSaveUser = async (targetUser) => {
    setSavingId(targetUser.id);
    setFeedback({ type: "", message: "" });
    try {
      const societies =
        typeof targetUser.allowedSocietiesInput === "string"
          ? targetUser.allowedSocietiesInput
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : targetUser.allowedSocieties || [];

      await apiRequest(`/api/admin/users/${targetUser.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          role: targetUser.role,
          permissions: targetUser.permissions || {},
          allowedSocieties: societies,
        }),
      });
      setFeedback({
        type: "success",
        message: `Updated access for ${targetUser.email}.`,
      });
      if (onUserUpdated) onUserUpdated();
      await loadUsers();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to update user.",
      });
    } finally {
      setSavingId(null);
    }
  };

  const modalUser = users.find((u) => u.id === modalUserId) || null;
  const isModalSuper = modalUser?.role === "superadmin";
  const isModalLocked =
    isModalSuper && currentUser?.role !== "superadmin";

  const rolePills = [
    { key: "", label: `All (${roleCounts.all})` },
    { key: "staff", label: `Staff / Elevated (${roleCounts.staff})` },
    { key: "superadmin", label: `Superadmin (${roleCounts.superadmin})` },
    { key: "admin", label: `Admin (${roleCounts.admin})` },
    { key: "editor", label: `Editor (${roleCounts.editor})` },
    { key: "member", label: `Member (${roleCounts.member})` },
  ];

  return (
    <div className="panel-card admin-users-panel" style={{ display: "grid", gap: "1rem" }}>
      <div className="editor-section-head">
        <div>
          <span className="eyebrow">USER DIRECTORY</span>
          <h2 className="panel-card__title">Users &amp; Access ({roleCounts.all})</h2>
          <p className="section-subtitle">
            Manage roles, section permissions, and society scopes with paginated
            directory search.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={loadUsers}
          disabled={loading}
        >
          {loading ? "Refreshing…" : "Refresh"}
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

      <div className="admin-role-pills" role="tablist" aria-label="Filter users by role">
        {rolePills.map((pill) => (
          <button
            key={pill.key || "all"}
            type="button"
            role="tab"
            aria-selected={roleFilter === pill.key}
            className={`admin-role-pill ${
              roleFilter === pill.key ? "is-active" : ""
            }`}
            onClick={() => {
              setPage(1);
              setRoleFilter(pill.key);
            }}
          >
            {pill.label}
          </button>
        ))}
      </div>

      <div className="admin-toolbar">
        <input
          type="search"
          placeholder="Search users by name or email…"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="admin-search"
        />
        <select
          value={limit}
          onChange={(e) => {
            setPage(1);
            setLimit(Number(e.target.value));
          }}
          className="admin-select"
          aria-label="Rows per page"
        >
          <option value={15}>15 / page</option>
          <option value={30}>30 / page</option>
          <option value={50}>50 / page</option>
        </select>
      </div>

      {loading ? (
        <p className="loading-text">Loading users…</p>
      ) : users.length === 0 ? (
        <p className="section-subtitle">No matching users found.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Auth</th>
                <th>Role</th>
                <th>Sections</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isTargetSuper = u.role === "superadmin";
                const locked =
                  isTargetSuper && currentUser?.role !== "superadmin";
                const enabledPermCount = isTargetSuper
                  ? PERMISSION_SECTIONS.length
                  : PERMISSION_SECTIONS.filter((sec) => u.permissions?.[sec.key])
                      .length;

                return (
                  <tr key={u.id}>
                    <td>
                      <div className="admin-table-user">
                        <strong>{u.name}</strong>
                        <span>{u.email}</span>
                      </div>
                    </td>
                    <td>
                      <span className="admin-auth-tag">{u.authProvider}</span>
                    </td>
                    <td>
                      <select
                        aria-label={`Role for ${u.email}`}
                        value={u.role}
                        disabled={locked || isTargetSuper}
                        onChange={(e) =>
                          handleLocalChange(u.id, (prev) => ({
                            ...prev,
                            role: e.target.value,
                          }))
                        }
                        className="admin-select admin-select--compact"
                      >
                        {isTargetSuper && (
                          <option value="superadmin">superadmin</option>
                        )}
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <span className="admin-perm-count">
                        {enabledPermCount}/{PERMISSION_SECTIONS.length}
                      </span>
                    </td>
                    <td>
                      <div className="admin-table-actions">
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() => setModalUserId(u.id)}
                        >
                          Permissions
                        </button>
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          disabled={locked || savingId === u.id}
                          onClick={() => handleSaveUser(u)}
                        >
                          {savingId === u.id ? "Saving…" : "Save"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {total > 0 && (
        <div className="admin-pagination">
          <span className="admin-pagination__info">
            Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of{" "}
            {total}
          </span>
          <div className="admin-pagination__btns">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              ← Prev
            </button>
            <span className="admin-pagination__page">
              Page {page} / {totalPages}
            </span>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {modalUser && (
        <div
          className="notice-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Permissions for ${modalUser.name}`}
          onClick={() => setModalUserId(null)}
        >
          <div
            className="notice-modal admin-perm-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="editor-section-head" style={{ marginBottom: "0.75rem" }}>
              <div>
                <span className="eyebrow">SECTION PERMISSIONS</span>
                <h3 style={{ margin: 0 }}>{modalUser.name}</h3>
                <p className="section-subtitle" style={{ margin: 0 }}>
                  {modalUser.email} · {modalUser.role}
                </p>
              </div>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => setModalUserId(null)}
              >
                Close
              </button>
            </div>

            <div className="admin-perms-grid">
              {PERMISSION_SECTIONS.map((sec) => {
                const checked =
                  isModalSuper || Boolean(modalUser.permissions?.[sec.key]);
                return (
                  <label
                    key={sec.key}
                    className={`admin-perm-check ${
                      checked ? "admin-perm-check--on" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={isModalLocked || isModalSuper}
                      onChange={() =>
                        handleTogglePermission(modalUser.id, sec.key)
                      }
                    />
                    <span>{sec.label}</span>
                  </label>
                );
              })}
            </div>

            <div className="admin-society-scope" style={{ marginTop: "1rem" }}>
              <label htmlFor={`modal-soc-${modalUser.id}`}>
                Allowed societies (optional comma-separated, e.g.{" "}
                <code>CASS, CS</code> — blank = all):
              </label>
              <input
                id={`modal-soc-${modalUser.id}`}
                type="text"
                disabled={isModalLocked || isModalSuper}
                placeholder="All societies"
                value={
                  modalUser.allowedSocietiesInput !== undefined
                    ? modalUser.allowedSocietiesInput
                    : (modalUser.allowedSocieties || []).join(", ")
                }
                onChange={(e) =>
                  handleLocalChange(modalUser.id, (prev) => ({
                    ...prev,
                    allowedSocietiesInput: e.target.value,
                  }))
                }
              />
            </div>

            <div className="form-actions" style={{ marginTop: "1rem" }}>
              <button
                type="button"
                className="btn btn--primary"
                disabled={isModalLocked || savingId === modalUser.id}
                onClick={async () => {
                  await handleSaveUser(modalUser);
                  setModalUserId(null);
                }}
              >
                {savingId === modalUser.id ? "Saving…" : "Save Permissions"}
              </button>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setModalUserId(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
