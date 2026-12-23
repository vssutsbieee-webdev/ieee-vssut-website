import { useEffect, useRef, useState } from "react";
import createGlobe from "cobe";
import { Link } from "react-router-dom";
import { ArrowRightIcon, ArrowUpRightIcon } from "./Icons.jsx";

// Burla, Odisha (VSSUT) and global IEEE hub coordinates [lat, lon] in degrees
const BURLA = [21.49, 83.9];
const GLOBAL_HUBS = [
  [40.71, -74.0], // Piscataway / NY (IEEE HQ)
  [51.5, -0.12], // London
  [35.67, 139.65], // Tokyo
  [-6.2, 106.84], // Jakarta
  [1.35, 103.82], // Singapore
  [12.97, 77.59], // Bengaluru
];

// Align initial longitude so India / Burla faces the viewer
const BURLA_PHI = -((BURLA[1] * Math.PI) / 180) + Math.PI * 0.52;
const INITIAL_THETA = 0.28;

export const DEFAULT_INTRO_HERO = {
  enabled: true,
  pill: "IEEE STUDENT BRANCH · VSSUT BURLA",
  title: "Engineering tomorrow,",
  titleHighlight: "together",
  subtitle:
    "A student-led technical community at Veer Surendra Sai University of Technology connecting classroom theory with hands-on research, hackathons, and the global IEEE network.",
  primaryCtaLabel: "Explore Events",
  primaryCtaLink: "/events",
  secondaryCtaLabel: "Join IEEE",
  secondaryCtaLink: "https://www.ieee.org/membership/join/index.html",
  badgeCoord: "21.49°N, 83.90°E",
  badgeLabel: "VSSUT Burla · Region 10",
};

export function normalizeHeroHref(rawLink) {
  const link = String(rawLink || "").trim();
  if (!link) return { kind: "none", href: "" };
  if (link.startsWith("#")) return { kind: "hash", href: link };
  if (link.startsWith("/")) return { kind: "internal", href: link };
  if (/^(https?:|mailto:|tel:)/i.test(link)) {
    return {
      kind: /^https?:/i.test(link) ? "external" : "protocol",
      href: link,
    };
  }
  if (/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(link)) {
    return { kind: "external", href: `https://${link}` };
  }
  return { kind: "internal", href: `/${link.replace(/^\/+/, "")}` };
}

export function HeroCtaButton({ label, link, className, children }) {
  const text = String(label || "").trim();
  const parsed = normalizeHeroHref(link);
  if (!text || parsed.kind === "none") return null;

  if (parsed.kind === "hash") {
    const id = parsed.href.slice(1);
    return (
      <a
        href={parsed.href}
        className={className}
        onClick={(e) => {
          const target = id ? document.getElementById(id) : null;
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: "smooth" });
          }
        }}
      >
        {text}
        {children}
      </a>
    );
  }

  if (parsed.kind === "internal") {
    return (
      <Link to={parsed.href} className={className}>
        {text}
        {children}
      </Link>
    );
  }

  if (parsed.kind === "protocol") {
    return (
      <a href={parsed.href} className={className}>
        {text}
        {children}
      </a>
    );
  }

  return (
    <a
      href={parsed.href}
      target="_blank"
      rel="noreferrer"
      className={className}
    >
      {text}
      {children}
    </a>
  );
}

