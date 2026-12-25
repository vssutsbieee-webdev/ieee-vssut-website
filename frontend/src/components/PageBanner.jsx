import { useEffect, useRef } from "react";
import { getPrefersReducedMotion } from "../utils/scrollMotion.js";

export default function PageBanner({
  eyebrow,
  title,
  accent,
  description,
  cardLabel,
  cardTitle,
  cardText,
}) {
  const bannerRef = useRef(null);

  useEffect(() => {
    const el = bannerRef.current;
    if (!el || typeof window === "undefined") return undefined;
    if (getPrefersReducedMotion()) {
      el.style.setProperty("--banner-parallax", "0");
      return undefined;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const h = Math.max(1, rect.height);
      const val = Math.max(0, Math.min(1, -rect.top / h));
      el.style.setProperty("--banner-parallax", val.toFixed(4));
    };
    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
    };
  }, []);
  const renderTitle = () => {
    if (accent) {
      return (
        <>
          {title} <span>{accent}</span>
        </>
      );
    }

    if (typeof title !== "string") return title;

    const trimmed = title.trim();
    const parts = trimmed.split(/\s+/);
    if (parts.length <= 1) {
      return <span>{trimmed}</span>;
    }

    const lastWord = parts.pop();
    return (
      <>
        {parts.join(" ")} <span>{lastWord}</span>
      </>
    );
  };

  const watermarkWord = (
    typeof eyebrow === "string" && eyebrow.trim()
      ? eyebrow.trim().split(/[\s·/]+/)[0]
      : typeof title === "string" && title.trim()
      ? title.trim().split(/\s+/)[0]
      : "IEEE"
  ).toUpperCase();

  return (
    <section ref={bannerRef} className="events-hero page-banner page-banner--parallax">
      <div className="watermark-frame watermark-frame--banner" aria-hidden="true">
        <span className="watermark-frame__word">{watermarkWord}</span>
        <span className="watermark-frame__word is-hollow">IEEE VSSUT</span>
      </div>
      <div
        className="events-hero__orb events-hero__orb--left"
        aria-hidden="true"
      />
      <div
        className="events-hero__orb events-hero__orb--right"
        aria-hidden="true"
      />
      <div className="container events-hero__inner page-banner__inner">
        {eyebrow && <span className="events-hero__pill">{eyebrow}</span>}
        <h1 className="events-hero__title page-banner__title">
          {renderTitle()}
        </h1>
        {description && (
          <p className="events-hero__subtitle page-banner__desc">
            {description}
          </p>
        )}

        {(cardTitle || cardText) && (
          <aside
            className="page-banner__card"
            aria-label={cardLabel || "Overview"}
          >
            {cardLabel && (
              <span className="page-banner__card-kicker">{cardLabel}</span>
            )}
            <div className="page-banner__card-body">
              {cardTitle && (
                <strong className="page-banner__card-title">{cardTitle}</strong>
              )}
              {cardText && (
                <p className="page-banner__card-text">{cardText}</p>
              )}
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
