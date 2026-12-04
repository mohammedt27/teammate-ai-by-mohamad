import { useEffect, useId, useRef } from "react";
import { prefersReducedMotion } from "./motion-config";

/**
 * 04. Energy Flow System — subtle neural-network energy bridge between
 * landing sections. A light pulse travels along the SVG path as the user scrolls.
 */
export function EnergyFlow({
  variant = "primary",
}: {
  variant?: "primary" | "cyan" | "violet";
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gradId = useId().replace(/:/g, "");

  useEffect(() => {
    const node = containerRef.current;
    if (!node || prefersReducedMotion()) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);
      node.style.setProperty("--energy-progress", progress.toFixed(4));
    };

    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`energy-flow energy-flow--${variant}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 640 72" fill="none" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`ef-${gradId}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--energy-start)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--energy-mid)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--energy-end)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          className="energy-flow-track"
          d="M 40 36 C 170 8, 260 64, 320 36 C 380 8, 470 64, 600 36"
        />
        <path
          className="energy-flow-pulse"
          d="M 40 36 C 170 8, 260 64, 320 36 C 380 8, 470 64, 600 36"
          stroke={`url(#ef-${gradId})`}
        />
        <circle className="energy-flow-node" cx="320" cy="36" r="3.5" />
      </svg>
    </div>
  );
}