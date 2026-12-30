import { useEffect } from "react";
import { usePointerAtmosphere } from "./use-pointer-atmosphere";
import { IDLE_TIMEOUT_MS, prefersReducedMotion } from "./motion-config";

/**
 * Unified root controller for:
 * - 05. Dynamic Ambient Lighting (cursor-driven + section-aware atmosphere)
 * - 07. Intelligent Idle Mode (inactivity breathing + tab visibility pause)
 * - 08. Touch Interaction (light tap ripples on interactive controls)
 */
export function LivingAtmosphere({ activeSection = "home" }: { activeSection?: string }) {
  usePointerAtmosphere();

  // Sync section-aware ambient tone onto documentElement
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.setAttribute("data-ambient-section", activeSection);
    return () => {
      document.documentElement.removeAttribute("data-ambient-section");
    };
  }, [activeSection]);

  // 07. Intelligent Idle Mode + tab visibility pause
  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const root = document.documentElement;
    let idleTimer: number | null = null;

    const setIdle = (idle: boolean) => {
      if (idle && !prefersReducedMotion() && !document.hidden) {
        root.setAttribute("data-idle", "true");
      } else {
        root.removeAttribute("data-idle");
      }
    };

    const scheduleIdle = () => {
      setIdle(false);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      if (prefersReducedMotion() || document.hidden) return;
      idleTimer = window.setTimeout(() => setIdle(true), IDLE_TIMEOUT_MS);
    };

    const onVisibility = () => {
      if (document.hidden) {
        root.setAttribute("data-tab-hidden", "true");
        setIdle(false);
        if (idleTimer !== null) window.clearTimeout(idleTimer);
      } else {
        root.removeAttribute("data-tab-hidden");
        scheduleIdle();
      }
    };

    const events: (keyof WindowEventMap)[] = [
      "pointermove",
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
    ];
    for (const ev of events) window.addEventListener(ev, scheduleIdle, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    scheduleIdle();

    return () => {
      for (const ev of events) window.removeEventListener(ev, scheduleIdle);
      document.removeEventListener("visibilitychange", onVisibility);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      root.removeAttribute("data-idle");
      root.removeAttribute("data-tab-hidden");
    };
  }, []);

  // 08. Touch Interaction — lightweight tap ripple on interactive elements
  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;

    const onPointerDown = (event: PointerEvent) => {
      if (prefersReducedMotion()) return;
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        "button, a, .project-card, .feature, .radar-card",
      );
      if (!target) return;
      const rect = target.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const ripple = document.createElement("span");
      ripple.className = "touch-ripple-ring";
      const size = Math.max(rect.width, rect.height) * 0.65;
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - size / 2}px`;
      ripple.style.top = `${event.clientY - size / 2}px`;
      document.body.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 520);
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return <div className="living-ambient-light" aria-hidden="true" />;
}
