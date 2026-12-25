import { useEffect, useRef, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "./Icons.jsx";

export default function CurvedGalleryCarousel({
  items = [],
  onOpenLightbox,
  autoSlideMs = 3000,
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartXRef = useRef(null);

  useEffect(() => {
    setActiveIdx(0);
  }, [items.length]);

  useEffect(() => {
    if (paused || items.length <= 1) return undefined;
    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;
    if (prefersReduced) return undefined;

    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % items.length);
    }, autoSlideMs);
    return () => clearInterval(timer);
  }, [paused, items.length, autoSlideMs]);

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
      <div
        className="curved-carousel__stage"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {items.map((item, idx) => {
          let offset = idx - activeIdx;
          if (offset > items.length / 2) offset -= items.length;
          if (offset < -items.length / 2) offset += items.length;
          const abs = Math.abs(offset);
          if (abs > 2) return null;

          return (
            <button
              key={item._id || item.title || idx}
              type="button"
              className={`curved-carousel__card ${
                offset === 0 ? "is-center" : ""
              }`}
              style={{ "--offset": offset, "--abs": abs }}
              onClick={() => {
                if (offset === 0) onOpenLightbox?.(idx);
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
