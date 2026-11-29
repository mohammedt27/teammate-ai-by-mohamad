import { describe, expect, it } from "vitest";
import { defaultLanguage, filterProjects, projects, teammates } from "./content";

describe("Landing page requirements", () => {
  it("defaults to Arabic", () => {
    expect(defaultLanguage).toBe("ar");
  });

  it("offers exactly three distinct demonstration projects", () => {
    expect(projects).toHaveLength(3);
    expect(new Set(projects.map((project) => project.id)).size).toBe(3);
  });

  it("returns every project for the all filter", () => {
    expect(filterProjects("all").map((project) => project.id)).toEqual([
      "learning",
      "green",
      "skills",
    ]);
  });

  it("returns only the learning project for the AI filter", () => {
    expect(filterProjects("ai").map((project) => project.id)).toEqual(["learning"]);
  });

  it("returns only the sustainability project for the green filter", () => {
    expect(filterProjects("green").map((project) => project.id)).toEqual(["green"]);
  });

  it("returns only the skill-sharing project for the community filter", () => {
    expect(filterProjects("community").map((project) => project.id)).toEqual(["skills"]);
  });

  it("keeps demonstration profiles distinct and scores within a percentage range", () => {
    expect(new Set(teammates.map((person) => person.id)).size).toBe(3);
    for (const person of teammates) {
      expect(person.match).toBeGreaterThanOrEqual(0);
      expect(person.match).toBeLessThanOrEqual(100);
    }
  });
});
