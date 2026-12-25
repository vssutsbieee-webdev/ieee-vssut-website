import { useEffect, useState } from "react";

export function getPrefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(getPrefersReducedMotion);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  return reduced;
}

export function hasWebGLSupport() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

/**
 * Sets `--sec-progress` (0 -> 1) directly on `ref.current` as the element
 * enters and travels through the viewport. Reverses smoothly when scrolling up.
 * Sets `--sec-progress: 1` immediately if prefers-reduced-motion is enabled.
 */
export function useSectionScrollVar(
  ref,
  { startOffset = 0.92, endOffset = 0.35 } = {}
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return undefined;

    if (getPrefersReducedMotion()) {
      el.style.setProperty("--sec-progress", "1");
      return undefined;
    }

    let rafId = 0;
    let isVisible = true;

    const update = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const startY = vh * startOffset;
      const endY = vh * endOffset;
      const raw = (startY - rect.top) / Math.max(1, startY - endY);
      const clamped = Math.max(0, Math.min(1, raw));
      el.style.setProperty("--sec-progress", clamped.toFixed(4));
    };

    const schedule = () => {
      if (!isVisible || rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
        if (isVisible) schedule();
      },
      { rootMargin: "120px 0px" }
    );
    observer.observe(el);

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, startOffset, endOffset]);
}

/**
 * Claude/Anthropic-style editorial reveal: sets `data-reveal="visible"` once
 * when the section enters the viewport (immediately visible for reduced motion).
 */
export function useEditorialReveal(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return undefined;

    if (getPrefersReducedMotion() || !("IntersectionObserver" in window)) {
      el.setAttribute("data-reveal", "visible");
      return undefined;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      el.setAttribute("data-reveal", "visible");
      return undefined;
    }

    el.setAttribute("data-reveal", "pending");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.setAttribute("data-reveal", "visible");
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, [ref]);
}

const ANIM_SELECTOR = [
  "h1",
  "h2",
  "h3",
  ".eyebrow",
  ".section-heading",
  ".section-subtitle",
  ".page-banner__title",
  ".page-banner__subtitle",
  ".page-banner__card",
  ".hero__title",
  ".hero__body",
  ".hero__actions",
  ".events-hero__title",
  ".events-hero__subtitle",
  ".overview__para",
  ".overview__link",
  ".quick-links__item",
  ".lead-card__quote",
  ".community-card__title",
  ".community-card__desc",
  ".achievement-card__title",
  ".achievement-card__desc",
  ".membership-band__title",
  ".membership-band__desc",
  ".reach-card__title",
  ".reach-card__desc",
  ".site-footer__heading",
  ".site-footer__copy",
].join(", ");

function getAnimRoleDelay(el) {
  if (el.matches(".eyebrow")) return "0ms";
  if (
    el.matches(
      "h1, .hero__title, .page-banner__title, .events-hero__title, .section-heading"
    )
  ) {
    return "70ms";
  }
  if (
    el.matches(
      "h2, h3, .section-subtitle, .page-banner__subtitle, .events-hero__subtitle, .hero__body"
    )
  ) {
    return "140ms";
  }
  return "190ms";
}

/**
 * Observes headings, eyebrows, subtitles, and body text across all routes
 * (including dynamically fetched content) and animates them in on scroll.
 */
export function useGlobalTextAnimations(pathname) {
  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return undefined;
    }

    const reduced = getPrefersReducedMotion();
    const root = document.getElementById("main-content");
    const footer = document.querySelector("footer.site-footer");
    const containers = [root, footer].filter(Boolean);
    if (containers.length === 0) return undefined;

    if (reduced || typeof IntersectionObserver === "undefined") {
      containers.forEach((c) => {
        c.querySelectorAll("[data-text-anim]").forEach((el) => {
          el.setAttribute("data-text-anim", "in");
        });
      });
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-text-anim", "in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px -16px 0px" }
    );

    const registerElements = () => {
      const vh = window.innerHeight || 800;
      containers.forEach((container) => {
        const nodes = container.querySelectorAll(ANIM_SELECTOR);
        nodes.forEach((el) => {
          if (
            el.closest(".notice-modal-backdrop, .intro-splash, [data-no-anim]") ||
            el.classList.contains("sr-only")
          ) {
            return;
          }

          const current = el.getAttribute("data-text-anim");
          if (current === "in" || current === "ready") return;

          el.style.setProperty("--text-anim-delay", getAnimRoleDelay(el));

          const rect = el.getBoundingClientRect();
          // Reveal elements already above or inside the initial viewport with a quick frame transition
          if (rect.top < vh * 0.96 && rect.bottom > 0) {
            el.setAttribute("data-text-anim", "ready");
            window.requestAnimationFrame(() => {
              window.requestAnimationFrame(() => {
                el.setAttribute("data-text-anim", "in");
              });
            });
          } else if (rect.bottom <= 0) {
            el.setAttribute("data-text-anim", "in");
          } else {
            el.setAttribute("data-text-anim", "ready");
            observer.observe(el);
          }
        });
      });
    };

    registerElements();

    let mutTimer = 0;
    const mutationObserver = new MutationObserver(() => {
      if (mutTimer) return;
      mutTimer = window.requestAnimationFrame(() => {
        mutTimer = 0;
        registerElements();
      });
    });

    containers.forEach((c) => {
      mutationObserver.observe(c, { childList: true, subtree: true });
    });

    // Safety net: ensure no element remains hidden after 2.5s if observer missed it
    const fallbackTimer = window.setTimeout(() => {
      containers.forEach((c) => {
        c.querySelectorAll('[data-text-anim="ready"]').forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < (window.innerHeight || 800)) {
            el.setAttribute("data-text-anim", "in");
            observer.unobserve(el);
          }
        });
      });
    }, 1200);

    return () => {
      if (mutTimer) window.cancelAnimationFrame(mutTimer);
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, [pathname]);
}
