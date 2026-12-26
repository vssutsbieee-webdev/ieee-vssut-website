import { useCallback, useEffect, useState } from "react";
import ActivityLogsPanel from "../components/admin/ActivityLogsPanel.jsx";
import AlumniAdminPanel from "../components/admin/AlumniAdminPanel.jsx";
import JoinRequestsPanel from "../components/admin/JoinRequestsPanel.jsx";
import NotificationsPanel from "../components/admin/NotificationsPanel.jsx";
import SubscribersPanel from "../components/admin/SubscribersPanel.jsx";
import SystemToolsPanel from "../components/admin/SystemToolsPanel.jsx";
import UsersAccessPanel from "../components/admin/UsersAccessPanel.jsx";
import ContactInboxPanel from "../components/editor/ContactInboxPanel.jsx";
import DevelopersAdminPanel from "../components/editor/DevelopersAdminPanel.jsx";
import SingletonEditor from "../components/editor/SingletonEditor.jsx";
import SponsorsAdminPanel from "../components/editor/SponsorsAdminPanel.jsx";
import PageBanner from "../components/PageBanner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../services/api.js";

export default function AdminPanelPage() {
  const { user: currentUser, hasPermission } = useAuth();
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState("users");

  const loadStats = useCallback(async () => {
    try {
      const statsRes = await apiRequest("/api/admin/stats");
      setStats(statsRes?.stats || null);
    } catch {
      // Ignore stats error
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const navGroups = [
    {
      heading: "People & Access",
      items: [
        { key: "users", label: "Users & Access" },
        { key: "joinRequests", label: "Join Requests" },
      ],
    },
    {
      heading: "Content & Partners",
      items: [
        ...(hasPermission("home")
          ? [{ key: "slider", label: "Hero Slider" }]
          : []),
        { key: "sponsors", label: "Sponsors" },
        { key: "developers", label: "Developers" },
        { key: "alumni", label: "Alumni Corner" },
      ],
    },
    {
      heading: "Outreach",
      items: [
        ...(hasPermission("contact")
          ? [{ key: "inbox", label: "Contact Inbox" }]
          : []),
        { key: "notifications", label: "Notifications" },
        { key: "subscribers", label: "Subscribers" },
      ],
    },
    {
      heading: "System",
      items: [
        { key: "operations", label: "Activity Logs" },
        ...(currentUser?.role === "superadmin"
          ? [{ key: "system", label: "System Tools" }]
          : []),
      ],
    },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="events-page admin-page">
      <PageBanner
        eyebrow="ADMIN PANEL"
        title="Branch Control Center"
        description="Manage user roles, section permissions, notifications, applications, partners, developers, and branch operations."
        cardLabel="SIGNED IN AS"
        cardTitle={(currentUser?.role || "admin").toUpperCase()}
        cardText={currentUser?.email || ""}
      />

      <section className="section section--transparent studio-section">
        <div className="container admin-stack">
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

          <div className="admin-shell">
            <aside
              className="admin-sidebar"
              role="tablist"
              aria-label="Admin workspace sections"
            >
              {navGroups.map((group) => (
                <div key={group.heading} className="admin-sidebar__group">
                  <span className="admin-sidebar__heading">{group.heading}</span>
                  <div className="admin-sidebar__list">
                    {group.items.map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`admin-sidebar__item ${
                          activeTab === tab.key ? "is-active" : ""
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </aside>

            <div className="admin-workspace">
              {activeTab === "users" && (
                <UsersAccessPanel
                  currentUser={currentUser}
                  onUserUpdated={loadStats}
                />
              )}

              {activeTab === "joinRequests" && <JoinRequestsPanel />}

              {activeTab === "slider" && hasPermission("home") && (
                <div className="panel-card">
                  <div className="editor-section-head">
                    <div>
                      <span className="eyebrow">HOME HERO BANNER</span>
                      <h2 className="panel-card__title">Master Slider Editor</h2>
                      <p className="section-subtitle">
                        Upload banner photos to Cloudinary, reorder slides, and
                        configure focus framing for desktop and mobile.
                      </p>
                    </div>
                  </div>
                  <SingletonEditor sectionKey="home" />
                </div>
              )}

              {activeTab === "sponsors" && <SponsorsAdminPanel />}

              {activeTab === "developers" && <DevelopersAdminPanel />}

              {activeTab === "alumni" && <AlumniAdminPanel />}

              {activeTab === "inbox" && hasPermission("contact") && (
                <ContactInboxPanel />
              )}

              {activeTab === "notifications" && <NotificationsPanel />}

              {activeTab === "subscribers" && <SubscribersPanel />}

              {activeTab === "operations" && <ActivityLogsPanel />}

              {activeTab === "system" &&
                currentUser?.role === "superadmin" && (
                  <SystemToolsPanel onRefresh={loadStats} />
                )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
