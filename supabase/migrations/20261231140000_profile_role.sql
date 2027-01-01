-- Adds the onboarding role question ("project owner" vs. "looking for a team").
-- Nullable so existing profiles are asked the question once on their next visit.
alter table public.profiles
  add column if not exists profile_role text
  check (profile_role is null or profile_role in ('owner', 'collaborator'));
