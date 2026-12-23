import { useMemo, useState } from "react";
import CollectionEditor from "../components/editor/CollectionEditor.jsx";
import SingletonEditor from "../components/editor/SingletonEditor.jsx";
import PageBanner from "../components/PageBanner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { PERMISSION_SECTIONS } from "../services/api.js";

const SINGLETON_KEYS = new Set(["home", "about", "contact"]);

export default function EditorPanelPage() {
  const { user, hasPermission } = useAuth();

  const allowedTabs = useMemo(
    () => PERMISSION_SECTIONS.filter((sec) => hasPermission(sec.key)),
    [hasPermission]
  );

  const [activeKey, setActiveKey] = useState(allowedTabs[0]?.key || "");
  const currentKey = allowedTabs.some((t) => t.key === activeKey)
    ? activeKey
    : allowedTabs[0]?.key || "";

  return (
    <>
      <PageBanner
        eyebrow="EDITOR PANEL"
        title="Content Editor"
        description="Dynamically shows only the sections your account has permission to edit. All changes save straight to MongoDB."
        cardLabel="ACTIVE PERMISSIONS"
        cardTitle={`${allowedTabs.length} Section${allowedTabs.length === 1 ? "" : "s"}`}
        cardText={`${user?.email || ""} (${user?.role || ""})`}
      />

      <section className="section section--tint">
        <div className="container">
          <div
            className="ec-filter-tabs"
            role="tablist"
            aria-label="Editable website sections"
          >
            {allowedTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={currentKey === tab.key}
                onClick={() => setActiveKey(tab.key)}
                className={`ec-filter-tab ${
                  currentKey === tab.key ? "ec-filter-tab--active" : ""
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {currentKey &&
            (SINGLETON_KEYS.has(currentKey) ? (
              <SingletonEditor key={currentKey} sectionKey={currentKey} />
            ) : (
              <CollectionEditor key={currentKey} sectionKey={currentKey} />
            ))}
        </div>
      </section>
    </>
  );
}
