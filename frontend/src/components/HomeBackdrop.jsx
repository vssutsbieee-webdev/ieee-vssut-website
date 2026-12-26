import { useEffect, useRef } from "react";
import { getPrefersReducedMotion } from "../utils/scrollMotion.js";

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Computes target normalized coordinates (-1..1 around center) for 5
 * scroll-morphing formations so particles glide smoothly between sections.
 */
function buildFormations(count) {
  const wave = new Float32Array(count * 2);
  const orbit = new Float32Array(count * 2);
  const lattice = new Float32Array(count * 2);
  const helix = new Float32Array(count * 2);
  const constellation = new Float32Array(count * 2);

  const cols = Math.max(6, Math.round(Math.sqrt(count * 1.45)));
  const rows = Math.max(4, Math.ceil(count / cols));
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const u = i / Math.max(1, count - 1);
    const i2 = i * 2;

    // 0: Flowing IEEE Signal Wave
    const strand = i % 3;
    const wx = (u * 2 - 1) * 0.94;
    const wy =
      Math.sin(u * Math.PI * 3.5 + strand * 1.3) * 0.34 +
      (strand - 1) * 0.22;
    wave[i2] = wx;
    wave[i2 + 1] = wy;

    // 1: Concentric Orbital Rings
    const ring = i % 4;
    const ringRadius = 0.22 + ring * 0.21;
    const ringAngle = (i / count) * Math.PI * 8 + ring * 0.7;
    orbit[i2] = Math.cos(ringAngle) * ringRadius;
    orbit[i2 + 1] = Math.sin(ringAngle) * ringRadius * 0.78;

    // 2: Circuit Lattice Grid
    const col = i % cols;
    const row = Math.floor(i / cols);
    const lx = ((col / Math.max(1, cols - 1)) * 2 - 1) * 0.86;
    const ly = ((row / Math.max(1, rows - 1)) * 2 - 1) * 0.78;
    const stagger = (row % 2 === 0 ? 1 : -1) * (0.45 / cols);
    lattice[i2] = lx + stagger;
    lattice[i2 + 1] = ly;

    // 3: Golden Spiral Galaxy
    const r = 0.12 + Math.sqrt(u) * 0.82;
    const theta = i * goldenAngle * 2.1;
    helix[i2] = Math.cos(theta) * r;
    helix[i2 + 1] = Math.sin(theta) * r * 0.82;

    // 4: Global Constellation Dome
    const domeAngle = i * goldenAngle;
    const domeR = Math.sqrt((i + 0.5) / count) * 0.9;
    constellation[i2] = Math.cos(domeAngle) * domeR;
    constellation[i2 + 1] = Math.sin(domeAngle) * domeR * 0.85;
  }

  return [wave, orbit, lattice, helix, constellation];
}

