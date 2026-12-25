import { useEffect, useRef, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "./Icons.jsx";
import { useReducedMotion } from "../utils/scrollMotion.js";

export default function OrbitCardStage({
  items,
  title,
  resetKey = "",
  ariaLabel = "3D rotating cards",
  prevLabel = "Previous item",
  nextLabel = "Next item",
  gridClassName = "org-matrix-grid",
  renderGridCard,
  renderOrbitCard,
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [gridMode, setGridMode] = useState(false);
  const reducedMotion = useReducedMotion();
  const isTouchOnly =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(hover: none)").matches);
  const stageRef = useRef(null);
  const dragStateRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
  });

  const len = items?.length || 0;

  useEffect(() => {
    setActiveIdx(0);
    setDragOffset(0);
    setIsDragging(false);
  }, [resetKey, len]);

  useEffect(() => {
    if (
      (!isHovered && !isTouchOnly) ||
      isDragging ||
      gridMode ||
      reducedMotion ||
      len <= 1
    ) {
      return undefined;
    }
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % len);
    }, 2600);
    return () => clearInterval(timer);
  }, [isHovered, isTouchOnly, isDragging, gridMode, reducedMotion, len]);

  const goPrev = () => setActiveIdx((prev) => (prev - 1 + len) % len);
  const goNext = () => setActiveIdx((prev) => (prev + 1) % len);

  const getStepPx = () => {
    const width = stageRef.current?.clientWidth || 720;
    return Math.max(130, Math.min(230, width * 0.28));
  };

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
    if (e.target.closest("a, button")) return;
    const now = performance.now();
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: now,
      velocity: 0,
      moved: false,
    };
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }
  };

  const handlePointerMove = (e) => {
    const state = dragStateRef.current;
    if (!state.active) return;
    const dx = e.clientX - state.startX;
    if (Math.abs(dx) > 6) {
      state.moved = true;
    }
    const now = performance.now();
    const dt = Math.max(1, now - state.lastTime);
    state.velocity = (e.clientX - state.lastX) / dt;
    state.lastX = e.clientX;
    state.lastTime = now;

    setDragOffset(-dx / getStepPx());
  };

  const finishDrag = (e) => {
    const state = dragStateRef.current;
    if (!state.active) return;
    state.active = false;
    try {
      if (state.pointerId !== null && e.currentTarget.hasPointerCapture?.(state.pointerId)) {
        e.currentTarget.releasePointerCapture(state.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    if (len > 0) {
      const momentumSteps = Math.abs(state.velocity) > 0.25 ? -state.velocity * 0.35 : 0;
      const deltaIdx = Math.round(dragOffset + momentumSteps);
      if (deltaIdx !== 0) {
        setActiveIdx((prev) => ((prev + deltaIdx) % len + len) % len);
      }
    }
    setDragOffset(0);
    setIsDragging(false);
  };

  if (!items || len === 0) return null;

  const virtualIdx = activeIdx + dragOffset;
  const displayIdx = (((Math.round(virtualIdx) % len) + len) % len) + 1;

  return (
    <div className="org-matrix-frame">
      {(title || len > 1) && (
        <div className="editor-section-head" style={{ marginBottom: "1rem" }}>
          {title ? (
            <h3 className="org-matrix-frame__title" style={{ margin: 0 }}>
              {title}
            </h3>
          ) : (
            <span />
          )}
          {len > 1 && (
            <button
              type="button"
              className="ec-filter-tab"
              onClick={() => setGridMode((p) => !p)}
            >
              {gridMode ? "3D Orbit View" : "Grid View"}
            </button>
          )}
        </div>
      )}

      {gridMode || len === 1 ? (
        <div className={gridClassName}>
          {items.map((item, idx) => renderGridCard(item, idx))}
        </div>
      ) : (
        <div
          className="org-orbit"
          onMouseEnter={() => {
            setActiveIdx(0);
            setIsHovered(true);
          }}
          onMouseLeave={() => {
            setIsHovered(false);
            setActiveIdx(0);
          }}
          aria-roledescription="carousel"
          aria-label={ariaLabel}
        >
          <div
            ref={stageRef}
            className={`org-orbit__stage ${isDragging ? "is-dragging" : ""}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
          >
            {items.map((item, idx) => {
              let offset = idx - virtualIdx;
              while (offset > len / 2) offset -= len;
              while (offset < -len / 2) offset += len;
              const abs = Math.abs(offset);
              const visible = abs <= 2.35;
              const isCenter = abs < 0.35;
              const theta = offset * (Math.PI / 4.8);
              const sinVal = Math.sin(theta);
              const cosVal = Math.cos(theta);
              const scale = Math.max(0.68, 1.08 - abs * 0.18);
              const opacity = visible
                ? Math.max(0, Math.min(1, 1 - abs * 0.32))
                : 0;
              const blurPx = abs <= 0.25 ? 0 : Math.min(2.4, (abs - 0.25) * 1.15);

              return (
                <article
                  key={item.id || item.name || idx}
                  className={`org-matrix-card org-orbit__card ${
                    isCenter ? "is-center" : ""
                  }`}
                  style={{
                    "--orbit-offset": offset.toFixed(4),
                    "--orbit-abs": abs.toFixed(4),
                    "--orbit-sin": sinVal.toFixed(4),
                    "--orbit-cos": cosVal.toFixed(4),
                    "--orbit-scale": scale.toFixed(4),
                    "--orbit-blur": `${blurPx.toFixed(2)}px`,
                    opacity,
                    pointerEvents: visible ? "auto" : "none",
                    zIndex: Math.max(1, Math.round(50 - abs * 12)),
                  }}
                  onClick={() => {
                    if (dragStateRef.current.moved) {
                      dragStateRef.current.moved = false;
                      return;
                    }
                    if (!isCenter) setActiveIdx(idx);
                  }}
                >
                  {renderOrbitCard(item, { isCenter, index: idx })}
                </article>
              );
            })}
          </div>

          <div className="org-orbit__controls">
            <button
              type="button"
              className="ec-filter-tab"
              onClick={goPrev}
              aria-label={prevLabel}
            >
              <ArrowLeftIcon size={15} />
            </button>
            <span className="org-orbit__counter">
              {displayIdx} / {len}
            </span>
            <button
              type="button"
              className="ec-filter-tab"
              onClick={goNext}
              aria-label={nextLabel}
            >
              <ArrowRightIcon size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
