import { useEffect, useRef, useState } from "react";
import { computeScrollProgress } from "./motion-config";

/** How long after the last scroll event decorative animations stay paused. */
const SCROLL_IDLE_MS = 220;
/** How often page metrics (scroll height / viewport) are refreshed. */
const METRICS_REFRESH_MS = 500;

export function useScrollProgress() {
  const [scrolled, setScrolled] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    let scrolledState = false;
    let pageHeight = document.documentElement.scrollHeight;
    let viewport = window.innerHeight;
    let metricsAt = 0;
    let idleTimer = 0;

    const update = (now: number) => {
      frame = 0;
      const y = window.scrollY;

      if (y > 24 !== scrolledState) {
        scrolledState = y > 24;
        setScrolled(scrolledState);
      }

      if (now - metricsAt > METRICS_REFRESH_MS) {
        metricsAt = now;
        pageHeight = document.documentElement.scrollHeight;
        viewport = window.innerHeight;
      }

      // Only the progress bar consumes this variable, so it is written to the
      // bar itself. Writing it on <html> invalidated styles document-wide on
      // every scroll frame, which showed up as update() jank in the profile.
      barRef.current?.style.setProperty(
        "--scroll-progress",
        String(computeScrollProgress(y, pageHeight, viewport)),
      );
    };

    const onScroll = () => {
      // Pause decorative infinite animations while the page is moving so style
      // and paint budget goes to the scroll itself (one-shot entrance
      // animations are intentionally not paused — scrolling triggers them).
      document.documentElement.classList.add("is-scrolling");
      if (idleTimer !== 0) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        idleTimer = 0;
        document.documentElement.classList.remove("is-scrolling");
      }, SCROLL_IDLE_MS);

      if (frame === 0) frame = window.requestAnimationFrame(update);
    };

    update(performance.now());
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame !== 0) window.cancelAnimationFrame(frame);
      if (idleTimer !== 0) window.clearTimeout(idleTimer);
      document.documentElement.classList.remove("is-scrolling");
      barRef.current?.style.removeProperty("--scroll-progress");
    };
  }, []);

  return { scrolled, barRef };
}
