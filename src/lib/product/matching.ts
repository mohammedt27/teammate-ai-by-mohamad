import type { MatchTarget, Profile, ProfileRole, TeammateMatch } from "./types";

/** Normalize free-form skill/interest tags for case-insensitive comparison. */
export function normalizeTag(tag: string): string {
  return tag.trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

/** Deduplicate tags while preserving the first spelling and trimming empties. */
export function cleanTags(tags: readonly string[], max = 20): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const tag of tags) {
    const trimmed = tag.trim().replace(/\s+/g, " ");
    const key = normalizeTag(trimmed);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed.slice(0, 40));
    if (result.length >= max) break;
  }
  return result;
}

function intersect(
  candidate: readonly string[],
  target: readonly string[],
): { matched: string[]; remaining: string[] } {
  const targetKeys = new Set(target.map(normalizeTag));
  const matched: string[] = [];
  const remaining: string[] = [];
  for (const item of candidate) {
    if (targetKeys.has(normalizeTag(item))) matched.push(item);
    else remaining.push(item);
  }
  return { matched, remaining };
}

/**
 * Deterministic, explainable teammate scoring over real profile data.
 *
 * Weights: shared target skills (40), complementary skills the target lacks
 * (20), shared interests (25), and profile completeness (15).
 * No external AI service is claimed or required.
 */
export function scoreMatch(
  profile: Profile,
  target: MatchTarget,
  options: { preferRole?: ProfileRole } = {},
): TeammateMatch {
  const targetSkills = cleanTags(target.skills ?? []);
  const targetInterests = cleanTags(target.interests ?? []);
  const profileSkills = cleanTags(profile.skills);
  const profileInterests = cleanTags(profile.interests);

  const skillOverlap = intersect(profileSkills, targetSkills);
  const interestOverlap = intersect(profileInterests, targetInterests);
  const complementarySkills = skillOverlap.remaining.slice(0, 6);

  const sharedSkillPart = targetSkills.length
    ? (skillOverlap.matched.length / targetSkills.length) * 40
    : 0;
  const complementaryPart = targetSkills.length
    ? Math.min(complementarySkills.length / 3, 1) * 20
    : Math.min(profileSkills.length / 3, 1) * 20;
  const interestPart = targetInterests.length
    ? (interestOverlap.matched.length / Math.min(Math.max(targetInterests.length, 1), 3)) * 25
    : 0;
  const profilePart =
    (profile.bio.trim() ? 4 : 0) +
    (profile.university.trim() ? 4 : 0) +
    (profile.major.trim() ? 3 : 0) +
    (profileSkills.length >= 2 ? 4 : 0);

  // Owners are matched with collaborators and vice versa so teams form around
  // complementary intent instead of stacking only project owners together.
  const roleComplement = Boolean(
    options.preferRole && profile.profile_role && profile.profile_role !== options.preferRole,
  );
  const roleBonus = roleComplement ? 15 : 0;

  const score = Math.max(
    0,
    Math.min(
      100,
      Math.round(sharedSkillPart + complementaryPart + interestPart + profilePart + roleBonus),
    ),
  );

  let reason: TeammateMatch["reason"] = "profile";
  if (skillOverlap.matched.length && complementarySkills.length) {
    reason = "shared_and_complementary";
  } else if (skillOverlap.matched.length) {
    reason = "shared_skills";
  } else if (complementarySkills.length) {
    reason = "complementary_skills";
  } else if (interestOverlap.matched.length) {
    reason = "shared_interests";
  } else if (roleComplement) {
    reason = "role_complement";
  }

  return {
    profile,
    score,
    matchedSkills: skillOverlap.matched,
    complementarySkills,
    matchedInterests: interestOverlap.matched,
    reason,
  };
}

/** Rank real profiles for a user or project, excluding the requester. */
export function rankTeammates(
  profiles: readonly Profile[],
  target: MatchTarget,
  options: {
    excludeUserId?: string;
    limit?: number;
    requireOnboarding?: boolean;
    preferRole?: ProfileRole;
  } = {},
): TeammateMatch[] {
  const { excludeUserId, limit = 12, requireOnboarding = true, preferRole } = options;
  return profiles
    .filter(
      (profile) =>
        profile.id !== excludeUserId && (!requireOnboarding || profile.onboarding_completed),
    )
    .map((profile) => scoreMatch(profile, target, preferRole ? { preferRole } : {}))
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.matchedSkills.length - a.matchedSkills.length ||
        a.profile.display_name.localeCompare(b.profile.display_name),
    )
    .slice(0, limit);
}
