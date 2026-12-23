import { useEffect, useMemo, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { apiRequest } from "../services/api.js";

const FALLBACK_GALLERY = [
  {
    _id: "sample-1",
    title: "VSSUT Campus — Siddhi Vihar Gate",
    imageUrl: "/images/hero-campus.jpg",
    category: "Campus",
    eventTag: "VSSUT Burla",
    date: "2026",
    caption: "Main entrance gate of Veer Surendra Sai University of Technology, Burla.",
  },
  {
    _id: "sample-2",
    title: "Biju Patnaik E-Learning Center",
    imageUrl: "/images/about-campus.jpg",
    category: "Campus",
    eventTag: "Infrastructure",
    date: "2026",
    caption: "E-Learning Center at VSSUT Burla hosting workshops and seminars.",
  },
  {
    _id: "sample-3",
    title: "YESIST12 2026 Spotlight",
    imageUrl: "/images/event-spotlight.jpg",
    category: "Achievements",
    eventTag: "YESIST12 2026",
    date: "2026",
    caption: "VSSUT IEEE Society representing the branch at Jakarta, Indonesia.",
  },
];

function GalleryCard({ item, onClick }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <button
      type="button"
      className="gallery-tile gallery-tile--tall"
      onClick={onClick}
      aria-label={`Open ${item.title}`}
    >
      {item.imageUrl && !imgFailed ? (
        <img
          src={item.imageUrl}
          alt={item.title}
          className="gallery-tile__img"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div className="gallery-tile__placeholder">
          <span>{item.category || "GALLERY"}</span>
          <strong>{item.title}</strong>
        </div>
      )}
      <div className="gallery-tile__overlay">
        <span className="gallery-tile__cat">
          {item.eventTag || item.category}
          {item.date ? ` · ${item.date}` : ""}
        </span>
        <strong className="gallery-tile__title">{item.title}</strong>
      </div>
    </button>
  );
}

export default function GalleryPage() {
  const [items, setItems] = useState(FALLBACK_GALLERY);
  const [activeCategory, setActiveCategory] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest("/api/gallery")
      .then((data) => {
        if (active && Array.isArray(data.items) && data.items.length > 0) {
          setItems(data.items);
        }
      })
      .catch(() => {
        // Keep fallback gallery items if backend is unavailable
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
        cardText="Filter by category or click any photograph for full preview."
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
          {filtered.length > 0 ? (
            <div className="gallery-grid">
              {filtered.map((item, idx) => (
                <GalleryCard
                  key={item._id || item.title}
                  item={item}
                  onClick={() => setLightboxIndex(idx)}
                />
              ))}
            </div>
          ) : (
            <div className="events-empty">
              <div className="events-empty__card">
                <h2>No Photos Found</h2>
                <p>No gallery items in this category yet.</p>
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
              aria-label="Close lightbox"
            >
              <CloseIcon size={20} />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  className="lightbox__nav lightbox__nav--prev"
                  aria-label="Previous image"
                  onClick={() =>
                    setLightboxIndex(
                      (prev) => (prev - 1 + filtered.length) % filtered.length
                    )
                  }
                >
                  <ArrowLeftIcon size={18} />
                </button>
                <button
                  type="button"
                  className="lightbox__nav lightbox__nav--next"
                  aria-label="Next image"
                  onClick={() =>
                    setLightboxIndex((prev) => (prev + 1) % filtered.length)
                  }
                >
                  <ArrowRightIcon size={18} />
                </button>
              </>
            )}

            {currentItem.imageUrl && (
              <img
                src={currentItem.imageUrl}
                alt={currentItem.title}
                className="lightbox__img"
              />
            )}
            <div className="lightbox__meta">
              <span className="card-kicker">
                {currentItem.category}
                {currentItem.eventTag ? ` · ${currentItem.eventTag}` : ""}
                {currentItem.date ? ` · ${currentItem.date}` : ""}
              </span>
              <h3>{currentItem.title}</h3>
              {currentItem.caption && <p>{currentItem.caption}</p>}
            </div>
          </div>
        </div>
      )}

      <PageTicker label="Branch Gallery" />
    </div>
  );
}
