import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { apiRequest } from "../services/api.js";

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
          loading="lazy"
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

function CurvedGalleryCarousel({ items, onOpenLightbox }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const touchStartXRef = useRef(null);

  useEffect(() => {
    setActiveIdx(0);
  }, [items.length]);

  const goPrev = () =>
    setActiveIdx((prev) => (prev - 1 + items.length) % items.length);
  const goNext = () => setActiveIdx((prev) => (prev + 1) % items.length);

  const onKeyDown = (e) => {
    if (items.length <= 1) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <div
      className="curved-carousel"
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Gallery curved carousel"
      onKeyDown={onKeyDown}
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartXRef.current === null || items.length <= 1) return;
        const endX = e.changedTouches?.[0]?.clientX;
        if (typeof endX !== "number") return;
        const delta = endX - touchStartXRef.current;
        touchStartXRef.current = null;
        if (Math.abs(delta) > 42) {
          if (delta > 0) goPrev();
          else goNext();
        }
      }}
    >
      <div className="curved-carousel__stage">
        {items.map((item, idx) => {
          let offset = idx - activeIdx;
          if (offset > items.length / 2) offset -= items.length;
          if (offset < -items.length / 2) offset += items.length;
          const abs = Math.abs(offset);
          if (abs > 2) return null;

          return (
            <button
              key={item._id || idx}
              type="button"
              className={`curved-carousel__card ${
                offset === 0 ? "is-center" : ""
              }`}
              style={{ "--offset": offset, "--abs": abs }}
              onClick={() => {
                if (offset === 0) onOpenLightbox(idx);
                else setActiveIdx(idx);
              }}
              aria-label={
                offset === 0
                  ? `Open full-screen photo: ${item.title}`
                  : `Focus photo: ${item.title}`
              }
            >
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="curved-carousel__img"
                  loading="lazy"
                />
              ) : (
                <div className="gallery-tile__placeholder">
                  <strong>{item.title}</strong>
                </div>
              )}
              <div className="curved-carousel__meta">
                <span>{item.eventTag || item.category}</span>
                <strong>{item.title}</strong>
              </div>
            </button>
          );
        })}
      </div>

      {items.length > 1 && (
        <div className="curved-carousel__controls">
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={goPrev}
            aria-label="Previous photo"
          >
            <ArrowLeftIcon size={16} />
          </button>
          <span className="curved-carousel__counter">
            {activeIdx + 1} / {items.length}
          </span>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={goNext}
            aria-label="Next photo"
          >
            <ArrowRightIcon size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [viewMode, setViewMode] = useState("carousel");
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
        cardText="Explore in 3D curved carousel or grid view, or open any photo full-screen."
      />

      <div className="events-filter-bar">
        <div className="container events-filter-bar__wrap">
          <div
            className="events-filter-bar__inner"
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

          <div className="events-view-toggle" role="group" aria-label="Gallery layout">
            <button
              type="button"
              className={`events-filter-pill ${
                viewMode === "carousel" ? "events-filter-pill--active" : ""
              }`}
              onClick={() => setViewMode("carousel")}
            >
              Carousel
            </button>
            <button
              type="button"
              className={`events-filter-pill ${
                viewMode === "grid" ? "events-filter-pill--active" : ""
              }`}
              onClick={() => setViewMode("grid")}
            >
              Grid
            </button>
          </div>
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
            viewMode === "carousel" ? (
              <CurvedGalleryCarousel
                items={filtered}
                onOpenLightbox={(idx) => setLightboxIndex(idx)}
              />
            ) : (
              <div className="gallery-grid">
                {filtered.map((item, idx) => (
                  <GalleryCard
                    key={item._id || item.title}
                    item={item}
                    onClick={() => setLightboxIndex(idx)}
                  />
                ))}
              </div>
            )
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
                    className="btn btn--secondary"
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
                    className="btn btn--secondary"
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
