import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import CurvedGalleryCarousel from "./CurvedGalleryCarousel.jsx";
import { ArrowRightIcon, CloseIcon } from "./Icons.jsx";
import { useEditorialReveal, useSectionScrollVar } from "../utils/scrollMotion.js";

export default function GalleryPreviewSection({ items = [] }) {
  const [activeItem, setActiveItem] = useState(null);
  const sectionRef = useRef(null);
  useSectionScrollVar(sectionRef, { startOffset: 0.94, endOffset: 0.32 });
  useEditorialReveal(sectionRef);
  const previewItems = items.slice(0, 6);

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="section section--white gallery-wall-3d editorial-reveal"
      aria-labelledby="gallery-heading"
    >
      <div className="container">
        <div className="section-head section-head--row">
          <div>
            <span className="eyebrow">GALLERY</span>
            <h2 id="gallery-heading" className="section-heading">
              Moments from IEEE VSSUT
            </h2>
            <p className="section-subtitle">
              Highlights from our workshops, campus events, and student
              milestones.
            </p>
          </div>
          <Link to="/gallery" className="btn btn--secondary">
            View All
            <ArrowRightIcon size={15} />
          </Link>
        </div>

        {previewItems.length > 0 ? (
          <CurvedGalleryCarousel
            items={previewItems}
            onOpenLightbox={(idx) => setActiveItem(previewItems[idx] || null)}
          />
        ) : (
          <div className="panel-card">
            <p className="section-subtitle">
              Gallery photographs will appear here once added from the Editor
              Panel.
            </p>
          </div>
        )}
      </div>

      {activeItem && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveItem(null)}
        >
          <div
            className="lightbox__content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="lightbox__close"
              onClick={() => setActiveItem(null)}
              aria-label="Close preview"
            >
              <CloseIcon size={20} />
            </button>
            {activeItem.imageUrl && (
              <img
                src={activeItem.imageUrl}
                alt={activeItem.title}
                className="lightbox__img"
              />
            )}
            <div className="lightbox__meta">
              <span className="card-kicker">
                {activeItem.category}
                {activeItem.date ? ` · ${activeItem.date}` : ""}
              </span>
              <h3>{activeItem.title}</h3>
              {activeItem.caption && <p>{activeItem.caption}</p>}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
