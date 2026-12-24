import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, ArrowUpRightIcon } from "./Icons.jsx";

const BURLA_COORDS = [21.49, 83.9]; // Burla, Odisha

const GLOBAL_HUBS = [
  [40.71, -74.0], // IEEE HQ (New Jersey / NY)
  [51.5, -0.12], // London
  [35.67, 139.65], // Tokyo
  [-6.2, 106.84], // Jakarta
  [1.35, 103.82], // Singapore
  [12.97, 77.59], // Bengaluru
];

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
    if (/^https?:/i.test(link) && typeof window !== "undefined") {
      try {
        const parsedUrl = new URL(link);
        if (parsedUrl.origin === window.location.origin) {
          return {
            kind: "internal",
            href: `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`,
          };
        }
      } catch {
        // Fallback to external link
      }
    }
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

  return (
    <a
      href={parsed.href}
      target={parsed.kind === "external" ? "_blank" : undefined}
      rel={parsed.kind === "external" ? "noreferrer" : undefined}
      className={className}
    >
      {text}
      {children}
    </a>
  );
}

function latLonToThreeVec(THREE, latDeg, lonDeg, radius = 1) {
  const phi = ((90 - latDeg) * Math.PI) / 180;
  const theta = ((lonDeg + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export function SatelliteGlobe3D({ onDragChange }) {
  const hostRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return undefined;

    let disposed = false;
    let rafId = 0;
    let cleanup = null;

    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;

    import("three")
      .then((THREE) => {
        if (disposed) return;

        let renderer;
        try {
          renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          });
        } catch {
          setWebglFailed(true);
          return;
        }

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        container.innerHTML = "";
        container.appendChild(renderer.domElement);
        renderer.domElement.className = "intro-hero__webgl";

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
        camera.position.set(0, 0, 3.95);

        scene.add(new THREE.AmbientLight(0xdbeafe, 1.35));
        const sunLight = new THREE.DirectionalLight(0xffffff, 1.8);
        sunLight.position.set(4, 2.5, 4);
        scene.add(sunLight);
        const rimLight = new THREE.DirectionalLight(0x65c1fa, 0.9);
        rimLight.position.set(-4, -1.5, -3);
        scene.add(rimLight);

        const globeGroup = new THREE.Group();
        globeGroup.rotation.y = 3.03;
        globeGroup.rotation.x = 0.2;
        scene.add(globeGroup);

        const textureLoader = new THREE.TextureLoader();
        const earthTexture = textureLoader.load("/images/earth-satellite.jpg");
        earthTexture.colorSpace = THREE.SRGBColorSpace;

        const earthGeo = new THREE.SphereGeometry(1, 64, 64);
        const earthMat = new THREE.MeshPhongMaterial({
          map: earthTexture,
          specular: new THREE.Color(0x1f5f8b),
          shininess: 14,
        });
        globeGroup.add(new THREE.Mesh(earthGeo, earthMat));

        const atmoGeo = new THREE.SphereGeometry(1.045, 48, 48);
        const atmoMat = new THREE.MeshBasicMaterial({
          color: 0x65c1fa,
          transparent: true,
          opacity: 0.14,
          side: THREE.BackSide,
        });
        globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

        const burlaPos = latLonToThreeVec(
          THREE,
          BURLA_COORDS[0],
          BURLA_COORDS[1],
          1.012
        );
        const pinMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.022, 16, 16),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        pinMesh.position.copy(burlaPos);
        globeGroup.add(pinMesh);

        const ringGeo = new THREE.RingGeometry(0.032, 0.048, 32);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x65c1fa,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.position.copy(burlaPos.clone().multiplyScalar(1.003));
        ringMesh.lookAt(burlaPos.clone().multiplyScalar(2));
        globeGroup.add(ringMesh);

        GLOBAL_HUBS.forEach(([lat, lon]) => {
          const endPos = latLonToThreeVec(THREE, lat, lon, 1.01);
          const mid = burlaPos.clone().add(endPos).multiplyScalar(0.5);
          const dist = burlaPos.distanceTo(endPos);
          mid.normalize().multiplyScalar(1 + Math.min(0.45, dist * 0.28));

          const curve = new THREE.QuadraticBezierCurve3(burlaPos, mid, endPos);
          const arcGeo = new THREE.BufferGeometry().setFromPoints(
            curve.getPoints(44)
          );
          const arcMat = new THREE.LineBasicMaterial({
            color: 0x9ddafc,
            transparent: true,
            opacity: 0.68,
          });
          globeGroup.add(new THREE.Line(arcGeo, arcMat));

          const hubDot = new THREE.Mesh(
            new THREE.SphereGeometry(0.014, 10, 10),
            new THREE.MeshBasicMaterial({ color: 0x9ddafc })
          );
          hubDot.position.copy(endPos);
          globeGroup.add(hubDot);
        });

        const resize = () => {
          const w = container.clientWidth || 420;
          const h = container.clientHeight || 420;
          camera.aspect = w / Math.max(1, h);
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(container);

        let isDragging = false;
        let lastX = 0;
        let lastY = 0;
        let velX = 0;
        let velY = 0;

        const onPointerDown = (e) => {
          isDragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
          container.style.cursor = "grabbing";
          onDragChange?.(true);
        };
        const onPointerMove = (e) => {
          if (!isDragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          lastX = e.clientX;
          lastY = e.clientY;
          velY = dx * 0.006;
          velX = dy * 0.004;
          globeGroup.rotation.y += velY;
          globeGroup.rotation.x = Math.max(
            -0.7,
            Math.min(0.85, globeGroup.rotation.x + velX)
          );
        };
        const onPointerUp = () => {
          if (!isDragging) return;
          isDragging = false;
          container.style.cursor = "grab";
          onDragChange?.(false);
        };

        container.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", onPointerUp);
        window.addEventListener("pointercancel", onPointerUp);

        const animate = (time) => {
          if (disposed) return;
          if (!prefersReduced) {
            if (!isDragging) {
              globeGroup.rotation.y += 0.0022 + velY;
              velY *= 0.94;
              velX *= 0.94;
            }
            const pulse = 1 + (Math.sin(time * 0.005) + 1) * 0.35;
            ringMesh.scale.set(pulse, pulse, 1);
            ringMat.opacity = Math.max(0.15, 0.95 - (pulse - 1) * 0.8);
          }
          renderer.render(scene, camera);
          if (!prefersReduced) {
            rafId = requestAnimationFrame(animate);
          }
        };

        rafId = requestAnimationFrame(animate);

        cleanup = () => {
          cancelAnimationFrame(rafId);
          ro.disconnect();
          container.removeEventListener("pointerdown", onPointerDown);
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerup", onPointerUp);
          window.removeEventListener("pointercancel", onPointerUp);
          earthGeo.dispose();
          earthMat.dispose();
          earthTexture.dispose();
          atmoGeo.dispose();
          atmoMat.dispose();
          renderer.dispose();
        };
      })
      .catch(() => {
        if (!disposed) setWebglFailed(true);
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (cleanup) cleanup();
    };
  }, [onDragChange]);

  if (webglFailed) {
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
    <div
      ref={hostRef}
      className="intro-hero__canvas"
      role="img"
      aria-label="Interactive 3D satellite Earth globe showing IEEE VSSUT Burla and global IEEE hubs"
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
          <SatelliteGlobe3D onDragChange={onInteractChange} />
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
