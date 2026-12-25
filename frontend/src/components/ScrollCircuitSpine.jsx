import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { getPrefersReducedMotion } from "../utils/scrollMotion.js";

const LEFT_CURVE_PATH =
  "M 28 0 C 4 85, 54 165, 14 255 C -4 335, 56 415, 26 505 C 4 590, 52 675, 16 765 C -4 850, 48 925, 28 1000";
const RIGHT_CURVE_PATH =
  "M 28 0 C 52 95, 6 185, 42 275 C 58 355, 4 440, 32 525 C 54 610, 8 695, 40 780 C 56 865, 10 935, 28 1000";

/**
 * Dual organic curvy IEEE lines along the left and right edges of the site
 * that draw smoothly as the user scrolls without disturbing page content.
 */
export default function ScrollCircuitSpine() {
  const { pathname } = useLocation();
  const leftGlowRef = useRef(null);
  const rightGlowRef = useRef(null);
  const leftDotRef = useRef(null);
  const rightDotRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const updatePath = (pathEl, dotEl, progress) => {
      if (!pathEl) return;
      const len = pathEl.getTotalLength?.() || 1000;
      pathEl.style.strokeDasharray = `${len}`;
      pathEl.style.strokeDashoffset = `${len * (1 - progress)}`;

      if (dotEl && pathEl.getPointAtLength) {
        const pt = pathEl.getPointAtLength(len * progress);
        dotEl.setAttribute("cx", String(pt.x));
        dotEl.setAttribute("cy", String(pt.y));
      }
    };

    const applyProgress = (progress) => {
      const p = Math.max(0, Math.min(1, progress));
      document.documentElement.style.setProperty("--scroll-progress", p.toFixed(4));
      updatePath(leftGlowRef.current, leftDotRef.current, p);
      updatePath(rightGlowRef.current, rightDotRef.current, p);

      const membershipEl = document.getElementById("membership");
      if (membershipEl) {
        membershipEl.classList.toggle("membership--circuit-lit", p >= 0.85);
      }
    };

    if (getPrefersReducedMotion()) {
      applyProgress(1);
      return () => {
        document
          .getElementById("membership")
          ?.classList.remove("membership--circuit-lit");
      };
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const docMax = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      applyProgress(window.scrollY / docMax);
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
      document.documentElement.style.removeProperty("--scroll-progress");
      document
        .getElementById("membership")
        ?.classList.remove("membership--circuit-lit");
    };
  }, [pathname]);

  return (
    <div className="scroll-circuit-rails" aria-hidden="true">
      <div className="scroll-circuit-spine scroll-circuit-spine--left">
        <svg
          className="scroll-circuit-spine__svg"
          viewBox="0 0 56 1000"
          preserveAspectRatio="none"
        >
          <path
            d={LEFT_CURVE_PATH}
            fill="none"
            vectorEffect="non-scaling-stroke"
            className="scroll-circuit-spine__track"
          />
          <path
            ref={leftGlowRef}
            d={LEFT_CURVE_PATH}
            fill="none"
            vectorEffect="non-scaling-stroke"
            className="scroll-circuit-spine__glow"
          />
          <circle
            ref={leftDotRef}
            cx="28"
            cy="0"
            r="4.5"
            className="scroll-circuit-spine__node"
          />
        </svg>
      </div>

      <div className="scroll-circuit-spine scroll-circuit-spine--right">
        <svg
          className="scroll-circuit-spine__svg"
          viewBox="0 0 56 1000"
          preserveAspectRatio="none"
        >
          <path
            d={RIGHT_CURVE_PATH}
            fill="none"
            vectorEffect="non-scaling-stroke"
            className="scroll-circuit-spine__track"
          />
          <path
            ref={rightGlowRef}
            d={RIGHT_CURVE_PATH}
            fill="none"
            vectorEffect="non-scaling-stroke"
            className="scroll-circuit-spine__glow"
          />
          <circle
            ref={rightDotRef}
            cx="28"
            cy="0"
            r="4.5"
            className="scroll-circuit-spine__node"
          />
        </svg>
      </div>
    </div>
  );
}
