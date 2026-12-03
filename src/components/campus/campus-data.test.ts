import { describe, it, expect } from "vitest";
import { campusRooms, findCampusRooms, PLAN_HEIGHT, PLAN_WIDTH } from "./campus-data";
const sourceCodes = [
  "G201",
  "V201",
  "V202",
  "V203",
  "V204",
  "T201",
  "T202",
  "G202",
  "G203",
  "G204",
  "V205",
  "T203",
  "C201",
  "LPH201",
  "C202",
  "C203",
  "V206",
  "C204",
  "G205",
  "G206",
  "C205",
  "LGE201",
  "T204",
  "G207",
  "C206",
  "G208",
];
describe("Authoritative second floor legend", () => {
  it("preserves all 26 numbered locations and original codes in order", () => {
    expect(campusRooms.map((r) => r.number)).toEqual(Array.from({ length: 26 }, (_, i) => i + 1));
    expect(campusRooms.map((r) => r.code)).toEqual(sourceCodes);
  });
  it("keeps all coordinate boundaries and hotspots within the original drawing", () => {
    for (const room of campusRooms) {
      expect(room.center[0]).toBeGreaterThan(0);
      expect(room.center[0]).toBeLessThan(PLAN_WIDTH);
      expect(room.center[1]).toBeGreaterThan(0);
      expect(room.center[1]).toBeLessThan(PLAN_HEIGHT);
      for (const point of room.boundary.split(" ")) {
        const [x, y] = point.split(",").map(Number);
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(PLAN_WIDTH);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(PLAN_HEIGHT);
      }
    }
  });
  it("finds original codes, Arabic names, and Arabic numerals", () => {
    expect(findCampusRooms("lph201").map((r) => r.number)).toEqual([14]);
    expect(findCampusRooms("الشؤون العلمية").map((r) => r.number)).toEqual([26]);
    expect(findCampusRooms("٢٦").map((r) => r.number)).toEqual([26]);
    expect(findCampusRooms("Cybersecurity Classroom 2").map((r) => r.code)).toEqual(["C201"]);
  });
});
