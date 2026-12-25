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
  const spineRef = useRef(null);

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
      if (pulseRef.current && pathRef.current?.getPointAtLength) {
        const len = pathRef.current.getTotalLength() || 1000;
        const pt = pathRef.current.getPointAtLength(len * p);
        pulseRef.current.setAttribute("cx", String(pt.x));
        pulseRef.current.setAttribute("cy", String(pt.y));
      }

      const membershipEl = document.getElementById("membership");
      if (membershipEl) {
        membershipEl.classList.toggle("membership--circuit-lit", p >= 0.86);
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
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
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
    <div ref={spineRef} className="scroll-circuit-spine" aria-hidden="true">
      <svg
        className="scroll-circuit-spine__svg"
        viewBox="0 0 48 1000"
        preserveAspectRatio="none"
      >
        <path
          d="M24 0 V140 L36 165 V320 L14 345 V520 L36 545 V720 L14 745 V900 L24 925 V1000"
          fill="none"
          className="scroll-circuit-spine__track"
        />
        <path
          ref={pathRef}
          d="M24 0 V140 L36 165 V320 L14 345 V520 L36 545 V720 L14 745 V900 L24 925 V1000"
          fill="none"
          className="scroll-circuit-spine__glow"
        />
        <circle ref={pulseRef} cx="24" cy="0" r="4.5" className="scroll-circuit-spine__node" />
      </svg>
    </div>
  );
}
