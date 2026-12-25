import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  TrophyIcon,
} from "./Icons.jsx";
import { useEditorialReveal, useSectionScrollVar } from "../utils/scrollMotion.js";

export default function AchievementsSection({ items = [] }) {
  const sectionRef = useRef(null);
  useSectionScrollVar(sectionRef, { startOffset: 0.94, endOffset: 0.32 });
  useEditorialReveal(sectionRef);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [failedImages, setFailedImages] = useState({});

  useEffect(() => {
    setIndex((prev) => (prev >= items.length ? 0 : prev));
  }, [items.length]);

  useEffect(() => {
    setFlipped(false);
  }, [index]);

  useEffect(() => {
    if (paused || flipped || items.length <= 1) return undefined;
    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;
    if (prefersReduced) return undefined;

    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused, flipped, items.length]);

  const current = items[index] || items[0] || null;
  const prevItem =
    items.length > 2 ? items[(index - 1 + items.length) % items.length] : null;
  const nextItem =
    items.length > 1 ? items[(index + 1) % items.length] : null;
  const imgSrc = current?.imageUrl || "";
  const showImage = Boolean(imgSrc) && !failedImages[imgSrc];

  const goPrev = () => {
    setIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const goNext = () => {
    setIndex((prev) => (prev + 1) % items.length);
  };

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

        {current ? (
          <div
            className="achievements-carousel achievements-carousel--3d"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            aria-roledescription="carousel"
            aria-label="Awards and milestones"
          >
            {prevItem && (
              <button
                type="button"
                className="achievement-3d-wing achievement-3d-wing--prev"
                onClick={goPrev}
                aria-label={`Previous: ${prevItem.title}`}
                tabIndex={-1}
              >
                <span className="card-kicker">{prevItem.awardType || "Recognition"}</span>
                <strong>{prevItem.title}</strong>
                {prevItem.year && <span>{prevItem.year}</span>}
              </button>
            )}

            {items.length > 1 && (
              <button
                type="button"
                className="achievements-carousel__nav achievements-carousel__nav--prev"
                onClick={goPrev}
                aria-label="Previous achievement"
              >
                <ArrowLeftIcon size={17} />
              </button>
            )}

            <div
              className={`achievement-flip ${flipped ? "is-flipped" : ""}`}
              role="button"
              tabIndex={0}
              aria-pressed={flipped}
              aria-label={`${current.title}${current.year ? ` (${current.year})` : ""} — click or press Enter to flip`}
              onClick={() => setFlipped((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setFlipped((prev) => !prev);
                }
              }}
            >
              <div className="achievement-flip__inner">
                {/* Front Face: Photo + Title + Year always visible */}
                <article className="achievement-card achievement-card--slide achievement-flip__face achievement-flip__front">
                  {showImage && (
                    <div className="achievement-card__media">
                      <img
                        src={imgSrc}
                        alt={current.title}
                        className="achievement-card__img"
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [imgSrc]: true }))
                        }
                      />
                    </div>
                  )}

                  <div className="achievement-card__body">
                    <div className="achievement-card__top">
                      <div className="icon-badge" aria-hidden="true">
                        <TrophyIcon size={20} />
                      </div>
                      {current.year && (
                        <span className="achievement-card__year">
                          {current.year}
                        </span>
                      )}
                    </div>
                    <span className="card-kicker">
                      {current.awardType || "Recognition"}
                    </span>
                    <h3 className="achievement-card__title">{current.title}</h3>
                    <p className="achievement-flip__hint">
                      Click or press Enter for details ↻
                    </p>
                  </div>
                </article>

                {/* Back Face: Full details + links */}
                <article className="achievement-card achievement-card--slide achievement-flip__face achievement-flip__back">
                  <div className="achievement-card__body">
                    <div className="achievement-card__top">
                      <span className="card-kicker">
                        {current.awardType || "Recognition"}
                      </span>
                      {current.year && (
                        <span className="achievement-card__year">
                          {current.year}
                        </span>
                      )}
                    </div>
                    <h3 className="achievement-card__title">{current.title}</h3>
                    {current.description && (
                      <p className="achievement-card__desc">
                        {current.description}
                      </p>
                    )}
                    {current.recipient && (
                      <p className="achievement-card__recipient">
                        {current.recipient}
                      </p>
                    )}
                    <div
                      className="achievement-card__actions"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Link
                        to={
                          current._id
                            ? `/achievements/${current._id}`
                            : "/achievements"
                        }
                        className="text-link achievement-card__link"
                      >
                        Read post
                        <ArrowRightIcon size={14} />
                      </Link>
                      {current.link && (
                        <a
                          href={current.link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-link achievement-card__link"
                        >
                          Learn more
                          <ArrowUpRightIcon size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </div>
            </div>

            {nextItem && (
              <button
                type="button"
                className="achievement-3d-wing achievement-3d-wing--next"
                onClick={goNext}
                aria-label={`Next: ${nextItem.title}`}
                tabIndex={-1}
              >
                <span className="card-kicker">{nextItem.awardType || "Recognition"}</span>
                <strong>{nextItem.title}</strong>
                {nextItem.year && <span>{nextItem.year}</span>}
              </button>
            )}

            {items.length > 1 && (
              <button
                type="button"
                className="achievements-carousel__nav achievements-carousel__nav--next"
                onClick={goNext}
                aria-label="Next achievement"
              >
                <ArrowRightIcon size={17} />
              </button>
            )}

            {items.length > 1 && (
              <div
                className="achievements-carousel__dots"
                role="tablist"
                aria-label="Achievement slides"
              >
                {items.map((item, i) => (
                  <button
                    key={item._id || item.title || i}
                    type="button"
                    role="tab"
                    aria-selected={i === index}
                    aria-label={`View achievement ${i + 1}: ${item.title}`}
                    className={`achievements-carousel__dot ${
                      i === index ? "achievements-carousel__dot--active" : ""
                    }`}
                    onClick={() => setIndex(i)}
                  />
                ))}
              </div>
            )}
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
