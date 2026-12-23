import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  PinIcon,
} from "./Icons.jsx";

const FALLBACK_SLIDES = [
  {
    eyebrow: "IEEE STUDENT BRANCH / VSSUT BURLA",
    title: "Advancing Technology for Humanity",
    subtitle:
      "A student-led community at Veer Surendra Sai University of Technology, where curiosity becomes practical engineering and lasting connections.",
    imageUrl: "/images/hero-campus.jpg",
    caption: "VSSUT CAMPUS, BURLA",
    ctaLabel: "Explore the branch",
    ctaLink: "/about",
    secondaryCtaLabel: "Join IEEE",
    secondaryCtaLink: "#membership",
  },
];

export default function HeroSlider({ slides = [] }) {
  const activeSlides = slides.filter((s) => s.active !== false);
  const displaySlides =
    activeSlides.length > 0 ? activeSlides : FALLBACK_SLIDES;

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

  const renderCta = (label, link, className) => {
    if (!label || !link) return null;
    if (link.startsWith("#")) {
      return (
        <a href={link} className={className}>
          {label}
          <ArrowRightIcon size={15} />
        </a>
      );
    }
    if (/^https?:\/\//i.test(link)) {
      return (
        <a href={link} target="_blank" rel="noreferrer" className={className}>
          {label}
          <ArrowRightIcon size={15} />
        </a>
      );
    }
    return (
      <Link to={link} className={className}>
        {label}
        <ArrowRightIcon size={15} />
      </Link>
    );
  };

  return (
    <section
      id="home"
      className="hero"
      aria-labelledby="hero-heading"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {showImage && (
        <img
          src={imgSrc}
          alt={current.title}
          className="hero__bg-img"
          onError={() =>
            setFailedImages((prev) => ({ ...prev, [imgSrc]: true }))
          }
        />
      )}
      <div className="hero__fallback-art" aria-hidden="true" />
      <div className="hero__overlay" aria-hidden="true" />

      <div className="container hero__inner">
        <div className="hero__content">
          {current.eyebrow && (
            <span className="eyebrow eyebrow--light">{current.eyebrow}</span>
          )}
          <h1 id="hero-heading" className="hero__title">
            {current.title}
          </h1>
          {current.subtitle && <p className="hero__body">{current.subtitle}</p>}
          <div className="hero__actions">
            {renderCta(current.ctaLabel, current.ctaLink, "btn btn--white")}
            {renderCta(
              current.secondaryCtaLabel,
              current.secondaryCtaLink,
              "btn btn--outline-light"
            )}
          </div>
        </div>
      </div>

      {displaySlides.length > 1 && (
        <>
          <button
            type="button"
            className="hero__nav hero__nav--prev"
            aria-label="Previous slide"
            onClick={() =>
              setIndex(
                (prev) => (prev - 1 + displaySlides.length) % displaySlides.length
              )
            }
          >
            <ArrowLeftIcon size={18} />
          </button>
          <button
            type="button"
            className="hero__nav hero__nav--next"
            aria-label="Next slide"
            onClick={() => setIndex((prev) => (prev + 1) % displaySlides.length)}
          >
            <ArrowRightIcon size={18} />
          </button>

          <div className="hero__dots" role="tablist" aria-label="Hero slides">
            {displaySlides.map((slide, i) => (
              <button
                key={slide._id || slide.title || i}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Go to slide ${i + 1}`}
                className={`hero__dot ${i === index ? "hero__dot--active" : ""}`}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </>
      )}

      {current.caption && (
        <div className="hero__caption-wrap container">
          <span className="hero__caption">
            <PinIcon size={12} />
            {current.caption}
          </span>
        </div>
      )}
    </section>
  );
}
