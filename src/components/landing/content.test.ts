import { describe, expect, it } from "vitest";
import { copy, defaultLanguage, filterProjects, projects, teammates } from "./content";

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

  it("includes required About Us, Vision, Mission, Co-Founders, IP, and copyright details in both languages", () => {
    for (const lang of ["ar", "en"] as const) {
      const t = copy[lang];
      expect(t.founderName).toContain("Mohammed Tareq");
      expect(t.founderName).toContain("Mumin Mohammed");
      expect(t.founderName).toContain("محمد طارق");
      expect(t.founderName).toContain("مومن محمد");
      expect(t.founderText).toContain("Mohammed Tareq");
      expect(t.founderText).toContain("Mumin Mohammed");
      expect(t.ipIntro).toContain("Mohammed Tareq & Mumin Mohammed");
      expect(t.visionText.length).toBeGreaterThan(20);
      expect(t.missionText.length).toBeGreaterThan(20);
      expect(t.ipItems).toHaveLength(5);
      expect(t.ipRestriction.length).toBeGreaterThan(20);
      expect(t.ipThirdParty.length).toBeGreaterThan(20);
      expect(t.rightsEnglish).toBe("© 2026 TEAMMATE AI. All Rights Reserved.");
      expect(t.founderCopyright).toBe(
        "Created, Designed & Developed by Mohammed Tareq & Mumin Mohammed.",
      );
    }
    expect(copy.en.tagline).toBe("Find Your People. Build Something Greater.");
    expect(copy.en.aboutPhilosophy).toBe(
      "Great ideas become greater when the right people work together.",
    );
    expect(copy.en.founderLabel).toBe("Co-Founders");
    expect(copy.en.founderRole).toBe("Co-Founders & Original Creators");
    expect(copy.ar.founderLabel).toBe("المؤسسان المشاركان");
  });
});
