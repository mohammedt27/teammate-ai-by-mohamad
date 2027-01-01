import { describe, expect, it } from "vitest";
import * as content from "./content";
import { copy, defaultLanguage } from "./content";

describe("Landing page requirements", () => {
  it("defaults to Arabic", () => {
    expect(defaultLanguage).toBe("ar");
  });

  it("ships no hard-coded demonstration projects or teammate profiles", () => {
    expect("projects" in content).toBe(false);
    expect("teammates" in content).toBe(false);
    expect("filterProjects" in content).toBe(false);
    expect(copy.ar.projectSubtitle).not.toContain("توضيحية");
    expect(copy.en.projectSubtitle.toLowerCase()).not.toContain("demo");
  });

  it("keeps Arabic and English copy keys aligned", () => {
    expect(Object.keys(copy.ar)).toEqual(Object.keys(copy.en));
    expect(Object.keys(copy.ar.projectStatus)).toEqual(Object.keys(copy.en.projectStatus));
    expect(Object.keys(copy.ar.filters)).toEqual(Object.keys(copy.en.filters));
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
