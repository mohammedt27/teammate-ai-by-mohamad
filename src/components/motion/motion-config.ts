export const MOTION_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

export const PARALLAX_SPEEDS = {
  background: 0.08,
  ambientSlow: 0.14,
  ambientMid: -0.18,
  geometry: 0.22,
  cardSubtle: -0.07,
  networkOuter: 0.11,
  networkInner: -0.06,
} as const;

export type ParallaxSpeedKey = keyof typeof PARALLAX_SPEEDS;

export const MOBILE_BREAKPOINT_PX = 768;
export const MOBILE_PARALLAX_SCALE = 0.35;
export const DEFAULT_MAX_OFFSET_PX = 64;
export const TILT_MAX_DEG = 4.5;
export const MAGNETIC_MAX_OFFSET_PX = 7;
export const IDLE_TIMEOUT_MS = 22000;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function computeScrollProgress(
  scrollY: number,
  scrollHeight: number,
  viewportHeight: number,
): number {
  const max = scrollHeight - viewportHeight;
  if (max <= 0) return 0;
  return Math.round(clamp(scrollY / max, 0, 1) * 10000) / 10000;
}

export function computePointerOffset({
  clientX,
  clientY,
  viewportWidth,
  viewportHeight,
  reducedMotion = false,
}: {
  clientX: number;
  clientY: number;
  viewportWidth: number;
  viewportHeight: number;
  reducedMotion?: boolean;
}): { x: number; y: number } {
  if (reducedMotion || viewportWidth <= 0 || viewportHeight <= 0) {
    return { x: 0, y: 0 };
  }
  const nx = clamp(clientX / viewportWidth, 0, 1) * 2 - 1;
  const ny = clamp(clientY / viewportHeight, 0, 1) * 2 - 1;
  return {
    x: Math.round(nx * 1000) / 1000 || 0,
    y: Math.round(ny * 1000) / 1000 || 0,
  };
}

/**
 * Computes a bounded vertical parallax offset in pixels relative to an element's
 * distance from the viewport center. Returns 0 when motion is reduced.
 */
export function computeParallaxOffset({
  elementCenterY,
  viewportHeight,
  speed,
  maxOffset = DEFAULT_MAX_OFFSET_PX,
  isMobile = false,
  reducedMotion = false,
}: {
  elementCenterY: number;
  viewportHeight: number;
  speed: number;
  maxOffset?: number;
  isMobile?: boolean;
  reducedMotion?: boolean;
}): number {
  if (reducedMotion || viewportHeight <= 0 || speed === 0) return 0;
  const normalized = (elementCenterY - viewportHeight * 0.5) / viewportHeight;
  const scale = isMobile ? MOBILE_PARALLAX_SCALE : 1;
  const raw = normalized * viewportHeight * speed * scale;
  return Math.round(clamp(raw, -maxOffset, maxOffset) * 100) / 100;
}

export function computeTiltAngles({
  relativeX,
  relativeY,
  maxDeg = TILT_MAX_DEG,
}: {
  relativeX: number;
  relativeY: number;
  maxDeg?: number;
}): { rotateX: number; rotateY: number } {
  const nx = clamp(relativeX, 0, 1) * 2 - 1;
  const ny = clamp(relativeY, 0, 1) * 2 - 1;
  return {
    rotateX: Math.round(-ny * maxDeg * 100) / 100 || 0,
    rotateY: Math.round(nx * maxDeg * 100) / 100 || 0,
  };
}

export function computeMagneticOffset({
  relativeX,
  relativeY,
  strength = MAGNETIC_MAX_OFFSET_PX,
  reducedMotion = false,
}: {
  relativeX: number;
  relativeY: number;
  strength?: number;
  reducedMotion?: boolean;
}): { x: number; y: number } {
  if (reducedMotion || strength <= 0) return { x: 0, y: 0 };
  const nx = clamp(relativeX, 0, 1) * 2 - 1;
  const ny = clamp(relativeY, 0, 1) * 2 - 1;
  return {
    x: Math.round(nx * strength * 100) / 100 || 0,
    y: Math.round(ny * strength * 100) / 100 || 0,
  };
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isCompactViewport(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth < MOBILE_BREAKPOINT_PX;
}
