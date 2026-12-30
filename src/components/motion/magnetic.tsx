import { useRef, type ReactNode } from "react";
import {
  computeMagneticOffset,
  isCompactViewport,
  MAGNETIC_MAX_OFFSET_PX,
  prefersReducedMotion,
} from "./motion-config";
import { useRafPointerMove } from "./use-raf-pointer";

/**
 * Subtle magnetic attraction for buttons, icons, and interactive controls.
 * Keeps the outer pointer hit area stationary while translating the inner
 * wrapper with a spring-eased GPU transform. Disabled on touch and reduced motion.
 */
export function Magnetic({
  children,
  strength = MAGNETIC_MAX_OFFSET_PX,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  const handlePointerLeave = () => {
    const inner = innerRef.current;
    if (!inner) return;
    inner.style.setProperty("--mag-x", "0px");
    inner.style.setProperty("--mag-y", "0px");
    inner.removeAttribute("data-magnetic-active");
  };

  const { onPointerMove, onPointerLeave } = useRafPointerMove(
    ({ clientX, clientY, pointerType }) => {
      if (pointerType !== "mouse" || prefersReducedMotion() || isCompactViewport()) return;
      const outer = outerRef.current;
      const inner = innerRef.current;
      if (!outer || !inner) return;
      const rect = outer.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const relX = (clientX - rect.left) / rect.width;
      const relY = (clientY - rect.top) / rect.height;
      const { x, y } = computeMagneticOffset({
        relativeX: relX,
        relativeY: relY,
        strength,
        reducedMotion: false,
      });
      inner.style.setProperty("--mag-x", `${x}px`);
      inner.style.setProperty("--mag-y", `${y}px`);
      inner.setAttribute("data-magnetic-active", "true");
    },
    handlePointerLeave,
  );

  return (
    <div
      ref={outerRef}
      className={`magnetic-zone ${className}`.trim()}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <div ref={innerRef} className="magnetic-inner">
        {children}
      </div>
    </div>
  );
}
