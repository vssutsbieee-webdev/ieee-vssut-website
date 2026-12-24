import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { apiRequest } from "../services/api.js";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  CloseIcon,
  PinIcon,
} from "./Icons.jsx";

const DISMISS_KEY = "ieee_vssut_notice_dismissed_v1";

export default function NoticePopupModal() {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const [notices, setNotices] = useState([]);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState({});

  // Close the notice popup if the user navigates away from the homepage
  useEffect(() => {
    if (!isHome && open) {
      setOpen(false);
    }
  }, [isHome, open]);

  useEffect(() => {
    if (!isHome) return undefined;
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === "1") return undefined;
    } catch {
      // Ignore storage errors
    }

    let active = true;
    apiRequest("/api/notices")
      .then((res) => {
        if (!active) return;
        const list = (res?.items || []).filter((n) => n.active !== false);
        if (list.length > 0) {
          setNotices(list);
          setIndex(0);
          setOpen(true);
        }
      })
      .catch(() => {
        // Keep silent if offline or no notices
      });

    return () => {
      active = false;
    };
  }, [isHome]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") handleClose();
      if (e.key === "ArrowRight" && notices.length > 1) {
        setIndex((prev) => (prev + 1) % notices.length);
      }
      if (e.key === "ArrowLeft" && notices.length > 1) {
        setIndex((prev) => (prev - 1 + notices.length) % notices.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, notices.length]);

  const handleClose = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  if (!open || notices.length === 0) return null;

  const current = notices[index] || notices[0];
  const imgSrc = current.imageUrl || "";
  const showImage = Boolean(imgSrc) && !imgFailed[imgSrc];
  const paragraphs = String(current.description || "")
    .split(/\n{2,}|\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const hasMeta = Boolean(
    current.eventName || current.dateText || current.location
  );

  const renderCta = () => {
    if (!current.ctaLabel) return null;
    if (!current.ctaLink) {
      return <div className="notice-modal__cta">{current.ctaLabel}</div>;
    }
    if (/^https?:\/\//i.test(current.ctaLink)) {
      try {
        const url = new URL(current.ctaLink);
        if (url.origin === window.location.origin) {
          return (
            <Link
              to={`${url.pathname}${url.search}${url.hash}`}
              className="notice-modal__cta notice-modal__cta--link"
              onClick={handleClose}
            >
              {current.ctaLabel}
            </Link>
          );
        }
      } catch {
        // Fall back to external anchor
      }
      return (
        <a
          href={current.ctaLink}
          target="_blank"
          rel="noreferrer"
          className="notice-modal__cta notice-modal__cta--link"
          onClick={handleClose}
        >
          {current.ctaLabel}
        </a>
      );
    }
    return (
      <Link
        to={current.ctaLink}
        className="notice-modal__cta notice-modal__cta--link"
        onClick={handleClose}
      >
        {current.ctaLabel}
      </Link>
    );
  };

  return (
    <div
      className="notice-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notice-modal-title"
      onClick={handleClose}
    >
      <div className="notice-modal" onClick={(e) => e.stopPropagation()}>
        <div className="notice-modal__media">
          {showImage ? (
            <img
              src={imgSrc}
              alt={current.title}
              className="notice-modal__img"
              onError={() =>
                setImgFailed((prev) => ({ ...prev, [imgSrc]: true }))
              }
            />
          ) : (
            <div className="notice-modal__media-fallback">
              <span className="notice-modal__fallback-tag">
                IEEE VSSUT NOTICE
              </span>
              <strong>{current.title}</strong>
            </div>
          )}

          {notices.length > 1 && (
            <>
              <button
                type="button"
                className="notice-modal__nav notice-modal__nav--prev"
                aria-label="Previous notice"
                onClick={() =>
                  setIndex((prev) => (prev - 1 + notices.length) % notices.length)
                }
              >
                <ArrowLeftIcon size={18} />
              </button>
              <button
                type="button"
                className="notice-modal__nav notice-modal__nav--next"
                aria-label="Next notice"
                onClick={() => setIndex((prev) => (prev + 1) % notices.length)}
              >
                <ArrowRightIcon size={18} />
              </button>
              <div className="notice-modal__dots" aria-hidden="true">
                {notices.map((n, i) => (
                  <span
                    key={n._id || i}
                    className={`notice-modal__dot ${
                      i === index ? "notice-modal__dot--active" : ""
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="notice-modal__content">
          <button
            type="button"
            className="notice-modal__close"
            onClick={handleClose}
            aria-label="Close notice"
          >
            <CloseIcon size={18} />
          </button>

          <div className="notice-modal__scroll">
            <h2 id="notice-modal-title" className="notice-modal__title">
              {current.title}
            </h2>
            {current.subtitle && (
              <p className="notice-modal__subtitle">{current.subtitle}</p>
            )}

            {paragraphs.length > 0 && (
              <div className="notice-modal__body">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}

            {hasMeta && (
              <div className="notice-modal__meta">
                {current.eventName && (
                  <div className="notice-modal__meta-row">
                    <span className="notice-modal__meta-icon" aria-hidden="true">
                      ◆
                    </span>
                    <div>
                      <strong>Event:</strong> {current.eventName}
                    </div>
                  </div>
                )}
                {current.dateText && (
                  <div className="notice-modal__meta-row">
                    <CalendarIcon size={14} />
                    <div>
                      <strong>Date:</strong> {current.dateText}
                    </div>
                  </div>
                )}
                {current.location && (
                  <div className="notice-modal__meta-row">
                    <PinIcon size={14} />
                    <div>
                      <strong>Location:</strong> {current.location}
                    </div>
                  </div>
                )}
              </div>
            )}

            {renderCta()}
          </div>
        </div>
      </div>
    </div>
  );
}
