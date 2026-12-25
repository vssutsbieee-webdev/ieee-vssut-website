import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { getPrefersReducedMotion } from "../utils/scrollMotion.js";

// Continuous smooth IEEE signal wave across 0..1000 width
const SIGNAL_WAVE_PATH =
  "M 0 12 C 30 2, 60 22, 90 12 C 120 2, 150 22, 180 12 L 220 12 L 235 4 L 250 20 L 265 12 L 310 12 C 340 2, 370 22, 400 12 C 430 2, 460 22, 490 12 L 540 12 L 555 3 L 570 21 L 585 12 L 630 12 C 660 2, 690 22, 720 12 C 750 2, 780 22, 810 12 L 855 12 L 870 4 L 885 20 L 900 12 C 935 4, 968 20, 1000 12";

/**
 * Creative IEEE signal waveform bar that draws from left to right along the
 * top edge as the user scrolls through any page, without overlapping content.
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
        viewBox="0 0 1000 24"
        preserveAspectRatio="none"
      >
        <path
          d={SIGNAL_WAVE_PATH}
          fill="none"
          vectorEffect="non-scaling-stroke"
          className="scroll-circuit-spine__track"
        />
        <path
          ref={glowRef}
          d={SIGNAL_WAVE_PATH}
          fill="none"
          vectorEffect="non-scaling-stroke"
          className="scroll-circuit-spine__glow"
        />
        <circle
          ref={dotRef}
          cx="0"
          cy="12"
          r="3.8"
          className="scroll-circuit-spine__node"
        />
      </svg>
    </div>
  );
}