function RealEarthGlobe({ onDragChange }) {
  const canvasRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;

    let phi = BURLA_PHI;
    let theta = INITIAL_THETA;
    let targetTheta = INITIAL_THETA;
    let velocity = 0;
    let isDragging = false;
    let pointerX = 0;
    let rafId = 0;
    let globe = null;

    const getSize = () => {
      const rect = canvas.getBoundingClientRect();
      return Math.max(220, Math.round(Math.min(rect.width || 420, 520)));
    };

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let currentSize = getSize();

    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: dpr,
        width: currentSize * dpr,
        height: currentSize * dpr,
        phi,
        theta,
        dark: 1,
        diffuse: 1.45,
        scale: 1.04,
        mapSamples: 18000,
        mapBrightness: 7.5,
        mapBaseBrightness: 0.08,
        baseColor: [0.05, 0.22, 0.38],
        markerColor: [0.42, 0.85, 1.0],
        glowColor: [0.16, 0.56, 0.86],
        arcColor: [0.38, 0.82, 1.0],
        arcWidth: 0.55,
        arcHeight: 0.32,
        markerElevation: 0.02,
        markers: [
          { location: BURLA, size: 0.095, color: [1, 1, 1], id: "burla" },
          ...GLOBAL_HUBS.map((location, i) => ({
            location,
            size: 0.042,
            color: [0.4, 0.82, 1],
            id: `hub-${i}`,
          })),
        ],
        arcs: GLOBAL_HUBS.map((to, i) => ({
          from: BURLA,
          to,
          id: `arc-${i}`,
        })),
      });
    } catch {
      setFallback(true);
      return undefined;
    }

    const resize = () => {
      if (!globe) return;
      const next = getSize();
      if (Math.abs(next - currentSize) < 4) return;
      currentSize = next;
      globe.update({
        width: currentSize * dpr,
        height: currentSize * dpr,
      });
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onPointerDown = (e) => {
      isDragging = true;
      pointerX = e.clientX;
      canvas.style.cursor = "grabbing";
      onDragChange?.(true);
    };

    const onPointerMove = (e) => {
      if (isDragging) {
        const dx = e.clientX - pointerX;
        pointerX = e.clientX;
        phi += dx * 0.0085;
        velocity = dx * 0.0028;
      }
      const rect = canvas.getBoundingClientRect();
      if (rect.height > 0 && e.clientY >= rect.top && e.clientY <= rect.bottom) {
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35;
        targetTheta = INITIAL_THETA + ny;
      }
    };

    const onPointerUp = () => {
      if (!isDragging) return;
      isDragging = false;
      canvas.style.cursor = "grab";
      onDragChange?.(false);
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    const renderFrame = () => {
      if (!prefersReduced) {
        if (!isDragging) {
          phi += 0.0038 + velocity;
          velocity *= 0.94;
        }
        theta += (targetTheta - theta) * 0.06;
      }
      globe?.update({ phi, theta });
      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    if (prefersReduced) {
      globe.update({ phi, theta });
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      globe?.destroy();
    };
  }, [onDragChange]);

  if (fallback) {
    return (
      <div
        className="intro-hero__globe-fallback"
        role="img"
        aria-label="Global IEEE network centered on VSSUT Burla"
      >
        <span>VSSUT · Region 10</span>
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className="intro-hero__canvas"
      aria-label="Interactive real 3D Earth globe showing IEEE VSSUT Burla and global IEEE hubs"
    />
  );
}

export default function IntroHero3D({
  config,
  eventsCount = 0,
  societiesCount = 6,
  membersCount = 0,
  onInteractChange,
  embedded = false,
}) {
  const hero = { ...DEFAULT_INTRO_HERO, ...(config || {}) };
  const primaryParsed = normalizeHeroHref(hero.primaryCtaLink);
  const secondaryParsed = normalizeHeroHref(hero.secondaryCtaLink);

  const content = (
    <>
      <div className="intro-hero__grid-bg" aria-hidden="true" />
      <div className="container intro-hero__inner">
        <div className="intro-hero__copy">
          {hero.pill && <span className="intro-hero__pill">{hero.pill}</span>}
          <h1 id="hero-heading" className="intro-hero__title">
            {hero.title}{" "}
            {hero.titleHighlight && <span>{hero.titleHighlight}</span>}
          </h1>
          {hero.subtitle && (
            <p className="intro-hero__subtitle">{hero.subtitle}</p>
          )}

          <div className="intro-hero__actions">
            <HeroCtaButton
              label={hero.primaryCtaLabel}
              link={hero.primaryCtaLink}
              className="btn btn--white"
            >
              {primaryParsed.kind === "external" ? (
                <ArrowUpRightIcon size={15} />
              ) : (
                <ArrowRightIcon size={15} />
              )}
            </HeroCtaButton>
            <HeroCtaButton
              label={hero.secondaryCtaLabel}
              link={hero.secondaryCtaLink}
              className="btn btn--outline-light"
            >
              {secondaryParsed.kind === "external" ? (
                <ArrowUpRightIcon size={15} />
              ) : (
                <ArrowRightIcon size={15} />
              )}
            </HeroCtaButton>
          </div>

          <div className="intro-hero__stats" aria-label="Branch highlights">
            <div className="intro-hero__stat">
              <strong>{societiesCount || 6}</strong>
              <span>Societies &amp; WIE AG</span>
            </div>
            <div className="intro-hero__stat">
              <strong>{eventsCount}</strong>
              <span>Branch Events</span>
            </div>
            <div className="intro-hero__stat">
              <strong>
                {membersCount > 0 ? `${membersCount}+` : "2026–27"}
              </strong>
              <span>{membersCount > 0 ? "EC & Leads" : "Active Session"}</span>
            </div>
          </div>
        </div>

        <div className="intro-hero__visual">
          <RealEarthGlobe onDragChange={onInteractChange} />
          {(hero.badgeCoord || hero.badgeLabel) && (
            <div className="intro-hero__badge">
              {hero.badgeCoord && <span>{hero.badgeCoord}</span>}
              {hero.badgeLabel && <strong>{hero.badgeLabel}</strong>}
            </div>
          )}
        </div>
      </div>
    </>
  );

  if (embedded) {
    return <div className="intro-hero intro-hero--slide">{content}</div>;
  }

  return (
    <section className="intro-hero" aria-labelledby="hero-heading">
      {content}
    </section>
  );
}
