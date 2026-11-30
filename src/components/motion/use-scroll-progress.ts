import { useEffect, useRef, useState } from "react";
import { computeScrollProgress } from "./motion-config";

export function useScrollProgress() {
  const [scrolled, setScrolled] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      const progress = computeScrollProgress(
        y,
        document.documentElement.scrollHeight,
        window.innerHeight,
      );
      const value = String(progress);
      barRef.current?.style.setProperty("--scroll-progress", value);
      document.documentElement.style.setProperty("--scroll-progress", value);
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
      document.documentElement.style.removeProperty("--scroll-progress");
    };
  }, []);

  return { scrolled, barRef };
}
