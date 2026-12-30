import { useRef, type ReactNode } from "react";
import { computeTiltAngles, prefersReducedMotion, TILT_MAX_DEG } from "./motion-config";
import { useRafPointerMove } from "./use-raf-pointer";

/**
 * Adds subtle pointer-driven 3D tilt and ambient spotlight to interactive cards.
 * Automatically no-ops on touch devices and when prefers-reduced-motion is enabled.
 */
export function TiltCard({
  children,
  className = "",
  maxDeg = TILT_MAX_DEG,
}: {
  children: ReactNode;
  className?: string;
  maxDeg?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerLeave = () => {
    const node = ref.current;
    if (!node) return;
    node.style.setProperty("--tilt-rx", "0deg");
    node.style.setProperty("--tilt-ry", "0deg");
    node.removeAttribute("data-tilting");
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
      const { rotateX, rotateY } = computeTiltAngles({
        relativeX: relX,
        relativeY: relY,
        maxDeg,
      });
      node.style.setProperty("--tilt-rx", `${rotateX}deg`);
      node.style.setProperty("--tilt-ry", `${rotateY}deg`);
      node.style.setProperty("--glow-x", `${Math.round(relX * 100)}%`);
      node.style.setProperty("--glow-y", `${Math.round(relY * 100)}%`);
      node.setAttribute("data-tilting", "true");
    },
    handlePointerLeave,
  );

  return (
    <div
      ref={ref}
      className={`tilt-card ${className}`.trim()}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {children}
    </div>
  );
}

/**
 * Reusable multi-step wizard transition and animated progress bar prepared
 * for future project-creation and onboarding flows.
 */
export function StepTransition({
  step,
  totalSteps,
  children,
  className = "",
}: {
  step: number;
  totalSteps: number;
  children: ReactNode;
  className?: string;
}) {
  const safeTotal = Math.max(totalSteps, 1);
  const clampedStep = Math.min(Math.max(step, 1), safeTotal);
  const percent = Math.round((clampedStep / safeTotal) * 100);

  return (
    <div className={`step-transition ${className}`.trim()}>
      <div
        className="step-progress-track"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={safeTotal}
        aria-valuenow={clampedStep}
      >
        <div className="step-progress-fill" style={{ width: `${percent}%` }} />
      </div>
      <div key={clampedStep} className="step-transition-panel">
        {children}
      </div>
    </div>
  );
}
