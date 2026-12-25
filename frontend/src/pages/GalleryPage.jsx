import { useEffect, useMemo, useState } from "react";
import CurvedGalleryCarousel from "../components/CurvedGalleryCarousel.jsx";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { apiRequest } from "../services/api.js";

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest("/api/gallery")
      .then((data) => {
        if (active && Array.isArray(data?.items)) {
          setItems(data.items);
        }
      })
      .catch(() => {
        if (active) setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set(["All"]);
    items.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return Array.from(set);
  }, [items]);

  const filtered = useMemo(
    () =>
      activeCategory === "All"
        ? items
        : items.filter((item) => item.category === activeCategory),
    [items, activeCategory]
  );

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) => (prev + 1) % filtered.length);
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex(
          (prev) => (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, filtered.length]);

  const currentItem =
    lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <div className="events-page">
      <PageBanner
        eyebrow="GALLERY"
        title="Branch gallery"
        description="Photographs from workshops, seminars, hackathons, international showcases, and campus life at IEEE VSSUT Student Branch."
        cardLabel="COLLECTION"
        cardTitle={`${items.length} Photo${items.length === 1 ? "" : "s"}`}
        cardText="Auto-advances every 3.5s. Click any centered photo for full-screen preview."
      />

      <div className="events-filter-bar">
        <div
          className="container events-filter-bar__inner"
          role="tablist"
          aria-label="Filter gallery by category"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              onClick={() => {
                setActiveCategory(cat);
                setLightboxIndex(null);
              }}
              className={`events-filter-pill ${
                activeCategory === cat ? "events-filter-pill--active" : ""
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <section className="section section--transparent events-grid-section">
        <div className="container">
          {loading ? (
            <div className="events-empty">
              <div className="events-empty__card">
                <p className="loading-text">Loading gallery…</p>
              </div>
            </div>
          ) : filtered.length > 0 ? (
            <CurvedGalleryCarousel
              items={filtered}
              onOpenLightbox={(idx) => setLightboxIndex(idx)}
            />
          ) : (
            <div className="events-empty">
              <div className="events-empty__card">
                <h2>No Photographs Found</h2>
                <p>No photographs in this category yet.</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {currentItem && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={currentItem.title}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="lightbox__content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="lightbox__close"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close photograph"
            >
              <CloseIcon size={20} />
            </button>

            <div className="lightbox__media">
              {currentItem.imageUrl ? (
                <img
                  src={currentItem.imageUrl}
                  alt={currentItem.title}
                  className="lightbox__img"
                />
              ) : (
                <div className="gallery-tile__placeholder">
                  <span>{currentItem.category}</span>
                  <strong>{currentItem.title}</strong>
                </div>
              )}
            </div>

            <div className="lightbox__meta">
              <span className="card-kicker">
                {currentItem.eventTag || currentItem.category}
                {currentItem.date ? ` · ${currentItem.date}` : ""}
              </span>
              <h3>{currentItem.title}</h3>
              {currentItem.caption && <p>{currentItem.caption}</p>}
              {filtered.length > 1 && (
                <div className="lightbox__nav">
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filtered.length) % filtered.length
                      )
                    }
                  >
                    <ArrowLeftIcon size={15} />
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % filtered.length)
                    }
                  >
                    Next
                    <ArrowRightIcon size={15} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <PageTicker label="Branch Gallery" />
    </div>
  );
}
