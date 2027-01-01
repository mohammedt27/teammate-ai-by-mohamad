import { describe, expect, it } from "vitest";
import { cleanTags, rankTeammates, scoreMatch } from "./matching";
import type { Profile } from "./types";

function profile(overrides: Partial<Profile> & { id: string }): Profile {
  return {
    display_name: "Member",
    bio: "",
    university: "",
    major: "",
    skills: [],
    interests: [],
    language: "ar",
    profile_role: "collaborator",
    avatar_url: "",
    project_idea: "",
    looking_for: "",
    portfolio_url: "",
    onboarding_completed: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("product matching", () => {
  it("cleans and deduplicates tags case-insensitively", () => {
    expect(cleanTags([" React ", "react", "", "TypeScript"])).toEqual(["React", "TypeScript"]);
  });

  it("scores overlapping and complementary skills deterministically", () => {
    const candidate = profile({
      id: "p1",
      skills: ["react", "Figma", "Python"],
      interests: ["education"],
      bio: "Builder",
      university: "Kirkuk",
      major: "AI",
    });
    const match = scoreMatch(candidate, {
      skills: ["React", "Node.js"],
      interests: ["Education"],
    });

    expect(match.matchedSkills).toEqual(["react"]);
    expect(match.complementarySkills).toEqual(["Figma", "Python"]);
    expect(match.matchedInterests).toEqual(["education"]);
    expect(match.reason).toBe("shared_and_complementary");
    expect(match.score).toBeGreaterThan(40);
    expect(match.score).toBeLessThanOrEqual(100);
  });

  it("rewards complementary roles when role preference is supplied", () => {
    const collaborator = profile({ id: "p2", profile_role: "collaborator", skills: [] });
    const plain = scoreMatch(collaborator, { skills: ["React"] });
    const complementary = scoreMatch(collaborator, { skills: ["React"] }, { preferRole: "owner" });
    expect(complementary.score).toBe(plain.score + 15);
    expect(complementary.score).toBeLessThanOrEqual(100);
    expect(complementary.reason).toBe("role_complement");
  });

  it("ranks completed profiles, excludes the requester, and respects the limit", () => {
    const strong = profile({
      id: "a",
      display_name: "Amina",
      skills: ["React", "Python", "UI/UX"],
      bio: "Hi",
      university: "Uni",
      major: "CS",
    });
    const weak = profile({
      id: "b",
      display_name: "Bilal",
      skills: ["Cooking"],
    });
    const unfinished = profile({
      id: "c",
      display_name: "Completed later",
      skills: ["React", "Python", "UI/UX"],
      onboarding_completed: false,
    });

    const ranked = rankTeammates(
      [weak, unfinished, strong, profile({ id: "me" })],
      {
        skills: ["React", "Python"],
      },
      { excludeUserId: "me", limit: 2 },
    );

    expect(ranked.map((item) => item.profile.id)).toEqual(["a", "b"]);
    expect(ranked[0]?.score ?? 0).toBeGreaterThan(ranked[1]?.score ?? 0);
  });
});
