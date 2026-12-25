import { useEffect, useRef } from "react";

/**
 * Subtle wireframe wave canvas behind the homepage hero.
 * Pauses off-screen via IntersectionObserver, caps DPR at 2,
 * disposes animation frame on unmount, and respects reduced-motion.
 */
export default function HeroWaveCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;
    const isSmallPhone = window.innerWidth < 640;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let rafId = 0;
    let visible = true;
    let phase = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 1200;
      const h = canvas.clientHeight || 520;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      const w = canvas.clientWidth || 1200;
      const h = canvas.clientHeight || 520;
      ctx.clearRect(0, 0, w, h);

      const lines = isSmallPhone ? 4 : 7;
      for (let i = 0; i < lines; i += 1) {
        ctx.beginPath();
        const yBase = h * (0.35 + i * 0.085);
        const amp = 14 + i * 3;
        ctx.strokeStyle = `rgba(101, 193, 250, ${0.08 + i * 0.022})`;
        ctx.lineWidth = 1;
        for (let x = 0; x <= w; x += 28) {
          const y =
            yBase +
            Math.sin(x * 0.0055 + phase + i * 0.55) * amp +
            Math.cos(x * 0.0025 - phase * 0.6) * 8;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    resize();
    drawFrame();

    if (prefersReduced || isSmallPhone) {
      window.addEventListener("resize", resize);
      return () => {
        window.removeEventListener("resize", resize);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const tick = () => {
      if (visible) {
        phase += 0.015;
        drawFrame();
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    window.addEventListener("resize", resize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="hero__wave-canvas" aria-hidden="true" />;
}
