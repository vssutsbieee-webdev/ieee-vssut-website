import { useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import CurvedGalleryCarousel from "./CurvedGalleryCarousel.jsx";
import { ArrowRightIcon } from "./Icons.jsx";
import { useEditorialReveal, useSectionScrollVar } from "../utils/scrollMotion.js";

export default function AchievementsSection({ items = [] }) {
  const navigate = useNavigate();
  const sectionRef = useRef(null);
  useSectionScrollVar(sectionRef, { startOffset: 0.94, endOffset: 0.32 });
  useEditorialReveal(sectionRef);

  const carouselItems = items.map((item) => ({
    ...item,
    eventTag: [item.awardType || "Recognition", item.year]
      .filter(Boolean)
      .join(" · "),
  }));

  return (
    <section
      id="achievements"
      ref={sectionRef}
      className="section section--tint editorial-reveal"
      aria-labelledby="achievements-heading"
    >
      <div className="container">
        <div className="section-head section-head--row achievements__head-row">
          <div>
            <span className="eyebrow">ACHIEVEMENTS</span>
            <h2 id="achievements-heading" className="section-heading">
              Awards &amp; milestones
            </h2>
            <p className="section-subtitle">
              Recognitions, international showcases, and major milestones earned
              by IEEE VSSUT Student Branch.
            </p>
          </div>
          <Link to="/achievements" className="btn btn--secondary">
            View all achievements
            <ArrowRightIcon size={15} />
          </Link>
        </div>

        {carouselItems.length > 0 ? (
          <div className="achievements-curved-wrap">
            <CurvedGalleryCarousel
              items={carouselItems}
              autoSlideMs={3200}
              onOpenLightbox={(idx) => {
                const chosen = carouselItems[idx];
                navigate(
                  chosen?._id ? `/achievements/${chosen._id}` : "/achievements"
                );
              }}
            />
          </div>
        ) : (
          <div className="panel-card">
            <p className="section-subtitle">
              Branch achievements will appear here once added from the Editor
              Panel.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
