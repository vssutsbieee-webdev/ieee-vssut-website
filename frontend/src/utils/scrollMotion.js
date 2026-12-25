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
