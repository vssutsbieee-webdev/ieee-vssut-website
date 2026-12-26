import { useMemo, useState } from "react";
import CollectionEditor from "../components/editor/CollectionEditor.jsx";
import QrCheckInPanel from "../components/editor/QrCheckInPanel.jsx";
import SingletonEditor from "../components/editor/SingletonEditor.jsx";
import PageBanner from "../components/PageBanner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { PERMISSION_SECTIONS } from "../services/api.js";

const SINGLETON_KEYS = new Set(["home", "about", "contact"]);

export default function EditorPanelPage() {
  const { user, hasPermission } = useAuth();

  const allowedTabs = useMemo(() => {
    const base = PERMISSION_SECTIONS.filter((sec) => hasPermission(sec.key));
    if (hasPermission("events")) {
      const idx = base.findIndex((t) => t.key === "events");
      const festTab = { key: "festivals", label: "Festivals" };
      if (idx >= 0) {
        return [...base.slice(0, idx + 1), festTab, ...base.slice(idx + 1)];
      }
      return [...base, festTab];
    }
    return base;
  }, [hasPermission]);

  const [activeKey, setActiveKey] = useState(allowedTabs[0]?.key || "");
  const isQrTab = activeKey === "qr-scanner";
  const currentKey = isQrTab
    ? "qr-scanner"
    : allowedTabs.some((t) => t.key === activeKey)
    ? activeKey
    : allowedTabs[0]?.key || "";

  const currentTab = allowedTabs.find((t) => t.key === currentKey);
  const pageTabs = allowedTabs.filter((t) => SINGLETON_KEYS.has(t.key));
  const collectionTabs = allowedTabs.filter((t) => !SINGLETON_KEYS.has(t.key));

  return (
    <div className="events-page studio-page">
      <PageBanner
        eyebrow="EDITOR PANEL"
        title="Content Studio"
        description="Edit website pages, events, committee members, gallery photos, and branch updates from one clean workspace."
        cardLabel="ACTIVE ACCESS"
        cardTitle={`${allowedTabs.length} Section${allowedTabs.length === 1 ? "" : "s"}`}
        cardText={`${user?.email || ""} · ${(user?.role || "").toUpperCase()}`}
      />

      <section className="section section--transparent studio-section">
        <div className="container">
          {allowedTabs.length === 0 ? (
            <div className="panel-card">
              <h2 className="panel-card__title">No Editing Permissions Yet</h2>
              <p className="section-subtitle">
                Your account does not have section editing permissions assigned.
                Contact a branch administrator to request access.
              </p>
            </div>
          ) : (
            <div className="studio-layout">
              <aside className="studio-sidebar" aria-label="Editable website sections">
                <div className="studio-sidebar__card">
                  {pageTabs.length > 0 && (
                    <div className="studio-nav-group">
                      <span className="studio-nav-group__label">Page Content</span>
                      <div className="studio-nav-list" role="tablist">
                        {pageTabs.map((tab) => (
                          <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={currentKey === tab.key}
                            onClick={() => setActiveKey(tab.key)}
                            className={`studio-nav-btn ${
                              currentKey === tab.key ? "is-active" : ""
                            }`}
                          >
                            <span>{tab.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {collectionTabs.length > 0 && (
                    <div className="studio-nav-group">
                      <span className="studio-nav-group__label">Collections</span>
                      <div className="studio-nav-list" role="tablist">
                        {collectionTabs.map((tab) => (
                          <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={currentKey === tab.key}
                            onClick={() => setActiveKey(tab.key)}
                            className={`studio-nav-btn ${
                              currentKey === tab.key ? "is-active" : ""
                            }`}
                          >
                            <span>{tab.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="studio-nav-group">
                    <span className="studio-nav-group__label">Tools</span>
                    <div className="studio-nav-list" role="tablist">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={currentKey === "qr-scanner"}
                        onClick={() => setActiveKey("qr-scanner")}
                        className={`studio-nav-btn ${
                          currentKey === "qr-scanner" ? "is-active" : ""
                        }`}
                      >
                        <span>Scan QR Pass</span>
                      </button>
                    </div>
                  </div>
                </div>
              </aside>

              <div className="studio-main">
                <div className="studio-main__head">
                  <span className="card-kicker">
                    {isQrTab
                      ? "EDITOR TOOL"
                      : SINGLETON_KEYS.has(currentKey)
                      ? "PAGE SECTION"
                      : "COLLECTION"}
                  </span>
                  <h2 className="studio-main__title">
                    {isQrTab ? "Scan QR Pass" : currentTab?.label || "Editor"}
                  </h2>
                </div>

                {isQrTab ? (
                  <QrCheckInPanel />
                ) : (
                  currentKey &&
                  (SINGLETON_KEYS.has(currentKey) ? (
                    <SingletonEditor key={currentKey} sectionKey={currentKey} />
                  ) : (
                    <CollectionEditor key={currentKey} sectionKey={currentKey} />
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
