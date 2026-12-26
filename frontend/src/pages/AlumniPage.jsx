import { useEffect, useMemo, useState } from "react";
import { LinkedinIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { apiRequest } from "../services/api.js";

function getInitials(name = "") {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

export default function AlumniPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeBatch, setActiveBatch] = useState("all");
  const [failedImgs, setFailedImgs] = useState({});

  useEffect(() => {
    let active = true;
    apiRequest("/api/alumni")
      .then((res) => {
        if (active && Array.isArray(res?.items)) {
          setItems(res.items.filter((a) => a && a.visible !== false));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const batches = useMemo(() => {
    const set = new Set();
    items.forEach((a) => {
      const b = String(a.batch || "").trim();
      if (b) set.add(b);
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [items]);

  const filtered = useMemo(() => {
    if (activeBatch === "all") return items;
    return items.filter((a) => String(a.batch || "").trim() === activeBatch);
  }, [items, activeBatch]);

  return (
    <div className="events-page">
      <PageBanner
        eyebrow="ALUMNI CORNER"
        title="Where our alumni are now"
        description="Meet former IEEE VSSUT Student Branch officers and members leading in industry, research, and academia worldwide."
        cardLabel="NETWORK"
        cardTitle="VSSUT → Global"
        cardText={`${items.length || 0} featured alumni ${
          items.length === 1 ? "profile" : "profiles"
        } across batches.`}
      />

      <section className="section section--transparent">
        <div className="container">
          {batches.length > 0 && (
            <div className="events-toolbar" style={{ marginBottom: "28px" }}>
              <div className="filter-pills" role="group" aria-label="Filter by batch">
                <button
                  type="button"
                  className={`filter-pill ${activeBatch === "all" ? "is-active" : ""}`}
                  onClick={() => setActiveBatch("all")}
                >
                  All Batches ({items.length})
                </button>
                {batches.map((b) => (
                  <button
                    key={b}
                    type="button"
                    className={`filter-pill ${activeBatch === b ? "is-active" : ""}`}
                    onClick={() => setActiveBatch(b)}
                  >
                    Batch {b}
                  </button>
                ))}
              </div>
            </div>
          )}

          {loading ? (
            <div className="panel-card">
              <p className="section-subtitle">Loading alumni profiles…</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="panel-card">
              <h2 className="panel-card__title">Alumni profiles coming soon</h2>
              <p className="section-subtitle">
                Branch alumni spotlights can be added from the Admin Panel under
                Alumni Corner.
              </p>
            </div>
          ) : (
            <div className="alumni-page-grid">
              {filtered.map((alumnus) => {
                const showPhoto = Boolean(alumnus.photo) && !failedImgs[alumnus.photo];
                return (
                  <article key={alumnus._id || alumnus.name} className="alumni-card">
                    <div className="alumni-card__head">
                      <div className="alumni-card__avatar">
                        {showPhoto ? (
                          <img
                            src={alumnus.photo}
                            alt={alumnus.name}
                            loading="lazy"
                            onError={() =>
                              setFailedImgs((prev) => ({
                                ...prev,
                                [alumnus.photo]: true,
                              }))
                            }
                          />
                        ) : (
                          <span>{getInitials(alumnus.name)}</span>
                        )}
                      </div>
                      <div className="alumni-card__meta">
                        <div className="alumni-card__top-row">
                          <h3 className="alumni-card__name">{alumnus.name}</h3>
                          {alumnus.batch && (
                            <span className="alumni-card__batch">
                              Batch {alumnus.batch}
                            </span>
                          )}
                        </div>
                        {alumnus.role && (
                          <p className="alumni-card__role">{alumnus.role}</p>
                        )}
                        {(alumnus.currentPosition || alumnus.company) && (
                          <p className="alumni-card__position">
                            {[alumnus.currentPosition, alumnus.company]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                      </div>
                    </div>

                    {alumnus.advice && (
                      <blockquote className="alumni-card__quote">
                        “{alumnus.advice}”
                      </blockquote>
                    )}

                    {alumnus.linkedin && (
                      <div className="alumni-card__footer">
                        <a
                          href={alumnus.linkedin}
                          target="_blank"
                          rel="noreferrer"
                          className="text-link"
                        >
                          <LinkedinIcon size={14} />
                          Connect on LinkedIn
                        </a>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <PageTicker label="Alumni Network" />
    </div>
  );
}