export default function HomeBackdrop({ variant = "page" }) {
  const canvasRef = useRef(null);
  const isHero = variant === "hero";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return undefined;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;

    const getSize = () => {
      if (isHero && canvas.parentElement) {
        return {
          w: canvas.parentElement.clientWidth || window.innerWidth || 1200,
          h: canvas.parentElement.clientHeight || 520,
        };
      }
      return {
        w: window.innerWidth || 1200,
        h: window.innerHeight || 800,
      };
    };

    let { w: width, h: height } = getSize();
    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const getParticleCount = (w) => {
      const cores = navigator.hardwareConcurrency || 4;
      if (isHero) {
        if (w < 520 || cores <= 2) return 38;
        if (w < 1024) return 56;
        return 76;
      }
      if (w < 520 || cores <= 2) return 64;
      if (w < 1024) return 96;
      return 132;
    };

    let count = getParticleCount(width);
    let formations = buildFormations(count);
    let seeds = Array.from({ length: count }, (_, i) => ({
      phase: (i * 1.6180339) % (Math.PI * 2),
      speed: 0.45 + ((i * 37) % 100) / 140,
      size: 1.9 + ((i * 53) % 100) / 42,
      tone: i % 3,
    }));

    const isDarkTheme = () =>
      document.documentElement.getAttribute("data-theme") === "dark";

    let dark = isDarkTheme();
    let scrollTarget = 0;
    let scrollSmooth = 0;
    let rafId = 0;
    let reduced = getPrefersReducedMotion();

    const updateScrollTarget = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollTarget = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };

    const resize = () => {
      const next = getSize();
      width = next.w;
      height = next.h;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nextCount = getParticleCount(width);
      if (nextCount !== count) {
        count = nextCount;
        formations = buildFormations(count);
        seeds = Array.from({ length: count }, (_, i) => ({
          phase: (i * 1.6180339) % (Math.PI * 2),
          speed: 0.45 + ((i * 37) % 100) / 140,
          size: 1.9 + ((i * 53) % 100) / 42,
          tone: i % 3,
        }));
      }
      updateScrollTarget();
    };

    const drawFrame = (timeSec) => {
      ctx.clearRect(0, 0, width, height);

      const stageFloat = scrollSmooth * (formations.length - 1);
      const idxA = Math.min(formations.length - 1, Math.floor(stageFloat));
      const idxB = Math.min(formations.length - 1, idxA + 1);
      const blend = smoothstep(stageFloat - idxA);

      const formA = formations[idxA];
      const formB = formations[idxB];

      const halfW = width * 0.48;
      const halfH = height * 0.44;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const driftAmp = width < 520 ? 8 : 14;
      const linkDist = width < 520 ? 92 : 128;
      const linkDistSq = linkDist * linkDist;

      const px = new Float32Array(count);
      const py = new Float32Array(count);

      for (let i = 0; i < count; i++) {
        const i2 = i * 2;
        const s = seeds[i];
        const nx = lerp(formA[i2], formB[i2], blend);
        const ny = lerp(formA[i2 + 1], formB[i2 + 1], blend);

        const floatX = reduced
          ? 0
          : Math.sin(timeSec * s.speed + s.phase) * driftAmp;
        const floatY = reduced
          ? 0
          : Math.cos(timeSec * s.speed * 0.85 + s.phase * 1.3) * driftAmp;

        px[i] = cx + nx * halfW + floatX;
        py[i] = cy + ny * halfH + floatY;
      }

      // Subtle constellation links between nearby particles
      ctx.lineWidth = width < 520 ? 0.8 : 1;
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          const dx = px[i] - px[j];
          const dy = py[i] - py[j];
          const d2 = dx * dx + dy * dy;
          if (d2 < linkDistSq) {
            const strength = 1 - Math.sqrt(d2) / linkDist;
            ctx.strokeStyle = isHero
              ? `rgba(186, 230, 253, ${(strength * 0.24).toFixed(3)})`
              : dark
                ? `rgba(56, 189, 248, ${(strength * 0.25).toFixed(3)})`
                : `rgba(0, 82, 136, ${(strength * 0.26).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(px[i], py[i]);
            ctx.lineTo(px[j], py[j]);
            ctx.stroke();
          }
        }
      }

      // Draw glowing particle cores
      for (let i = 0; i < count; i++) {
        const s = seeds[i];
        const pulse = reduced
          ? 1
          : 0.86 + 0.22 * Math.sin(timeSec * 1.6 + s.phase);
        const radius = s.size * pulse * (width < 520 ? 0.92 : 1.08);

        let fill;
        let halo;
        if (isHero) {
          if (s.tone === 0) {
            fill = "rgba(125, 211, 252, 0.78)";
            halo = "rgba(56, 189, 248, 0.22)";
          } else if (s.tone === 1) {
            fill = "rgba(255, 255, 255, 0.72)";
            halo = "rgba(186, 230, 253, 0.18)";
          } else {
            fill = "rgba(56, 189, 248, 0.68)";
            halo = "rgba(14, 165, 233, 0.16)";
          }
        } else if (dark) {
          if (s.tone === 0) {
            fill = "rgba(56, 189, 248, 0.84)";
            halo = "rgba(56, 189, 248, 0.2)";
          } else if (s.tone === 1) {
            fill = "rgba(125, 211, 252, 0.78)";
            halo = "rgba(125, 211, 252, 0.16)";
          } else {
            fill = "rgba(14, 165, 233, 0.72)";
            halo = "rgba(14, 165, 233, 0.15)";
          }
        } else if (s.tone === 0) {
          fill = "rgba(0, 82, 136, 0.82)";
          halo = "rgba(0, 98, 155, 0.2)";
        } else if (s.tone === 1) {
          fill = "rgba(2, 118, 185, 0.76)";
          halo = "rgba(56, 189, 248, 0.22)";
        } else {
          fill = "rgba(11, 58, 94, 0.72)";
          halo = "rgba(0, 98, 155, 0.16)";
        }

        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px[i], py[i], radius * 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(px[i], py[i], radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      scrollSmooth += (scrollTarget - scrollSmooth) * 0.085;
      drawFrame(now * 0.001);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reduced) {
        scrollSmooth = scrollTarget;
        drawFrame(0);
        return;
      }
      if (!rafId && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      updateScrollTarget();
      if (reduced) {
        scrollSmooth = scrollTarget;
        drawFrame(0);
      }
    };

    const onVisibility = () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        startLoop();
      }
    };

    const themeObserver = new MutationObserver(() => {
      dark = isDarkTheme();
      if (reduced) drawFrame(0);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => {
      reduced = Boolean(mq?.matches);
      if (reduced && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      startLoop();
    };
    mq?.addEventListener?.("change", onMotionChange);

    resize();
    startLoop();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      mq?.removeEventListener?.("change", onMotionChange);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={
        isHero
          ? "home-backdrop-canvas home-backdrop-canvas--hero"
          : "home-backdrop-canvas"
      }
      aria-hidden="true"
    />
  );
}
