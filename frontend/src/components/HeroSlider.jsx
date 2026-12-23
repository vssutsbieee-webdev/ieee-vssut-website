import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, PinIcon } from "./Icons.jsx";
import IntroHero3D, {
  DEFAULT_INTRO_HERO,
  HeroCtaButton,
  normalizeHeroHref,
} from "./IntroHero3D.jsx";

export default function HeroSlider({
  introHero,
  slides = [],
  eventsCount = 0,
  societiesCount = 6,
  membersCount = 0,
}) {
  const heroConfig = useMemo(
    () => ({ ...DEFAULT_INTRO_HERO, ...(introHero || {}) }),
    [introHero]
  );

  const showGlobePrimary = heroConfig.enabled !== false;

  const unifiedSlides = useMemo(() => {
    const list = [];
    if (showGlobePrimary) {
      list.push({ type: "globe", key: "primary-globe" });
    }
    slides
      .filter((s) => s.active !== false)
      .forEach((s, i) => {
        list.push({ type: "banner", key: s._id || s.title || `slide-${i}`, data: s });
      });
    return list;
  }, [showGlobePrimary, slides]);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [globeDragging, setGlobeDragging] = useState(false);
  const [failedImages, setFailedImages] = useState({});
  const touchStartX = useRef(null);

  const total = unifiedSlides.length;

  useEffect(() => {
    setIndex((prev) => (prev >= total ? 0 : prev));
  }, [total]);

  const activeSlide = unifiedSlides[index] || unifiedSlides[0];

  useEffect(() => {
    if (paused || globeDragging || total <= 1) return undefined;
    const delay = activeSlide?.type === "globe" ? 8000 : 6000;
    const timer = setTimeout(() => {
      setIndex((prev) => (prev + 1) % total);
    }, delay);
    return () => clearTimeout(timer);
  }, [paused, globeDragging, total, index, activeSlide?.type]);

  const handleGlobeInteract = useCallback((dragging) => {
    setGlobeDragging(dragging);
  }, []);

  if (total === 0) return null;

  const goPrev = () => setIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setIndex((prev) => (prev + 1) % total);

  const onTouchStart = (e) => {
    // Allow dragging the globe canvas freely without switching slides
    if (e.target.closest?.(".intro-hero__canvas")) {
      touchStartX.current = null;
      return;
    }
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e) => {
    if (touchStartX.current === null || total <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 55) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const isGlobe = activeSlide.type === "globe";
  const banner = !isGlobe ? activeSlide.data : null;
  const imgSrc = banner?.imageUrl || "";
  const showImage = Boolean(imgSrc) && !failedImages[imgSrc];
  const primaryParsed = normalizeHeroHref(banner?.ctaLink);
  const secondaryParsed = normalizeHeroHref(banner?.secondaryCtaLink);

  return (
    <section
      id="home"
      className={`hero hero--unified ${isGlobe ? "hero--globe" : "hero--banner"}`}
      aria-labelledby="hero-heading"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {isGlobe ? (
        <IntroHero3D
          embedded
          config={heroConfig}
          eventsCount={eventsCount}
          societiesCount={societiesCount}
          membersCount={membersCount}
          onInteractChange={handleGlobeInteract}
        />
      ) : (
        <>
          {showImage && (
            <img
              src={imgSrc}
              alt={banner.title}
              className="hero__bg-img hero__bg-img--clean"
              onError={() =>
                setFailedImages((prev) => ({ ...prev, [imgSrc]: true }))
              }
            />
          )}
          {!showImage && <div className="hero__fallback-art" aria-hidden="true" />}
          <div className="hero__overlay hero__overlay--bottom" aria-hidden="true" />

          <div className="hero__bottom-bar">
            <div className="container hero__bottom-inner">
              <div className="hero__text-compact">
                {banner.eyebrow && (
                  <span className="hero__eyebrow-sm">{banner.eyebrow}</span>
                )}
                <h1 id="hero-heading" className="hero__title-sm">
                  {banner.title}
                </h1>
                {banner.subtitle && (
                  <p className="hero__subtitle-sm">{banner.subtitle}</p>
                )}
                {(banner.ctaLabel || banner.secondaryCtaLabel) && (
                  <div className="hero__slide-actions">
                    <HeroCtaButton
                      label={banner.ctaLabel}
                      link={banner.ctaLink}
                      className="btn btn--white btn--sm"
                    >
                      {primaryParsed.kind === "external" ? (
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
                      {secondaryParsed.kind === "external" ? (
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
        </>
      )}

      {total > 1 && (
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
            {unifiedSlides.map((slide, i) => (
              <button
                key={slide.key}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={
                  slide.type === "globe"
                    ? "Go to 3D Globe slide"
                    : `Go to slide ${i + 1}`
                }
                className={`hero__dot hero__dot--sm ${
                  i === index ? "hero__dot--active" : ""
                }`}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
