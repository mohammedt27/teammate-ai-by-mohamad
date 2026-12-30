import { describe, expect, it } from "vitest";
import {
  RADAR_CATEGORIES,
  filterRadarSignals,
  isBeamDetecting,
  polarToCartesian,
  radarCopy,
  radarSignals,
  sweepTrailDistanceDeg,
} from "./radar-data";

describe("Innovation Radar data and geometry", () => {
  it("provides demonstration signals across all four required categories", () => {
    expect(RADAR_CATEGORIES).toEqual(["hackathons", "research", "ideas", "challenges"]);
    for (const category of RADAR_CATEGORIES) {
      const matches = filterRadarSignals(category);
      expect(matches.length).toBeGreaterThanOrEqual(2);
      expect(matches.every((signal) => signal.category === category)).toBe(true);
    }
    expect(filterRadarSignals("all").length).toBe(radarSignals.length);
  });

  it("maps polar coordinates inside the radar bounds", () => {
    const north = polarToCartesian(0, 1, 300, 240);
    expect(north).toEqual({ x: 300, y: 60 });

    const east = polarToCartesian(90, 0.5, 300, 240);
    expect(east).toEqual({ x: 420, y: 300 });

    for (const signal of radarSignals) {
      const pt = polarToCartesian(signal.angleDeg, signal.radiusRatio, 300, 248);
      const dist = Math.hypot(pt.x - 300, pt.y - 300);
      expect(dist).toBeGreaterThan(40);
      expect(dist).toBeLessThanOrEqual(248);
    }
  });

  it("detects sweep beam crossings accurately including 360-degree wrap-around", () => {
    expect(sweepTrailDistanceDeg(100, 90)).toBe(10);
    expect(sweepTrailDistanceDeg(5, 355)).toBe(10);
    expect(isBeamDetecting(5, 355, 18)).toBe(true);
    expect(isBeamDetecting(350, 5, 18)).toBe(false);
  });

  it("clearly identifies Innovation Radar content as demonstration data in Arabic and English", () => {
    expect(radarCopy.ar.demoBadge).toContain("توضيح");
    expect(radarCopy.en.demoBadge.toLowerCase()).toContain("demonstration");
    expect(radarCopy.en.demoNote.toLowerCase()).toContain("not live");
  });
});
