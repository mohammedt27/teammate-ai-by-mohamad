import { useRef, type PointerEvent, type ReactNode } from "react";
import { computeTiltAngles, prefersReducedMotion, TILT_MAX_DEG } from "./motion-config";
import { useRafPointerMove } from "./use-raf-pointer";

/**
 * Transforms a card, control, or panel into a pointer-reactive glass surface
 * with specular reflection, soft edge illumination, optional subtle 3D tilt,
 * and touch-adapted press feedback.
 */
export function ReactiveGlass({
  children,
  className = "",
  tilt = false,
  maxDeg = TILT_MAX_DEG * 0.85,
}: {
  children: ReactNode;
  className?: string;
  tilt?: boolean;
  maxDeg?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleReset = () => {
    const node = ref.current;
    if (!node) return;
    node.removeAttribute("data-glass-active");
    node.removeAttribute("data-glass-pressed");
    if (tilt) {
      node.style.setProperty("--glass-rx", "0deg");
      node.style.setProperty("--glass-ry", "0deg");
    }
  };

  const { onPointerMove, onPointerLeave } = useRafPointerMove(
    ({ clientX, clientY, pointerType }) => {
      if (pointerType !== "mouse" || prefersReducedMotion()) return;
      const node = ref.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const relX = (clientX - rect.left) / rect.width;
      const relY = (clientY - rect.top) / rect.height;
      node.style.setProperty("--glass-x", `${Math.round(relX * 100)}%`);
      node.style.setProperty("--glass-y", `${Math.round(relY * 100)}%`);
      node.setAttribute("data-glass-active", "true");

      if (tilt) {
        const { rotateX, rotateY } = computeTiltAngles({
          relativeX: relX,
          relativeY: relY,
          maxDeg,
        });
        node.style.setProperty("--glass-rx", `${rotateX}deg`);
        node.style.setProperty("--glass-ry", `${rotateY}deg`);
      }
    },
    handleReset,
  );

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion()) return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const relX = ((event.clientX - rect.left) / rect.width) * 100;
    const relY = ((event.clientY - rect.top) / rect.height) * 100;
    node.style.setProperty("--glass-x", `${Math.round(relX)}%`);
    node.style.setProperty("--glass-y", `${Math.round(relY)}%`);
    node.setAttribute("data-glass-pressed", "true");
  };

  return (
    <div
      ref={ref}
      className={`reactive-glass ${tilt ? "reactive-glass--tilt" : ""} ${className}`.trim()}
      onPointerMove={onPointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handleReset}
      onPointerCancel={handleReset}
      onPointerLeave={onPointerLeave}
    >
      {children}
    </div>
  );
}
