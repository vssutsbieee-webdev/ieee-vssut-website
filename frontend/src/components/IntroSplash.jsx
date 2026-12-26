import { useEffect, useRef, useState } from "react";
import { SatelliteGlobe3D } from "./IntroHero3D.jsx";
import { createIntroOrchestra } from "../utils/introAudio.js";
import "./IntroSplash.css";

const LOGO = "/images/ieee-vssut-logo.png";

function runIntro(canvas, globe, logoSrc) {
  const ctx = canvas.getContext("2d");
  const N = window.innerWidth < 700 ? 1400 : 2600;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (v) => { v = clamp(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
  const mix = (a, b, k) => a + (b - a) * k;

  const I = ["11111", "00100", "00100", "00100", "00100", "00100", "11111"];
  const E = ["11111", "10000", "10000", "11110", "10000", "10000", "11111"];
  const word = [];
  [I, E, E, E].forEach((glyph, g) => glyph.forEach((row, y) => [...row].forEach((on, x) => {
    if (on === "1")
      for (const a of [0, 1]) for (const b of [0, 1]) word.push([(g * 6 + x) * 2 + a - 22.5, y * 2 + b - 6.5]);
  })));

  // turn the logo into target points (0..1 across and down)
  const gate = [];
  const img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas");
    c.width = 87;
    c.height = 94;
    const cx = c.getContext("2d", { willReadFrequently: true });
    cx.drawImage(img, 0, 0, 87, 94);
    const d = cx.getImageData(0, 0, 87, 94).data;
    for (let y = 0; y < 94; y++)
      for (let x = 0; x < 87; x++) {
        const i = (y * 87 + x) * 4;
        if (d[i + 3] > 128 && d[i + 2] > d[i] + 40) gate.push([x / 87, y / 94]);
      }
  };
  img.src = logoSrc;

  const dots = Array.from({ length: N }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    const far = 2.6 + Math.random() * 3;
    return { star: [Math.cos(a) * far, Math.sin(a) * far], ball: [r * Math.cos(a), y, r * Math.sin(a)], lag: Math.random() };
  });
  const gold = ["#f7e7b4", "#e8c56a", "#c99a3b", "#fff8e1"];

  let start, frame;
  function draw(now) {
    start ??= now;
    const s = (now - start) / 1000;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const S = Math.min(w * 0.8, h * 0.46, 440), R = S * 0.38, gx = w / 2, gy = h * 0.31;
    const H = Math.min(h * 0.58, w * 0.86), L = H * 0.926, top = h * 0.44 - H / 2;
    const cell = Math.min((w * 0.86) / 46, h * 0.012);
    const rise = ease((s - 4.8) / 1.7);   // 4.8s: globe flies to the crown of the gate
    if (globe) {
      const dy = top + H * 0.07 - gy;
      globe.style.transform = `translateY(${dy * rise}px) scale(${mix(1, (L * 0.075) / R, rise)})`;
      globe.style.opacity = 1 - clamp((s - 6.8) / 0.6);
    }

    // two thin orbit rings around the globe
    const ring = clamp((s - 0.8) / 1.2) * (1 - rise);
    ctx.strokeStyle = `rgba(232,197,106,${0.55 * ring})`;
    ctx.lineWidth = 1;
    for (const tilt of [-0.45, 0.45]) {
      ctx.beginPath();
      ctx.ellipse(gx, gy, R * 1.55, R * 0.42, tilt, 0, Math.PI * 2 * ring);
      ctx.stroke();
    }

    const fade = 1 - clamp((s - 6.8) / 0.7); // 6.8s: dust gives way to the real logo
    if (fade > 0) {
      ctx.globalAlpha = fade;
      for (let i = 0; i < N; i++) {
        const d = dots[i];
        const gather = ease((s - d.lag * 0.9) / 2);      // 0s: gold dust closes in
        const spell = ease((s - 2.6 - d.lag * 0.8) / 1.3); // 2.6s: IEEE
        const build = ease((s - 4.8 - d.lag * 0.7) / 1.3); // 4.8s: the gate
        const spin = s * 0.7, halo = 1.1 + d.lag * 0.35;
        const bx = d.ball[0] * halo, bz = d.ball[2] * halo;
        const x = mix(d.star[0], bx * Math.cos(spin) + bz * Math.sin(spin), gather);
        const y = mix(d.star[1], d.ball[1] * halo, gather);
        let px = gx + x * R, py = gy + y * R, r = 0.7 + d.lag;
        const inWord = i % 2 === 0;
        if (inWord && spell > 0) {
          const t = word[(i >> 1) % word.length];
          px = mix(px, gx + t[0] * cell, spell);
          py = mix(py, h * 0.63 + t[1] * cell, spell);
          r = mix(r, cell * 0.36, spell);
        }
        if (build > 0 && gate.length) {
          const t = gate[Math.floor((i * gate.length) / N)];
          px = mix(px, gx + (t[0] - 0.5) * L, build) + Math.sin(build * Math.PI) * (d.lag - 0.5) * 160;
          py = mix(py, top + t[1] * H, build);
          r = mix(r, L / 190, build);
        }
        ctx.fillStyle = gold[i % 4];
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
}

const SPLASH_KEY = "ieee_vssut_intro_seen_v1";

export default function IntroSplash() {
  const [phase, setPhase] = useState(() => {
    try {
      if (sessionStorage.getItem(SPLASH_KEY) === "1") return "done";
      if (
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      ) {
        return "done";
      }
      sessionStorage.setItem(SPLASH_KEY, "1");
    } catch {
      return "done";
    }
    return "show";
  });

  const canvasRef = useRef(null);
  const globeRef = useRef(null);
  const orchestraRef = useRef(null);
  const startedAtRef = useRef(Date.now());
  const [audioStatus, setAudioStatus] = useState("playing");
  const visible = phase !== "done";

  useEffect(() => {
    if (!visible) return undefined;
    startedAtRef.current = Date.now();
    const stop = runIntro(canvasRef.current, globeRef.current, LOGO);

    const orchestra = createIntroOrchestra((next) => {
      setAudioStatus(next === "blocked" ? "playing" : next);
    });
    orchestraRef.current = orchestra;
    orchestra.start(0);

    const unlockEvents = ["pointerdown", "touchstart", "mousemove", "keydown"];
    const unlockOnGesture = () => {
      if (orchestra.getStatus() === "muted") return;
      const elapsed = Math.max(0, (Date.now() - startedAtRef.current) / 1000);
      orchestra.start(elapsed);
    };
    unlockEvents.forEach((evt) =>
      window.addEventListener(evt, unlockOnGesture, { once: true, passive: true })
    );

    const exit = setTimeout(() => setPhase("exit"), 8800);
    return () => {
      stop();
      clearTimeout(exit);
      unlockEvents.forEach((evt) =>
        window.removeEventListener(evt, unlockOnGesture)
      );
      orchestra.stop();
      orchestraRef.current = null;
    };
  }, [visible]);

  useEffect(() => {
    if (phase !== "exit") return undefined;
    orchestraRef.current?.stop();
    const done = setTimeout(() => setPhase("done"), 1000);
    return () => clearTimeout(done);
  }, [phase]);

  if (!visible) return null;

  const handleToggleSound = () => {
    const elapsed = Math.max(0, (Date.now() - startedAtRef.current) / 1000);
    orchestraRef.current?.toggleMute(elapsed);
  };

  const soundLabel = audioStatus === "muted" ? "Sound: Muted" : "Sound: On";

  return (
    <div className={`grand-intro ${phase === "exit" ? "grand-intro--exit" : ""}`}>
      <div ref={globeRef} className="grand-intro__globe">
        <SatelliteGlobe3D />
      </div>
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="grand-intro__plate">
        <img src={LOGO} alt="IEEE VSSUT Burla Student Branch" />
      </div>
      <p className="grand-intro__tag">Advancing Technology for Humanity</p>
      <div className="grand-intro__controls">
        {audioStatus !== "unsupported" && (
          <button
            type="button"
            className="grand-intro__sound"
            onClick={handleToggleSound}
            aria-pressed={audioStatus === "playing"}
          >
            {soundLabel}
          </button>
        )}
        <button type="button" className="grand-intro__skip" onClick={() => setPhase("exit")}>
          Skip Intro →
        </button>
      </div>
    </div>
  );
}
