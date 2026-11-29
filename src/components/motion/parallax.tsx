import { useEffect, useRef, type ReactNode } from "react";
import {
  computeParallaxOffset,
  DEFAULT_MAX_OFFSET_PX,
  isCompactViewport,
  PARALLAX_SPEEDS,
  prefersReducedMotion,
  type ParallaxSpeedKey,
} from "./motion-config";

interface ParallaxEntry {
  element: HTMLElement;
  speed: number;
  horizontal: number;
  maxOffset: number;
}

const entries = new Set<ParallaxEntry>();
let rafId = 0;
let listening = false;

function updateAllParallax() {
  rafId = 0;
  const reduced = prefersReducedMotion();
  const mobile = isCompactViewport();
  const viewportHeight = window.innerHeight;

  for (const entry of entries) {
    if (reduced) {
      entry.element.style.setProperty("--px-y", "0px");
      entry.element.style.setProperty("--px-x", "0px");
      continue;
    }
    const rect = entry.element.getBoundingClientRect();
    if (rect.bottom < -160 || rect.top > viewportHeight + 160) continue;
    const centerY = rect.top + rect.height * 0.5;
    const offsetY = computeParallaxOffset({
      elementCenterY: centerY,
      viewportHeight,
      speed: entry.speed,
      maxOffset: entry.maxOffset,
      isMobile: mobile,
      reducedMotion: false,
    });
    const offsetX = entry.horizontal !== 0 ? Math.round(offsetY * entry.horizontal * 100) / 100 : 0;
    entry.element.style.setProperty("--px-y", `${offsetY}px`);
    entry.element.style.setProperty("--px-x", `${offsetX}px`);
  }
}

function scheduleUpdate() {
  if (rafId !== 0) return;
  rafId = window.requestAnimationFrame(updateAllParallax);
}

function ensureListeners() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
}

function cleanupListeners() {
  if (!listening || entries.size > 0 || typeof window === "undefined") return;
  listening = false;
  window.removeEventListener("scroll", scheduleUpdate);
  window.removeEventListener("resize", scheduleUpdate);
  if (rafId !== 0) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

export function ParallaxLayer({
  children,
  speed = "ambientSlow",
  horizontal = 0,
  maxOffset = DEFAULT_MAX_OFFSET_PX,
  className = "",
  ariaHidden,
}: {
  children?: ReactNode;
  speed?: ParallaxSpeedKey | number;
  horizontal?: number;
  maxOffset?: number;
  className?: string;
  ariaHidden?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const numericSpeed = typeof speed === "number" ? speed : PARALLAX_SPEEDS[speed];

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const entry: ParallaxEntry = {
      element,
      speed: numericSpeed,
      horizontal,
      maxOffset,
    };
    entries.add(entry);
    ensureListeners();
    scheduleUpdate();

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleMedia = () => scheduleUpdate();
    media.addEventListener("change", handleMedia);

    return () => {
      entries.delete(entry);
      media.removeEventListener("change", handleMedia);
      cleanupListeners();
    };
  }, [numericSpeed, horizontal, maxOffset]);

  return (
    <div ref={ref} className={`parallax-layer ${className}`.trim()} aria-hidden={ariaHidden}>
      {children}
    </div>
  );
}
