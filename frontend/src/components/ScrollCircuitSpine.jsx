import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { getPrefersReducedMotion } from "../utils/scrollMotion.js";

const SWEEP_CURVE_PATH =
  "M 28 0 C 320 90, 975 110, 965 215 C 955 320, 45 340, 35 455 C 25 570, 960 595, 965 710 C 970 825, 65 860, 45 940 C 35 975, 480 990, 972 1000";

/**
 * Single glowing curvy IEEE line that weaves from left to right across the
 * viewport as the user scrolls through any page, without disturbing content.
 */
export default function ScrollCircuitSpine() {
  const { pathname } = useLocation();
  const glowRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const applyProgress = (progress) => {
      const p = Math.max(0, Math.min(1, progress));
      document.documentElement.style.setProperty("--scroll-progress", p.toFixed(4));

      const pathEl = glowRef.current;
      const dotEl = dotRef.current;
      if (pathEl) {
        const len = pathEl.getTotalLength?.() || 1000;
        pathEl.style.strokeDasharray = `${len}`;
        pathEl.style.strokeDashoffset = `${len * (1 - p)}`;

        if (dotEl && pathEl.getPointAtLength) {
          const pt = pathEl.getPointAtLength(len * p);
          dotEl.setAttribute("cx", String(pt.x));
          dotEl.setAttribute("cy", String(pt.y));
        }
      }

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
    <div className="scroll-circuit-sweep" aria-hidden="true">
      <svg
        className="scroll-circuit-spine__svg"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
      >
        <path
          d={SWEEP_CURVE_PATH}
          fill="none"
          vectorEffect="non-scaling-stroke"
          className="scroll-circuit-spine__track"
        />
        <path
          ref={glowRef}
          d={SWEEP_CURVE_PATH}
          fill="none"
          vectorEffect="non-scaling-stroke"
          className="scroll-circuit-spine__glow"
        />
        <circle
          ref={dotRef}
          cx="28"
          cy="0"
          r="5"
          className="scroll-circuit-spine__node"
        />
      </svg>
    </div>
  );
}
