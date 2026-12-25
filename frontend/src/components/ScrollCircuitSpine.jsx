import { useEffect, useRef } from "react";
import { getPrefersReducedMotion } from "../utils/scrollMotion.js";

/**
 * Single glowing IEEE blue circuit line that travels down the homepage
 * as the user scrolls, reverses when scrolling back up, and lights up
 * the Membership CTA button at the end of the story.
 */
export default function ScrollCircuitSpine() {
  const pathRef = useRef(null);
  const pulseRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const applyProgress = (progress) => {
      const p = Math.max(0, Math.min(1, progress));
      document.documentElement.style.setProperty("--scroll-progress", p.toFixed(4));

      if (pathRef.current) {
        const len = pathRef.current.getTotalLength?.() || 1000;
        pathRef.current.style.strokeDasharray = `${len}`;
        pathRef.current.style.strokeDashoffset = `${len * (1 - p)}`;
      }
      if (pulseRef.current) {
        pulseRef.current.style.top = `${(p * 100).toFixed(2)}%`;
      }

      const membershipEl = document.getElementById("membership");
      if (membershipEl) {
        membershipEl.classList.toggle("membership--circuit-lit", p >= 0.85);
      }
    };

    if (getPrefersReducedMotion()) {
      applyProgress(1);
      return () => {
        document.getElementById("membership")?.classList.remove("membership--circuit-lit");
      };
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const membershipEl = document.getElementById("membership");
      const targetEnd = membershipEl
        ? membershipEl.offsetTop + membershipEl.offsetHeight - window.innerHeight * 0.75
        : document.documentElement.scrollHeight - window.innerHeight;
      const maxScroll = Math.max(1, targetEnd);
      applyProgress(window.scrollY / maxScroll);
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
      document.getElementById("membership")?.classList.remove("membership--circuit-lit");
    };
  }, []);

  return (
    <div className="scroll-circuit-spine" aria-hidden="true">
      <svg
        className="scroll-circuit-spine__svg"
        viewBox="0 0 24 1000"
        preserveAspectRatio="none"
      >
        <path
          d="M12 0 V1000"
          fill="none"
          vectorEffect="non-scaling-stroke"
          className="scroll-circuit-spine__track"
        />
        <path
          ref={pathRef}
          d="M12 0 V1000"
          fill="none"
          vectorEffect="non-scaling-stroke"
          className="scroll-circuit-spine__glow"
        />
      </svg>
      <span ref={pulseRef} className="scroll-circuit-spine__pulse" />
    </div>
  );
}
