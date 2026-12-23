import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, ArrowUpRightIcon } from "./Icons.jsx";

// Coordinates in radians for Burla, Odisha (21.49°N, 83.90°E) and global IEEE hubs
const BURLA_LAT = (21.49 * Math.PI) / 180;
const BURLA_LON = (83.9 * Math.PI) / 180;

const GLOBAL_HUBS = [
  [40.71, -74.0], // Piscataway / NY (IEEE HQ)
  [51.5, -0.12], // London
  [35.67, 139.65], // Tokyo
  [-6.2, 106.84], // Jakarta (YESIST12)
  [1.35, 103.82], // Singapore
  [12.97, 77.59], // Bengaluru
].map(([lat, lon]) => [(lat * Math.PI) / 180, (lon * Math.PI) / 180]);

function latLonToVec(lat, lon) {
  const cosLat = Math.cos(lat);
  return [
    cosLat * Math.sin(lon),
    Math.sin(lat),
    cosLat * Math.cos(lon),
  ];
}

function buildFibonacciSphere(count = 300) {
  const pts = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;
    pts.push([Math.cos(theta) * radius, y, Math.sin(theta) * radius]);
  }
  return pts;
}

function rotatePoint([x, y, z], rotY, rotX) {
  // Rotate around Y
  const cy = Math.cos(rotY);
  const sy = Math.sin(rotY);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  // Rotate around X
  const cx = Math.cos(rotX);
  const sx = Math.sin(rotX);
  const y2 = y * cx - z1 * sx;
  const z2 = y * sx + z1 * cx;
  return [x1, y2, z2];
}

function IeeeGlobeCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;

    const spherePoints = buildFibonacciSphere(310);
    const burlaVec = latLonToVec(BURLA_LAT, BURLA_LON);
    const hubVecs = GLOBAL_HUBS.map(([la, lo]) => latLonToVec(la, lo));

    let rotY = -BURLA_LON + 0.35;
    let rotX = 0.28;
    let targetTiltX = 0.28;
    let dragVelocity = 0;
    let isDragging = false;
    let lastX = 0;
    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width || 420;
      height = rect.height || 420;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onPointerDown = (e) => {
      isDragging = true;
      lastX = e.clientX;
      canvas.style.cursor = "grabbing";
    };
    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 0.45;
      targetTiltX = 0.28 + ny;
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      rotY += dx * 0.008;
      dragVelocity = dx * 0.003;
    };
    const onPointerUp = () => {
      isDragging = false;
      canvas.style.cursor = "grab";
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const draw = (time) => {
      if (!prefersReduced) {
        if (!isDragging) {
          rotY += 0.0032 + dragVelocity;
          dragVelocity *= 0.94;
        }
        rotX += (targetTiltX - rotX) * 0.06;
      }

      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const R = Math.min(width, height) * 0.39;

      // Ambient outer glow
      const glow = ctx.createRadialGradient(cx, cy, R * 0.25, cx, cy, R * 1.32);
      glow.addColorStop(0, "rgba(0, 98, 155, 0.32)");
      glow.addColorStop(0.65, "rgba(101, 193, 250, 0.12)");
      glow.addColorStop(1, "rgba(8, 40, 64, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.32, 0, Math.PI * 2);
      ctx.fill();

      // Subtle globe rim
      ctx.strokeStyle = "rgba(157, 218, 252, 0.22)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating Fibonacci lattice points
      for (let i = 0; i < spherePoints.length; i += 1) {
        const [rx, ry, rz] = rotatePoint(spherePoints[i], rotY, rotX);
        const depth = (rz + 1) / 2; // 0 (back) -> 1 (front)
        const px = cx + rx * R;
        const py = cy - ry * R;
        const alpha = 0.1 + depth * 0.72;
        const dotR = 1 + depth * 1.55;
        ctx.fillStyle =
          depth > 0.65
            ? `rgba(157, 218, 252, ${alpha.toFixed(3)})`
            : `rgba(101, 193, 250, ${(alpha * 0.75).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, dotR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Network arcs from Burla to global hubs
      const bRot = rotatePoint(burlaVec, rotY, rotX);
      const bx = cx + bRot[0] * R;
      const by = cy - bRot[1] * R;

      hubVecs.forEach((hub) => {
        const hRot = rotatePoint(hub, rotY, rotX);
        if (bRot[2] < -0.15 && hRot[2] < -0.15) return;
        const hx = cx + hRot[0] * R;
        const hy = cy - hRot[1] * R;
        const mx = (bx + hx) / 2;
        const my = (by + hy) / 2;
        // Pull midpoint outward for arched connection
        const dx = mx - cx;
        const dy = my - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const lift = R * 0.28;
        const cpx = mx + (dx / dist) * lift;
        const cpy = my + (dy / dist) * lift;

        const avgDepth = Math.max(0.12, ((bRot[2] + hRot[2]) / 2 + 1) / 2);
        ctx.strokeStyle = `rgba(101, 193, 250, ${(avgDepth * 0.42).toFixed(3)})`;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(cpx, cpy, hx, hy);
        ctx.stroke();

        if (hRot[2] > 0) {
          ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
          ctx.beginPath();
          ctx.arc(hx, hy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Pulsing Burla beacon when facing front
      if (bRot[2] > -0.1) {
        const pulse = prefersReduced ? 0.5 : (Math.sin(time * 0.004) + 1) / 2;
        ctx.strokeStyle = `rgba(101, 193, 250, ${(0.85 - pulse * 0.6).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(bx, by, 6 + pulse * 10, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(bx, by, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = "700 10.5px Inter, system-ui, sans-serif";
        ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
        ctx.fillText("BURLA · VSSUT", bx + 10, by + 3);
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="intro-hero__canvas"
      aria-label="Interactive 3D IEEE global network globe centered on Burla, Odisha"
    />
  );
}

export default function IntroHero3D({
  eventsCount = 0,
  societiesCount = 6,
  membersCount = 0,
}) {
  return (
    <section className="intro-hero" aria-labelledby="intro-hero-heading">
      <div className="intro-hero__grid-bg" aria-hidden="true" />
      <div className="container intro-hero__inner">
        <div className="intro-hero__copy">
          <span className="intro-hero__pill">
            IEEE STUDENT BRANCH · VSSUT BURLA
          </span>
          <h1 id="intro-hero-heading" className="intro-hero__title">
            Engineering tomorrow, <span>together</span>
          </h1>
          <p className="intro-hero__subtitle">
            A student-led technical community at Veer Surendra Sai University of
            Technology connecting classroom theory with hands-on research,
            hackathons, and the global IEEE network.
          </p>

          <div className="intro-hero__actions">
            <Link to="/events" className="btn btn--white">
              Explore Events
              <ArrowRightIcon size={15} />
            </Link>
            <a
              href="https://www.ieee.org/membership/join/index.html"
              target="_blank"
              rel="noreferrer"
              className="btn btn--outline-light"
            >
              Join IEEE
              <ArrowUpRightIcon size={15} />
            </a>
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
              <strong>{membersCount > 0 ? `${membersCount}+` : "2026–27"}</strong>
              <span>{membersCount > 0 ? "EC & Leads" : "Active Session"}</span>
            </div>
          </div>
        </div>

        <div className="intro-hero__visual">
          <IeeeGlobeCanvas />
          <div className="intro-hero__badge">
            <span>21.49°N, 83.90°E</span>
            <strong>VSSUT Burla · Region 10</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
