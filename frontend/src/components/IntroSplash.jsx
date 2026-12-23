import { useEffect, useState } from "react";
import { SatelliteGlobe3D } from "./IntroHero3D.jsx";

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
    } catch {
      return "done";
    }
    return "show";
  });

  const handleClose = () => {
    setPhase("exit");
    setTimeout(() => {
      setPhase("done");
      try {
        sessionStorage.setItem(SPLASH_KEY, "1");
      } catch {
        // Ignore storage errors
      }
    }, 480);
  };

  useEffect(() => {
    if (phase !== "show") return undefined;

    const exitTimer = setTimeout(() => {
      setPhase("exit");
    }, 2000);

    const doneTimer = setTimeout(() => {
      setPhase("done");
      try {
        sessionStorage.setItem(SPLASH_KEY, "1");
      } catch {
        // Ignore storage errors
      }
    }, 2500);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      className={`intro-splash ${phase === "exit" ? "intro-splash--exit" : ""}`}
      aria-hidden="true"
    >
      <div className="intro-splash__glow" />
      <button
        type="button"
        className="intro-splash__skip"
        onClick={handleClose}
      >
        Skip Intro →
      </button>
      <div className="intro-splash__inner intro-splash__inner--globe">
        <div className="intro-splash__globe">
          <SatelliteGlobe3D />
        </div>
        <img
          src="/images/ieee-vssut-logo.png"
          alt=""
          className="intro-splash__logo"
        />
        <div className="intro-splash__bar">
          <span className="intro-splash__progress" />
        </div>
        <p className="intro-splash__title">IEEE VSSUT STUDENT BRANCH</p>
        <p className="intro-splash__tagline">Advancing Technology for Humanity</p>
      </div>
    </div>
  );
}
