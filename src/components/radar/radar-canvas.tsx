import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import type { Language } from "@/components/landing/content";
import { prefersReducedMotion, useRafPointerMove } from "@/components/motion";
import {
  isBeamDetecting,
  polarToCartesian,
  radarCopy,
  radarSignals,
  type RadarSignal,
} from "./radar-data";

const SIZE = 600;
const CENTER = 300;
const MAX_RADIUS = 248;
const RINGS = [62, 124, 186, 248] as const;
const SPOKES = [0, 30, 60, 90, 120, 150] as const;
const TICKS = Array.from({ length: 72 }, (_, idx) => idx * 5);
const PARTICLES = [
  { x: 142, y: 168, r: 1.6, delay: 0 },
  { x: 438, y: 156, r: 1.4, delay: 1.1 },
  { x: 468, y: 348, r: 1.8, delay: 2.3 },
  { x: 184, y: 442, r: 1.5, delay: 0.7 },
  { x: 248, y: 122, r: 1.3, delay: 1.8 },
  { x: 374, y: 454, r: 1.7, delay: 2.9 },
  { x: 122, y: 312, r: 1.4, delay: 1.4 },
  { x: 484, y: 246, r: 1.2, delay: 0.4 },
] as const;

/** 68-degree trailing wedge ending at 0deg (12 o'clock) */
function buildSweepPath(radius: number, sweepSpanDeg = 68): string {
  const startRad = ((-sweepSpanDeg - 90) * Math.PI) / 180;
  const endRad = (-90 * Math.PI) / 180;
  const x1 = CENTER + radius * Math.cos(startRad);
  const y1 = CENTER + radius * Math.sin(startRad);
  const x2 = CENTER + radius * Math.cos(endRad);
  const y2 = CENTER + radius * Math.sin(endRad);
  return `M ${CENTER} ${CENTER} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

const SWEEP_PATH = buildSweepPath(MAX_RADIUS, 68);

/**
 * Rounds computed coordinates to 2 decimals so the trig results rendered by
 * the server (Node) and the browser stringify identically during hydration.
 */
function roundCoord(value: number): number {
  return Math.round(value * 100) / 100;
}

export function RadarCanvas({
  language,
  visibleIds,
  selectedId,
  paused,
  bearingRef,
  onSelect,
}: {
  language: Language;
  visibleIds: ReadonlySet<string>;
  selectedId: string | null;
  paused: boolean;
  bearingRef: RefObject<HTMLSpanElement | null>;
  onSelect: (signal: RadarSignal) => void;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sweepGroupRef = useRef<SVGGElement>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const angleRef = useRef(24);
  const t = radarCopy[language];

  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    let frame = 0;
    let lastTime = performance.now();
    let lastPrintedDeg = -1;
    let inView = true;
    let tabVisible = typeof document === "undefined" || !document.hidden;

    const step = (now: number) => {
      if (!inView || !tabVisible) {
        frame = 0;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      angleRef.current = (angleRef.current + dt * 36) % 360;
      const angle = angleRef.current;

      if (sweepGroupRef.current) {
        // CSS transform (compositor layer via .radar-sweep { will-change })
        // instead of the SVG transform attribute, which repainted the whole
        // 600x600 radar — gradients included — on every frame.
        sweepGroupRef.current.style.transform = `rotate(${angle.toFixed(2)}deg)`;
      }

      const roundedDeg = Math.floor(angle);
      if (bearingRef.current && roundedDeg !== lastPrintedDeg) {
        lastPrintedDeg = roundedDeg;
        bearingRef.current.textContent = `${String(roundedDeg).padStart(3, "0")}°`;
      }

      for (const signal of radarSignals) {
        const el = nodeRefs.current[signal.id];
        if (!el) continue;
        const hit = visibleIds.has(signal.id) && isBeamDetecting(angle, signal.angleDeg, 16);
        if (hit) {
          if (el.getAttribute("data-ping") !== "true") {
            el.setAttribute("data-ping", "true");
          }
        } else if (el.hasAttribute("data-ping")) {
          el.removeAttribute("data-ping");
        }
      }

      frame = requestAnimationFrame(step);
    };

    const start = () => {
      if (frame !== 0 || !inView || !tabVisible) return;
      lastTime = performance.now();
      frame = requestAnimationFrame(step);
    };
    const stop = () => {
      if (frame !== 0) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const node = stageRef.current;
    let observer: IntersectionObserver | null = null;
    if (node && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        ([entry]) => {
          inView = entry?.isIntersecting ?? true;
          // Freeze the radar's CSS loops too while it is off-screen so they
          // do not burn style/paint budget behind the visible sections.
          node.classList.toggle("is-idle", !inView || !tabVisible);
          if (inView) start();
          else stop();
        },
        { threshold: 0 },
      );
      observer.observe(node);
    }

    const onVisibility = () => {
      tabVisible = !document.hidden;
      node?.classList.toggle("is-idle", !tabVisible || !inView);
      if (tabVisible) start();
      else stop();
    };
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [paused, visibleIds, bearingRef]);

  const handlePointerLeave = () => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.style.setProperty("--radar-rx", "0deg");
    stage.style.setProperty("--radar-ry", "0deg");
    setHoveredId(null);
  };

  const { onPointerMove, onPointerLeave } = useRafPointerMove(
    ({ clientX, clientY, pointerType }) => {
      if (pointerType !== "mouse" || prefersReducedMotion()) return;
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
      stage.style.setProperty("--radar-rx", `${(-ny * 4.2).toFixed(2)}deg`);
      stage.style.setProperty("--radar-ry", `${(nx * 4.2).toFixed(2)}deg`);
      stage.style.setProperty("--radar-gx", `${Math.round(((nx + 1) / 2) * 100)}%`);
      stage.style.setProperty("--radar-gy", `${Math.round(((ny + 1) / 2) * 100)}%`);
    },
    handlePointerLeave,
  );

  const hoveredSignal =
    hoveredId && visibleIds.has(hoveredId)
      ? (radarSignals.find((item) => item.id === hoveredId) ?? null)
      : null;

  const hoveredPoint = hoveredSignal
    ? polarToCartesian(hoveredSignal.angleDeg, hoveredSignal.radiusRatio, CENTER, MAX_RADIUS)
    : null;

  return (
    <div
      ref={stageRef}
      className="radar-stage"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      role="region"
      aria-label={t.radarAria}
    >
      <div className="radar-dish">
        <svg
          className="radar-svg"
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <radialGradient id="radar-core-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--radar-cyan)" stopOpacity="0.2" />
              <stop offset="48%" stopColor="var(--blue)" stopOpacity="0.09" />
              <stop offset="100%" stopColor="var(--background)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="radar-sweep-grad" x1="0%" y1="0%" x2="100%" y2="85%">
              <stop offset="0%" stopColor="var(--radar-cyan)" stopOpacity="0.48" />
              <stop offset="45%" stopColor="var(--blue)" stopOpacity="0.2" />
              <stop offset="100%" stopColor="var(--radar-cyan)" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="radar-beam-halo" cx="50%" cy="0%" r="85%">
              <stop offset="0%" stopColor="var(--radar-cyan)" stopOpacity="0.55" />
              <stop offset="100%" stopColor="var(--radar-cyan)" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx={CENTER} cy={CENTER} r={MAX_RADIUS + 18} fill="url(#radar-core-glow)" />

          {/* Fine polar spokes */}
          <g className="radar-grid-lines">
            {SPOKES.map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const dx = Math.cos(rad) * MAX_RADIUS;
              const dy = Math.sin(rad) * MAX_RADIUS;
              return (
                <line
                  key={deg}
                  x1={CENTER - dx}
                  y1={CENTER - dy}
                  x2={CENTER + dx}
                  y2={CENTER + dy}
                />
              );
            })}
          </g>

          {/* Concentric rings */}
          {RINGS.map((radius, idx) => (
            <circle
              key={radius}
              cx={CENTER}
              cy={CENTER}
              r={radius}
              className={idx === RINGS.length - 1 ? "radar-ring is-outer" : "radar-ring"}
            />
          ))}
          <circle cx={CENTER} cy={CENTER} r={155} className="radar-ring is-dashed" />

          {/* Outer degree ticks */}
          <g className="radar-ticks">
            {TICKS.map((deg) => {
              const major = deg % 30 === 0;
              const rad = ((deg - 90) * Math.PI) / 180;
              const inner = MAX_RADIUS + (major ? 4 : 7);
              const outer = MAX_RADIUS + (major ? 14 : 11);
              return (
                <line
                  key={deg}
                  x1={roundCoord(CENTER + Math.cos(rad) * inner)}
                  y1={roundCoord(CENTER + Math.sin(rad) * inner)}
                  x2={roundCoord(CENTER + Math.cos(rad) * outer)}
                  y2={roundCoord(CENTER + Math.sin(rad) * outer)}
                  className={major ? "is-major" : undefined}
                />
              );
            })}
          </g>

          {/* Technical markings */}
          <g className="radar-labels">
            <text x={CENTER} y={32} textAnchor="middle">
              000°
            </text>
            <text x={570} y={CENTER + 4} textAnchor="middle">
              090°
            </text>
            <text x={CENTER} y={576} textAnchor="middle">
              180°
            </text>
            <text x={30} y={CENTER + 4} textAnchor="middle">
              270°
            </text>
            <text x={428} y={136} textAnchor="start">
              SEC-01
            </text>
            <text x={428} y={472} textAnchor="start">
              SEC-02
            </text>
            <text x={172} y={472} textAnchor="end">
              SEC-03
            </text>
            <text x={172} y={136} textAnchor="end">
              SEC-04
            </text>
          </g>

          {/* Atmospheric dust particles */}
          <g className="radar-particles">
            {PARTICLES.map((p, index) => (
              <circle
                key={index}
                cx={p.x}
                cy={p.y}
                r={p.r}
                style={{ animationDelay: `${p.delay}s` }}
              />
            ))}
          </g>

          {/* Rotating sweep beam — rotation driven via style.transform for
              compositor-friendly updates; see .radar-sweep in styles.css */}
          <g
            ref={sweepGroupRef}
            className="radar-sweep"
            style={{ transform: `rotate(24deg)` }}
          >
            <path d={SWEEP_PATH} fill="url(#radar-sweep-grad)" />
            <line
              x1={CENTER}
              y1={CENTER}
              x2={CENTER}
              y2={CENTER - MAX_RADIUS}
              className="radar-sweep-line"
            />
            <circle cx={CENTER} cy={CENTER - MAX_RADIUS} r={3.5} className="radar-sweep-tip" />
          </g>

          {/* Center core */}
          <circle cx={CENTER} cy={CENTER} r={16} className="radar-center-ring" />
          <circle cx={CENTER} cy={CENTER} r={4.5} className="radar-center-dot" />
        </svg>

        {/* Interactive signal nodes */}
        <div className="radar-nodes">
          {radarSignals.map((signal) => {
            const pt = polarToCartesian(signal.angleDeg, signal.radiusRatio, CENTER, MAX_RADIUS);
            const isVisible = visibleIds.has(signal.id);
            const isSelected = selectedId === signal.id;
            const style = {
              left: `${roundCoord((pt.x / SIZE) * 100)}%`,
              top: `${roundCoord((pt.y / SIZE) * 100)}%`,
              "--pulse-duration": `${signal.pulseDuration}s`,
              "--pulse-delay": `${signal.pulseDelay}s`,
            } as CSSProperties;

            return (
              <button
                key={signal.id}
                ref={(node) => {
                  nodeRefs.current[signal.id] = node;
                }}
                type="button"
                style={style}
                disabled={!isVisible}
                tabIndex={isVisible ? 0 : -1}
                aria-pressed={isSelected}
                aria-label={`${signal.title[language]} — ${t.categories[signal.category]}`}
                className={`radar-node radar-cat-${signal.category} ${
                  isVisible ? "is-visible" : "is-hidden"
                } ${isSelected ? "is-selected" : ""}`}
                onClick={() => onSelect(signal)}
                onMouseEnter={() => setHoveredId(signal.id)}
                onMouseLeave={() => setHoveredId((current) => (current === signal.id ? null : current))}
                onFocus={() => setHoveredId(signal.id)}
                onBlur={() => setHoveredId((current) => (current === signal.id ? null : current))}
              >
                <span className="radar-node-wave" aria-hidden="true" />
                <span className="radar-node-pulse" aria-hidden="true" />
                <span className="radar-node-core" aria-hidden="true" />
                <span className="radar-node-reticle" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        {/* Floating hover/focus tooltip */}
        {hoveredSignal && hoveredPoint && (
          <div
            role="tooltip"
            className={`radar-tooltip radar-cat-${hoveredSignal.category} ${
              hoveredPoint.y < 165 ? "is-below" : ""
            }`}
            style={{
              left: `${Math.min(Math.max((hoveredPoint.x / SIZE) * 100, 18), 82)}%`,
              top: `${(hoveredPoint.y / SIZE) * 100}%`,
            }}
          >
            <div className="radar-tooltip-top">
              <span className="radar-dot" aria-hidden="true" />
              <span>{t.categories[hoveredSignal.category]}</span>
              <strong dir="ltr">{hoveredSignal.code}</strong>
            </div>
            <p className="radar-tooltip-title">{hoveredSignal.title[language]}</p>
            <span className="radar-tooltip-diff">{t.difficulties[hoveredSignal.difficulty]}</span>
          </div>
        )}
      </div>
    </div>
  );
}