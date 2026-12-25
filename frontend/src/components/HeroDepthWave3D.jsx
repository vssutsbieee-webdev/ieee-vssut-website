import { useEffect, useRef, useState } from "react";
import HeroWaveCanvas from "./HeroWaveCanvas.jsx";
import { hasWebGLSupport, useReducedMotion } from "../utils/scrollMotion.js";

/**
 * Lazy Three.js wireframe wave behind the homepage Hero.
 * - Pauses off-screen via IntersectionObserver
 * - Caps DPR (1.5 on mobile, 2 on desktop)
 * - Falls back to 2D HeroWaveCanvas if WebGL is unavailable or reduced motion is enabled
 */
export default function HeroDepthWave3D({ scrollProgressRef }) {
  const hostRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [fallback2D, setFallback2D] = useState(() => !hasWebGLSupport());

  useEffect(() => {
    if (reducedMotion || fallback2D) return undefined;
    const host = hostRef.current;
    if (!host) return undefined;

    let cancelled = false;
    let rafId = 0;
    let observer = null;
    let renderer = null;
    let cleanupResize = null;

    import("three")
      .then((THREE) => {
        if (cancelled || !hostRef.current) return;

        const isMobile = window.innerWidth < 640;
        const w = host.clientWidth || 1200;
        const h = host.clientHeight || 520;

        try {
          renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: !isMobile,
            powerPreference: "high-performance",
          });
        } catch {
          setFallback2D(true);
          return;
        }

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
        renderer.setSize(w, h);
        renderer.domElement.className = "hero__wave-3d-canvas";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(48, w / Math.max(1, h), 0.1, 100);
        camera.position.set(0, 1.8, 7.5);
        camera.lookAt(0, 0, 0);

        const segX = isMobile ? 28 : 48;
        const segY = isMobile ? 14 : 24;
        const geometry = new THREE.PlaneGeometry(18, 10, segX, segY);
        geometry.rotateX(-Math.PI / 2.35);

        const basePos = geometry.attributes.position.array.slice();
        const material = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          wireframe: true,
          transparent: true,
          opacity: isMobile ? 0.16 : 0.22,
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.y = -0.7;
        scene.add(mesh);

        let visible = true;
        observer = new IntersectionObserver(
          (entries) => {
            visible = entries.some((e) => e.isIntersecting);
          },
          { threshold: 0.02 }
        );
        observer.observe(host);

        const onResize = () => {
          if (!hostRef.current || !renderer) return;
          const nw = hostRef.current.clientWidth || 1200;
          const nh = hostRef.current.clientHeight || 520;
          camera.aspect = nw / Math.max(1, nh);
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        };
        window.addEventListener("resize", onResize, { passive: true });
        cleanupResize = () => window.removeEventListener("resize", onResize);

        let t = 0;
        const tick = () => {
          if (cancelled) return;
          if (visible) {
            t += isMobile ? 0.012 : 0.018;
            const pos = geometry.attributes.position;
            for (let i = 0; i < pos.count; i += 1) {
              const bx = basePos[i * 3];
              const bz = basePos[i * 3 + 2];
              const wave =
                Math.sin(bx * 0.45 + t) * 0.35 +
                Math.cos(bz * 0.55 - t * 0.8) * 0.25;
              pos.setY(i, basePos[i * 3 + 1] + wave);
            }
            pos.needsUpdate = true;

            const scrollExit = scrollProgressRef?.current ?? 0;
            camera.position.z = 7.5 - scrollExit * 4.2;
            camera.position.y = 1.8 - scrollExit * 0.7;
            mesh.rotation.z = scrollExit * 0.08;
            renderer.render(scene, camera);
          }
          rafId = window.requestAnimationFrame(tick);
        };
        rafId = window.requestAnimationFrame(tick);
      })
      .catch(() => {
        if (!cancelled) setFallback2D(true);
      });

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
      if (cleanupResize) cleanupResize();
      if (renderer) {
        renderer.dispose();
        renderer.domElement?.remove();
      }
    };
  }, [reducedMotion, fallback2D, scrollProgressRef]);

  if (reducedMotion || fallback2D) {
    return <HeroWaveCanvas />;
  }

  return <div ref={hostRef} className="hero__wave-3d" aria-hidden="true" />;
}
