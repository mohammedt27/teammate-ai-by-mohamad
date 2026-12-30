import { useEffect } from "react";
import { computePointerOffset, isCompactViewport, prefersReducedMotion } from "./motion-config";

/**
 * Tracks mouse pointer position with a single rAF-throttled listener and exposes
 * normalized coordinates (-1..1) as `--pointer-x` / `--pointer-y` CSS variables
 * on the document root. No-ops on touch devices, compact viewports, and reduced motion.
 */
export function usePointerAtmosphere() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const root = document.documentElement;
    let frame = 0;
    let nextX = 0;
    let nextY = 0;

    const apply = () => {
      frame = 0;
      root.style.setProperty("--pointer-x", String(nextX));
      root.style.setProperty("--pointer-y", String(nextY));
    };

    const reset = () => {
      nextX = 0;
      nextY = 0;
      if (frame === 0) frame = window.requestAnimationFrame(apply);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || prefersReducedMotion() || isCompactViewport()) return;
      const offset = computePointerOffset({
        clientX: event.clientX,
        clientY: event.clientY,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        reducedMotion: false,
      });
      nextX = offset.x;
      nextY = offset.y;
      if (frame === 0) frame = window.requestAnimationFrame(apply);
    };

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMediaChange = () => {
      if (media.matches) reset();
    };

    root.style.setProperty("--pointer-x", "0");
    root.style.setProperty("--pointer-y", "0");
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", reset, { passive: true });
    window.addEventListener("blur", reset, { passive: true });
    media.addEventListener("change", onMediaChange);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
      media.removeEventListener("change", onMediaChange);
      if (frame !== 0) window.cancelAnimationFrame(frame);
      root.style.removeProperty("--pointer-x");
      root.style.removeProperty("--pointer-y");
    };
  }, []);
}
