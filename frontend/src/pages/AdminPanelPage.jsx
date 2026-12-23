import { useCallback, useEffect, useState } from "react";
import PageBanner from "../components/PageBanner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest, PERMISSION_SECTIONS } from "../services/api.js";

const ROLE_OPTIONS = ["member", "editor", "admin"];

export default function AdminPanelPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (roleFilter) qs.set("role", roleFilter);

      const [usersRes, statsRes] = await Promise.all([
        apiRequest(`/api/admin/users?${qs.toString()}`),
        apiRequest("/api/admin/stats"),
      ]);
      setUsers(usersRes.users || []);
      setStats(statsRes.stats || null);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to load admin data.",
      });
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLocalChange = (userId, updater) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? updater(u) : u))
    );
  };

  const handleTogglePermission = (userId, permKey) => {
    handleLocalChange(userId, (u) => ({
      ...u,
      permissions: {
        ...(u.permissions || {}),
        [permKey]: !u.permissions?.[permKey],
      },
    }));
  };

  const handleSaveUser = async (targetUser) => {
    setSavingId(targetUser.id);
    setFeedback({ type: "", message: "" });
    try {
      const allowedSocieties =
        typeof targetUser.allowedSocietiesInput === "string"
          ? targetUser.allowedSocietiesInput
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : targetUser.allowedSocieties || [];

      const res = await apiRequest(`/api/admin/users/${targetUser.id}/access`, {
        method: "PUT",
        body: JSON.stringify({
          role: targetUser.role,
          permissions: targetUser.permissions,
          allowedSocieties,
        }),
      });

      handleLocalChange(targetUser.id, () => res.user);
      setFeedback({
        type: "success",
        message: `Updated access for ${targetUser.email}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to update user.",
      });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <>
      <PageBanner
        eyebrow="ADMIN PANEL"
        title="Access & User Management"
        description="Manage registered users, assign roles, and toggle granular per-section editing permissions enforced on the backend."
        cardLabel="SIGNED IN AS"
        cardTitle={(currentUser?.role || "admin").toUpperCase()}
        cardText={currentUser?.email || ""}
      />

      <section className="section section--white">
        <div className="container">
          {stats && (
            <div className="stats-strip stats-strip--6">
              <div className="stat-box">
                <strong>{stats.users}</strong>
                <span>Registered Users</span>
              </div>
              <div className="stat-box">
                <strong>{stats.events}</strong>
                <span>Events</span>
              </div>
              <div className="stat-box">
                <strong>{stats.ecMembers}</strong>
                <span>EC Members</span>
              </div>
              <div className="stat-box">
                <strong>{stats.societies}</strong>
                <span>Societies &amp; AGs</span>
              </div>
              <div className="stat-box">
                <strong>{stats.gallery}</strong>
                <span>Gallery Items</span>
              </div>
              <div className="stat-box">
                <strong>{stats.achievements}</strong>
                <span>Achievements</span>
              </div>
            </div>
          )}

          {feedback.message && (
            <div
              className={`alert alert--${feedback.type}`}
              role={feedback.type === "error" ? "alert" : "status"}
            >
              {feedback.message}
            </div>
          )}

          <div className="admin-toolbar">
            <input
              type="search"
              placeholder="Search users by name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="admin-search"
            />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="admin-select"
              aria-label="Filter by role"
            >
              <option value="">All roles</option>
              <option value="superadmin">Superadmin</option>
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="member">Member</option>
            </select>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={loadData}
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="loading-text">Loading users…</p>
          ) : users.length === 0 ? (
            <div className="panel-card">
              <p className="section-subtitle">No matching users found.</p>
            </div>
          ) : (
            <div className="admin-users-list">
              {users.map((u) => {
                const isTargetSuper = u.role === "superadmin";
                const locked =
                  isTargetSuper && currentUser?.role !== "superadmin";
                const socString =
                  u.allowedSocietiesInput !== undefined
                    ? u.allowedSocietiesInput
                    : (u.allowedSocieties || []).join(", ");

                return (
                  <article key={u.id} className="admin-user-card">
                    <div className="admin-user-card__head">
                      <div>
                        <h3>{u.name}</h3>
                        <p className="admin-user-card__email">
                          {u.email} · <span>{u.authProvider}</span>
                        </p>
                      </div>

                      <div className="admin-user-card__controls">
                        <label className="sr-only" htmlFor={`role-${u.id}`}>
                          Role for {u.email}
                        </label>
                        <select
                          id={`role-${u.id}`}
                          value={u.role}
                          disabled={locked || isTargetSuper}
                          onChange={(e) =>
                            handleLocalChange(u.id, (prev) => ({
                              ...prev,
                              role: e.target.value,
                            }))
                          }
                          className="admin-select"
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

                        <button
                          type="button"
                          className="btn btn--primary"
                          disabled={locked || savingId === u.id}
                          onClick={() => handleSaveUser(u)}
                        >
                          {savingId === u.id ? "Saving…" : "Save"}
                        </button>
                      </div>
                    </div>

                    <div className="admin-perms-grid">
                      {PERMISSION_SECTIONS.map((sec) => {
                        const checked =
                          isTargetSuper || Boolean(u.permissions?.[sec.key]);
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
                              disabled={locked || isTargetSuper}
                              onChange={() =>
                                handleTogglePermission(u.id, sec.key)
                              }
                            />
                            <span>{sec.label}</span>
                          </label>
                        );
                      })}
                    </div>

                    <div className="admin-society-scope">
                      <label htmlFor={`soc-${u.id}`}>
                        Allowed societies (optional comma-separated, e.g.{" "}
                        <code>CASS, CS</code> — blank = all):
                      </label>
                      <input
                        id={`soc-${u.id}`}
                        type="text"
                        disabled={locked || isTargetSuper}
                        placeholder="All societies"
                        value={socString}
                        onChange={(e) =>
                          handleLocalChange(u.id, (prev) => ({
                            ...prev,
                            allowedSocietiesInput: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
