import { useEffect, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, PinIcon } from "./Icons.jsx";

const DEFAULT_HERO_SLIDE = [
  {
    eyebrow: "IEEE STUDENT BRANCH / VSSUT BURLA",
    title: "Advancing Technology for Humanity",
    subtitle: "",
    imageUrl: "",
    caption: "VSSUT CAMPUS, BURLA",
  },
];

export default function HeroSlider({ slides = [] }) {
  const activeSlides = slides.filter((s) => s.active !== false);
  const displaySlides =
    activeSlides.length > 0 ? activeSlides : DEFAULT_HERO_SLIDE;

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failedImages, setFailedImages] = useState({});

  useEffect(() => {
    setIndex(0);
  }, [displaySlides.length]);

  useEffect(() => {
    if (paused || displaySlides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % displaySlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused, displaySlides.length]);

  const current = displaySlides[index] || displaySlides[0];
  const imgSrc = current.imageUrl || "";
  const showImage = Boolean(imgSrc) && !failedImages[imgSrc];

  return (
    <section
      id="home"
      className="hero hero--banner"
      aria-labelledby="hero-heading"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {showImage && (
        <img
          src={imgSrc}
          alt={current.title}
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
            {current.eyebrow && (
              <span className="hero__eyebrow-sm">{current.eyebrow}</span>
            )}
            <h1 id="hero-heading" className="hero__title-sm">
              {current.title}
            </h1>
            {current.subtitle && (
              <p className="hero__subtitle-sm">{current.subtitle}</p>
            )}
          </div>

          {current.caption && (
            <span className="hero__caption hero__caption--inline">
              <PinIcon size={12} />
              {current.caption}
            </span>
          )}
        </div>
      </div>

      {displaySlides.length > 1 && (
        <>
          <button
            type="button"
            className="hero__nav hero__nav--prev hero__nav--minimal"
            aria-label="Previous slide"
            onClick={() =>
              setIndex(
                (prev) =>
                  (prev - 1 + displaySlides.length) % displaySlides.length
              )
            }
          >
            <ArrowLeftIcon size={18} />
          </button>
          <button
            type="button"
            className="hero__nav hero__nav--next hero__nav--minimal"
            aria-label="Next slide"
            onClick={() =>
              setIndex((prev) => (prev + 1) % displaySlides.length)
            }
          >
            <ArrowRightIcon size={18} />
          </button>

          <div
            className="hero__dots hero__dots--compact"
            role="tablist"
            aria-label="Hero slides"
          >
            {displaySlides.map((slide, i) => (
              <button
                key={slide._id || slide.title || i}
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
    </section>
  );
}
