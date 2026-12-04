import { describe, expect, it } from "vitest";
import {
  computeMagneticOffset,
  computeParallaxOffset,
  computeTiltAngles,
  DEFAULT_MAX_OFFSET_PX,
  MAGNETIC_MAX_OFFSET_PX,
  MOBILE_PARALLAX_SCALE,
  TILT_MAX_DEG,
} from "./motion-config";

describe("Motion system calculations", () => {
  it("returns zero parallax offset when reduced motion is enabled", () => {
    expect(
      computeParallaxOffset({
        elementCenterY: 100,
        viewportHeight: 800,
        speed: 0.2,
        reducedMotion: true,
      }),
    ).toBe(0);
  });

  it("clamps parallax offset to the configured maximum bound", () => {
    const offset = computeParallaxOffset({
      elementCenterY: 3000,
      viewportHeight: 800,
      speed: 0.5,
      maxOffset: DEFAULT_MAX_OFFSET_PX,
    });
    expect(offset).toBe(DEFAULT_MAX_OFFSET_PX);
  });

  it("scales down parallax movement on mobile viewports", () => {
    const desktop = computeParallaxOffset({
      elementCenterY: 600,
      viewportHeight: 800,
      speed: 0.2,
      isMobile: false,
    });
    const mobile = computeParallaxOffset({
      elementCenterY: 600,
      viewportHeight: 800,
      speed: 0.2,
      isMobile: true,
    });
    expect(mobile).toBeCloseTo(desktop * MOBILE_PARALLAX_SCALE, 1);
  });

  it("computes symmetric bounded 3D tilt angles from pointer coordinates", () => {
    const center = computeTiltAngles({ relativeX: 0.5, relativeY: 0.5 });
    expect(center).toEqual({ rotateX: 0, rotateY: 0 });

    const topRight = computeTiltAngles({ relativeX: 1, relativeY: 0, maxDeg: TILT_MAX_DEG });
    expect(topRight.rotateX).toBe(TILT_MAX_DEG);
    expect(topRight.rotateY).toBe(TILT_MAX_DEG);
  });

  it("computes bounded magnetic attraction and returns zero under reduced motion", () => {
    expect(computeMagneticOffset({ relativeX: 0.5, relativeY: 0.5 })).toEqual({ x: 0, y: 0 });
    expect(
      computeMagneticOffset({
        relativeX: 1,
        relativeY: 0,
        strength: MAGNETIC_MAX_OFFSET_PX,
      }),
    ).toEqual({ x: MAGNETIC_MAX_OFFSET_PX, y: -MAGNETIC_MAX_OFFSET_PX });
    expect(
      computeMagneticOffset({
        relativeX: 1,
        relativeY: 1,
        reducedMotion: true,
      }),
    ).toEqual({ x: 0, y: 0 });
  });
});
