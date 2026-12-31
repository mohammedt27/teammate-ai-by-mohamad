import { describe, expect, it } from "vitest";
import { workspaceCopy } from "./workspace-copy";

describe("Workspace bilingual copy", () => {
  it("keeps Arabic RTL and English LTR copy aligned", () => {
    expect(Object.keys(workspaceCopy.ar)).toEqual(Object.keys(workspaceCopy.en));
    expect(Object.keys(workspaceCopy.ar.tabs)).toEqual(Object.keys(workspaceCopy.en.tabs));
    expect(Object.keys(workspaceCopy.ar.errors)).toEqual(Object.keys(workspaceCopy.en.errors));
    expect(Object.keys(workspaceCopy.ar.projects)).toEqual(Object.keys(workspaceCopy.en.projects));
    expect(Object.keys(workspaceCopy.ar.teammates.reason)).toEqual(
      Object.keys(workspaceCopy.en.teammates.reason),
    );
  });

  it("maps every product error code to a localized message", () => {
    for (const language of ["ar", "en"] as const) {
      const errors = workspaceCopy[language].errors;
      for (const code of Object.keys(workspaceCopy.en.errors) as (keyof typeof errors)[]) {
        expect(errors[code].length).toBeGreaterThan(10);
      }
    }
  });

  it("explains the required Supabase setup honestly in both languages", () => {
    expect(workspaceCopy.ar.notConfiguredText).toContain("supabase/migrations");
    expect(workspaceCopy.en.notConfiguredText).toContain("supabase/migrations");
    expect(workspaceCopy.ar.notConfiguredHint).toContain("لا تُعرض أي بيانات وهمية");
    expect(workspaceCopy.en.notConfiguredHint).toContain("No fake data");
  });
});
