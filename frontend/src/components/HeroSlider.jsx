import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, PinIcon } from "./Icons.jsx";
import { HeroCtaButton, normalizeHeroHref } from "./IntroHero3D.jsx";

export default function HeroSlider({ slides = [] }) {
  const activeSlides = slides.filter((s) => s.active !== false);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failedImages, setFailedImages] = useState({});
  const touchStartXRef = useRef(null);

  useEffect(() => {
    setIndex((prev) => (prev >= activeSlides.length ? 0 : prev));
  }, [activeSlides.length]);

  useEffect(() => {
    if (paused || activeSlides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused, activeSlides.length]);

  const goPrev = useCallback(() => {
    setIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  }, [activeSlides.length]);

  const goNext = useCallback(() => {
    setIndex((prev) => (prev + 1) % activeSlides.length);
  }, [activeSlides.length]);

  const onTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const onTouchEnd = (e) => {
    if (touchStartXRef.current === null || activeSlides.length <= 1) return;
    const endX = e.changedTouches?.[0]?.clientX;
    if (typeof endX !== "number") return;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 48) {
      if (delta > 0) goPrev();
      else goNext();
    }
  };

  if (activeSlides.length === 0) return null;

  const banner = activeSlides[index] || activeSlides[0];
  const imgSrc = banner.imageUrl || "";
  const showImage = Boolean(imgSrc) && !failedImages[imgSrc];
  const hasSecondary =
    Boolean(banner.secondaryCtaLabel?.trim()) &&
    normalizeHeroHref(banner.secondaryCtaLink).kind !== "none";

  return (
    <section
      className="hero hero--unified hero--banner"
      aria-label="Featured announcements slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="hero__stage">
        {showImage ? (
          <img
            src={imgSrc}
            alt={banner.title}
            className="hero__bg-img hero__bg-img--clean"
            onError={() =>
              setFailedImages((prev) => ({ ...prev, [imgSrc]: true }))
            }
          />
        ) : (
          <div className="hero__fallback-art" aria-hidden="true" />
        )}

        {activeSlides.length > 1 && (
          <>
            <button
              type="button"
              className="hero__nav hero__nav--prev hero__nav--minimal"
              aria-label="Previous slide"
              onClick={goPrev}
            >
              <ArrowLeftIcon size={18} />
            </button>
            <button
              type="button"
              className="hero__nav hero__nav--next hero__nav--minimal"
              aria-label="Next slide"
              onClick={goNext}
            >
              <ArrowRightIcon size={18} />
            </button>

            <div
              className="hero__dots hero__dots--compact"
              role="tablist"
              aria-label="Hero slides"
            >
              {activeSlides.map((item, i) => (
                <button
                  key={item._id || item.title || i}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Go to slide ${i + 1}`}
                  className={`hero__dot hero__dot--sm ${
                    i === index ? "hero__dot--active" : ""
                  }`}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="hero__bottom-bar">
        <div className="container">
          <div className="hero__bottom-inner">
            <div className="hero__text-compact">
              {banner.eyebrow && (
                <span className="hero__eyebrow-sm">{banner.eyebrow}</span>
              )}
              <h2 className="hero__title-sm">{banner.title}</h2>
              {banner.subtitle && (
                <p className="hero__subtitle-sm">{banner.subtitle}</p>
              )}
              {(banner.ctaLabel || hasSecondary) && (
                <div className="hero__banner-actions">
                  <HeroCtaButton
                    label={banner.ctaLabel}
                    link={banner.ctaLink}
                    className="btn btn--white btn--sm"
                  >
                    {normalizeHeroHref(banner.ctaLink).kind === "external" ? (
                      <ArrowUpRightIcon size={14} />
                    ) : (
                      <ArrowRightIcon size={14} />
                    )}
                  </HeroCtaButton>
                  <HeroCtaButton
                    label={banner.secondaryCtaLabel}
                    link={banner.secondaryCtaLink}
                    className="btn btn--outline-light btn--sm"
                  >
                    {normalizeHeroHref(banner.secondaryCtaLink).kind === "external" ? (
                      <ArrowUpRightIcon size={14} />
                    ) : (
                      <ArrowRightIcon size={14} />
                    )}
                  </HeroCtaButton>
                </div>
              )}
            </div>

            {banner.caption && (
              <span className="hero__caption hero__caption--inline">
                <PinIcon size={12} />
                {banner.caption}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
