-- TEAMMATE AI — initial product schema, triggers, indexes, and Row Level Security.
-- Apply with: supabase db push  (or paste into Supabase SQL Editor).
-- Safe to re-run: policies and triggers are recreated idempotently.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 2 and 80),
  bio text not null default '' check (char_length(bio) <= 600),
  university text not null default '' check (char_length(university) <= 120),
  major text not null default '' check (char_length(major) <= 120),
  skills text[] not null default '{}',
  interests text[] not null default '{}',
  language text not null default 'ar' check (language in ('ar', 'en')),
  profile_role text check (profile_role is null or profile_role in ('owner', 'collaborator')),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 3 and 120),
  summary text not null check (char_length(btrim(summary)) between 10 and 1200),
  category text not null check (category in ('ai', 'green', 'community')),
  required_skills text[] not null default '{}',
  status text not null default 'recruiting' check (status in ('recruiting', 'active', 'completed')),
  max_members integer not null default 5 check (max_members between 2 and 50),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_members (
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create table if not exists public.project_applications (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  applicant_id uuid not null references public.profiles (id) on delete cascade,
  message text not null default '' check (char_length(message) <= 600),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, applicant_id)
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index if not exists profiles_skills_gin on public.profiles using gin (skills);
create index if not exists profiles_onboarding_idx on public.profiles (onboarding_completed);
create index if not exists projects_category_status_idx on public.projects (category, status);
create index if not exists projects_owner_idx on public.projects (owner_id);
create index if not exists project_members_user_idx on public.project_members (user_id);
create index if not exists project_applications_project_idx
  on public.project_applications (project_id, status);
create index if not exists project_applications_applicant_idx
  on public.project_applications (applicant_id);

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists projects_updated_at on public.projects;
create trigger projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists applications_updated_at on public.project_applications;
create trigger applications_updated_at
  before update on public.project_applications
  for each row execute function public.set_updated_at();

-- Create a profile automatically for every new auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, language)
  values (
    new.id,
    left(
      coalesce(
        nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
        nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
        nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
        'Member'
      ),
      80
    ),
    case when new.raw_user_meta_data ->> 'language' = 'en' then 'en' else 'ar' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- The creator is always the first member of their project.
create or replace function public.add_project_owner_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.project_members (project_id, user_id, role)
  values (new.id, new.owner_id, 'owner')
  on conflict (project_id, user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_project_created on public.projects;
create trigger on_project_created
  after insert on public.projects
  for each row execute function public.add_project_owner_member();

-- Accepting an application adds the applicant as a member, enforcing capacity.
create or replace function public.accept_application_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  member_count integer;
  max_allowed integer;
begin
  if new.status = 'accepted' and old.status is distinct from 'accepted' then
    -- Lock the project row so concurrent acceptances cannot exceed max_members.
    select p.max_members into max_allowed
    from public.projects p
    where p.id = new.project_id
    for update;

    select count(*) into member_count
    from public.project_members
    where project_id = new.project_id;

    if max_allowed is null or member_count >= max_allowed then
      raise exception 'Project is full';
    end if;

    insert into public.project_members (project_id, user_id, role)
    values (new.project_id, new.applicant_id, 'member')
    on conflict (project_id, user_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists on_application_accepted on public.project_applications;
create trigger on_application_accepted
  after update of status on public.project_applications
  for each row execute function public.accept_application_member();

-- Project owners may only change the status of an application, not its identity or message.
create or replace function public.guard_application_update()
returns trigger
language plpgsql
as $$
begin
  if new.id is distinct from old.id
    or new.project_id is distinct from old.project_id
    or new.applicant_id is distinct from old.applicant_id
    or new.message is distinct from old.message
    or new.created_at is distinct from old.created_at then
    raise exception 'Only application status can be updated';
  end if;
  return new;
end;
$$;

drop trigger if exists before_application_update on public.project_applications;
create trigger before_application_update
  before update on public.project_applications
  for each row execute function public.guard_application_update();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.project_applications enable row level security;

-- Profiles: visible to signed-in members for teammate discovery; only editable by owner.
drop policy if exists "Profiles readable by authenticated users" on public.profiles;
create policy "Profiles readable by authenticated users"
  on public.profiles for select to authenticated using (true);

drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile"
  on public.profiles for insert to authenticated with check (id = auth.uid());

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Projects: public catalog, owner-only writes.
drop policy if exists "Projects readable by everyone" on public.projects;
create policy "Projects readable by everyone"
  on public.projects for select to anon, authenticated using (true);

drop policy if exists "Authenticated users create own projects" on public.projects;
create policy "Authenticated users create own projects"
  on public.projects for insert to authenticated with check (owner_id = auth.uid());

drop policy if exists "Project owners update projects" on public.projects;
create policy "Project owners update projects"
  on public.projects for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "Project owners delete projects" on public.projects;
create policy "Project owners delete projects"
  on public.projects for delete to authenticated using (owner_id = auth.uid());

-- Project membership: public roster, owner-managed writes, self-leave.
drop policy if exists "Memberships readable by everyone" on public.project_members;
create policy "Memberships readable by everyone"
  on public.project_members for select to anon, authenticated using (true);

drop policy if exists "Project owners add members" on public.project_members;
create policy "Project owners add members"
  on public.project_members for insert to authenticated
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  );

drop policy if exists "Members leave or owners remove" on public.project_members;
create policy "Members leave or owners remove"
  on public.project_members for delete to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  );

-- Applications: visible only to the applicant and the project owner.
drop policy if exists "Applications visible to applicant and owner" on public.project_applications;
create policy "Applications visible to applicant and owner"
  on public.project_applications for select to authenticated
  using (
    applicant_id = auth.uid()
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  );

drop policy if exists "Authenticated users apply to recruiting projects"
  on public.project_applications;
create policy "Authenticated users apply to recruiting projects"
  on public.project_applications for insert to authenticated
  with check (
    applicant_id = auth.uid()
    and exists (
      select 1 from public.projects p
      where p.id = project_id
        and p.status = 'recruiting'
        and p.owner_id <> auth.uid()
        and (
          select count(*) from public.project_members m
          where m.project_id = p.id
        ) < p.max_members
    )
    and not exists (
      select 1 from public.project_members m
      where m.project_id = project_id and m.user_id = auth.uid()
    )
  );

drop policy if exists "Project owners review applications" on public.project_applications;
create policy "Project owners review applications"
  on public.project_applications for update to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  );
