import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import HeroWaveCanvas from "./HeroWaveCanvas.jsx";
import { ArrowLeftIcon, ArrowRightIcon } from "./Icons.jsx";
import { HeroCtaButton, normalizeHeroHref } from "./IntroHero3D.jsx";
import { getPrefersReducedMotion } from "../utils/scrollMotion.js";

const HeroDepthWave3D = lazy(() => import("./HeroDepthWave3D.jsx"));

export default function HeroSlider({ slides = [], loading = false }) {
  const activeSlides = slides.filter((s) => s.active !== false);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failedImages, setFailedImages] = useState({});
  const touchStartXRef = useRef(null);
  const sliderRef = useRef(null);
  const exitProgressRef = useRef(0);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el || typeof window === "undefined") return undefined;
    if (getPrefersReducedMotion()) {
      el.style.setProperty("--hero-exit", "0");
      return undefined;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const h = Math.max(1, rect.height);
      const raw = Math.max(0, Math.min(1, -rect.top / h));
      exitProgressRef.current = raw;
      el.style.setProperty("--hero-exit", raw.toFixed(4));
    };
    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [activeSlides.length]);

  useEffect(() => {
    setIndex((prev) => (prev >= activeSlides.length ? 0 : prev));
  }, [activeSlides.length]);

  useEffect(() => {
    if (paused || activeSlides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused, activeSlides.length]);

  const goPrev = useCallback(() => {
    setIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  }, [activeSlides.length]);

  const goNext = useCallback(() => {
    setIndex((prev) => (prev + 1) % activeSlides.length);
  }, [activeSlides.length]);

  const onKeyDown = (e) => {
    if (activeSlides.length <= 1) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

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

  if (activeSlides.length === 0) {
    if (!loading) return null;
    return (
      <section
        id="home"
        ref={sliderRef}
        className="hero hero--cinematic hero--loading"
        aria-label="Loading featured highlights"
        aria-busy="true"
      >
        <div className="hero__fallback-art" aria-hidden="true" />
        <div className="hero__shimmer" aria-hidden="true" />
      </section>
    );
  }

  return (
    <section
      id="home"
      ref={sliderRef}
      tabIndex={0}
      className="hero hero--cinematic"
      aria-roledescription="carousel"
      aria-label="Featured event highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onKeyDown={onKeyDown}
    >
      <Suspense fallback={<HeroWaveCanvas />}>
        <HeroDepthWave3D scrollProgressRef={exitProgressRef} />
      </Suspense>
      <div className="hero__slides" aria-live="polite">
        {activeSlides.map((slide, i) => {
          const isActive = i === index;
          const imgSrc = slide.imageUrl || "";
          const showImage = Boolean(imgSrc) && !failedImages[imgSrc];
          const hasCta = normalizeHeroHref(slide.ctaLink).kind !== "none";
          const ctaText = slide.ctaLabel?.trim() || "Know More";

          return (
            <div
              key={slide._id || slide.title || i}
              className={`hero__slide ${isActive ? "is-active" : ""}`}
              aria-hidden={!isActive}
            >
              {showImage ? (
                <img
                  src={imgSrc}
                  alt={slide.title || "IEEE VSSUT event highlight"}
                  className="hero__bg-img hero__bg-img--cinematic"
                  style={{
                    "--hero-pos": slide.imagePosition || "center 22%",
                    "--hero-pos-mobile":
                      slide.mobileImagePosition || slide.imagePosition || "center 22%",
                  }}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  loading={i === 0 ? "eager" : "lazy"}
                  decoding="async"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [imgSrc]: true }))
                  }
                />
              ) : (
                <div className="hero__fallback-art" aria-hidden="true" />
              )}

              <div className="hero__scrim" aria-hidden="true" />

              <div className="hero__cinematic-content">
                <div className="container hero__cinematic-inner">
                  <div className="hero__cinematic-copy">
                    <h2 className="hero__title-cinematic">{slide.title}</h2>
                    {slide.subtitle && (
                      <p className="hero__desc-cinematic">{slide.subtitle}</p>
                    )}
                    {hasCta && (
                      <div className="hero__cinematic-cta">
                        <HeroCtaButton
                          link={slide.ctaLink}
                          label={ctaText}
                          className="hero__know-more"
                        >
                          <ArrowRightIcon size={15} />
                        </HeroCtaButton>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {activeSlides.length > 1 && (
        <>
          <button
            type="button"
            className="hero__nav hero__nav--prev hero__nav--cinematic"
            aria-label="Previous slide"
            onClick={goPrev}
          >
            <ArrowLeftIcon size={18} />
          </button>
          <button
            type="button"
            className="hero__nav hero__nav--next hero__nav--cinematic"
            aria-label="Next slide"
            onClick={goNext}
          >
            <ArrowRightIcon size={18} />
          </button>

          <div
            className="hero__dots hero__dots--cinematic"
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
                className={`hero__dot hero__dot--cinematic ${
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
