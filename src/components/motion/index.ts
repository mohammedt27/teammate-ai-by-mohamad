export {
  MOTION_EASING,
  PARALLAX_SPEEDS,
  MOBILE_BREAKPOINT_PX,
  MOBILE_PARALLAX_SCALE,
  DEFAULT_MAX_OFFSET_PX,
  TILT_MAX_DEG,
  clamp,
  computeParallaxOffset,
  computeTiltAngles,
  computePointerOffset,
  computeScrollProgress,
  prefersReducedMotion,
  isCompactViewport,
  type ParallaxSpeedKey,
} from "./motion-config";
export { ParallaxLayer } from "./parallax";
export { useScrollProgress } from "./use-scroll-progress";
export { usePointerAtmosphere } from "./use-pointer-atmosphere";
export { AmbientBackdrop, type AmbientVariant } from "./ambient-backdrop";
export { FloatingObjects, type FloatingSceneVariant } from "./floating-objects";
export { TiltCard, StepTransition } from "./interactive";
export { WordReveal, TextReveal } from "./text-reveal";
export { Reveal, AnimatedNumber } from "@/components/landing/motion";
