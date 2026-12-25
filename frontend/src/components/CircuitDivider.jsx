import { useEffect, useRef, useState } from "react";

export default function CircuitDivider() {
  const ref = useRef(null);
  const [drawn, setDrawn] = useState(() => {
    if (typeof window === "undefined") return true;
    return (
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false
    );
  });

  useEffect(() => {
    if (drawn || !ref.current) return undefined;
    const el = ref.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [drawn]);

  return (
    <div
      ref={ref}
      className={`circuit-divider ${drawn ? "is-drawn" : ""}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 28"
        preserveAspectRatio="none"
        className="circuit-divider__svg"
      >
        <path
          d="M0 14 H380 L398 4 H600 L618 24 H820 L838 14 H1200"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="circuit-divider__path"
        />
        <circle cx="398" cy="4" r="3" fill="currentColor" />
        <circle cx="618" cy="24" r="3" fill="currentColor" />
        <circle cx="838" cy="14" r="3" fill="currentColor" />
      </svg>
    </div>
  );
}
