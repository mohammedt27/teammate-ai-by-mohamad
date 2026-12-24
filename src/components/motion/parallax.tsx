import { useEffect, useRef, type ReactNode } from "react";
import {
  computeParallaxOffset,
  DEFAULT_MAX_OFFSET_PX,
  isCompactViewport,
  PARALLAX_SPEEDS,
  type ParallaxSpeedKey,
} from "./motion-config";

interface ParallaxEntry {
  element: HTMLElement;
  speed: number;
  horizontal: number;
  maxOffset: number;
  /** Resting top edge in document coordinates (parallax transform removed). */
  docTop: number;
  /** Resting height in pixels. */
  height: number;
  /** Offset applied last frame — used to un-transform cached measurements. */
  lastOffsetY: number;
}

const entries = new Set<ParallaxEntry>();
let rafId = 0;
let listening = false;
let geometryDirty = true;
let viewportHeight = typeof window !== "undefined" ? window.innerHeight : 0;
let reducedMotion = false;
let mediaQuery: MediaQueryList | null = null;
let layoutObserver: ResizeObserver | null = null;

function measureEntry(entry: ParallaxEntry) {
  const rect = entry.element.getBoundingClientRect();
  // rect includes the transform applied last frame; subtract it so the cached
  // position never feeds back into the offset computation.
  entry.docTop = rect.top + window.scrollY - entry.lastOffsetY;
  entry.height = rect.height;
}

function scheduleUpdate() {
  if (rafId !== 0) return;
  rafId = window.requestAnimationFrame(updateAllParallax);
}

function invalidateGeometry() {
  geometryDirty = true;
  scheduleUpdate();
}

function updateAllParallax() {
  rafId = 0;

  // Geometry is cached and only re-measured when layout may have changed
  // (resize, element/body resize, fonts loaded, entry added). This removes
  // the per-frame getBoundingClientRect storm that dominated the scroll CPU
  // profile.
  if (geometryDirty) {
    geometryDirty = false;
    viewportHeight = window.innerHeight;
    for (const entry of entries) measureEntry(entry);
  }

  if (reducedMotion) {
    for (const entry of entries) {
      if (entry.lastOffsetY !== 0) {
        entry.element.style.setProperty("--px-y", "0px");
        entry.element.style.setProperty("--px-x", "0px");
        entry.lastOffsetY = 0;
      }
    }
    return;
  }

  const scrollY = window.scrollY;
  const viewport = viewportHeight;
  const mobile = isCompactViewport();

  // Pure compute + write phase: no layout reads, so nothing forces a reflow
  // mid-loop.
  for (const entry of entries) {
    const centerY = entry.docTop - scrollY + entry.height * 0.5;
    if (centerY < -160 || centerY > viewport + 160) continue;
    const offsetY = computeParallaxOffset({
      elementCenterY: centerY,
      viewportHeight: viewport,
      speed: entry.speed,
      maxOffset: entry.maxOffset,
      isMobile: mobile,
      reducedMotion: false,
    });
    const offsetX = entry.horizontal !== 0 ? Math.round(offsetY * entry.horizontal * 100) / 100 : 0;
    entry.element.style.setProperty("--px-y", `${offsetY}px`);
    entry.element.style.setProperty("--px-x", `${offsetX}px`);
    entry.lastOffsetY = offsetY;
  }
}

function ensureObservers() {
  if (typeof window === "undefined" || layoutObserver) return;
  if (!("ResizeObserver" in window)) return;
  layoutObserver = new ResizeObserver(() => invalidateGeometry());
  layoutObserver.observe(document.body);
  if (document.fonts) {
    document.fonts.ready.then(() => invalidateGeometry()).catch(() => {});
  }
}

function ensureListeners() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", invalidateGeometry, { passive: true });
  if (!mediaQuery) {
    mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion = mediaQuery.matches;
    mediaQuery.addEventListener("change", () => {
      reducedMotion = mediaQuery?.matches ?? false;
      invalidateGeometry();
    });
  }
  ensureObservers();
}

function cleanupListeners() {
  if (!listening || entries.size > 0 || typeof window === "undefined") return;
  listening = false;
  window.removeEventListener("scroll", scheduleUpdate);
  window.removeEventListener("resize", invalidateGeometry);
  if (layoutObserver) {
    layoutObserver.disconnect();
    layoutObserver = null;
  }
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
      docTop: 0,
      height: 0,
      lastOffsetY: 0,
    };
    entries.add(entry);
    ensureListeners();
    layoutObserver?.observe(element);
    invalidateGeometry();

    return () => {
      entries.delete(entry);
      layoutObserver?.unobserve(element);
      cleanupListeners();
    };
  }, [numericSpeed, horizontal, maxOffset]);

  return (
    <div ref={ref} className={`parallax-layer ${className}`.trim()} aria-hidden={ariaHidden}>
      {children}
    </div>
  );
}
