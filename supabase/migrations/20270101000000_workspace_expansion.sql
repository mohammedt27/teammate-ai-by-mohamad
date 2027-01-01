-- TEAMMATE AI — workspace expansion: profile/project media, team management,
-- messaging, notifications, invites, moderation, account deletion, public stats.
-- Safe to re-run. Apply after 20261231140000_profile_role.sql.

-- ---------------------------------------------------------------------------
-- Profile & project columns
-- ---------------------------------------------------------------------------
alter table public.profiles add column if not exists avatar_url text not null default '';
alter table public.profiles add column if not exists project_idea text not null default '';
alter table public.profiles add column if not exists looking_for text not null default '';
alter table public.profiles add column if not exists portfolio_url text not null default '';
alter table public.projects add column if not exists cover_url text not null default '';
alter table public.project_members add column if not exists title text not null default '';

do $$
begin
  alter table public.profiles
    add constraint profiles_avatar_url_len check (char_length(avatar_url) <= 500);
exception when duplicate_object then null;
end $$;
do $$
begin
  alter table public.profiles
    add constraint profiles_project_idea_len check (char_length(project_idea) <= 600);
exception when duplicate_object then null;
end $$;
do $$
begin
  alter table public.profiles
    add constraint profiles_looking_for_len check (char_length(looking_for) <= 300);
exception when duplicate_object then null;
end $$;
do $$
begin
  alter table public.profiles
    add constraint profiles_portfolio_url_len check (char_length(portfolio_url) <= 300);
exception when duplicate_object then null;
end $$;
do $$
begin
  alter table public.projects
    add constraint projects_cover_url_len check (char_length(cover_url) <= 500);
exception when duplicate_object then null;
end $$;
do $$
begin
  alter table public.project_members
    add constraint project_members_title_len check (char_length(title) <= 80);
exception when duplicate_object then null;
end $$;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (
    type in (
      'application_received',
      'application_accepted',
      'application_rejected',
      'invite_received',
      'invite_accepted',
      'invite_declined'
    )
  ),
  project_id uuid references public.projects (id) on delete cascade,
  application_id uuid references public.project_applications (id) on delete cascade,
  invite_id uuid,
  actor_id uuid references public.profiles (id) on delete set null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.project_messages (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);

create table if not exists public.project_invites (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  inviter_id uuid not null references public.profiles (id) on delete cascade,
  invitee_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  unique (project_id, invitee_id)
);

do $$
begin
  alter table public.notifications
    add constraint notifications_invite_fk foreign key (invite_id)
    references public.project_invites (id) on delete cascade;
exception when duplicate_object then null;
end $$;

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_type text not null check (target_type in ('project', 'user')),
  target_id uuid not null,
  reason text not null check (char_length(btrim(reason)) between 2 and 80),
  details text not null default '' check (char_length(details) <= 600),
  status text not null default 'open' check (status in ('open', 'reviewed', 'dismissed')),
  created_at timestamptz not null default now()
);

create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);
create index if not exists project_messages_project_idx on public.project_messages (project_id, created_at);
create index if not exists project_invites_invitee_idx on public.project_invites (invitee_id, status);
create index if not exists reports_target_idx on public.reports (target_type, target_id);
create index if not exists blocks_blocker_idx on public.blocks (blocker_id);

-- ---------------------------------------------------------------------------
-- Triggers: notifications, invite acceptance, rate limiting
-- ---------------------------------------------------------------------------
create or replace function public.notify_user(
  target_user uuid,
  notify_type text,
  project uuid,
  application uuid,
  invite uuid,
  actor uuid
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if target_user is null then return; end if;
  insert into public.notifications (user_id, type, project_id, application_id, invite_id, actor_id)
  values (target_user, notify_type, project, application, invite, actor);
end;
$$;

create or replace function public.notify_application_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  owner uuid;
begin
  select owner_id into owner from public.projects where id = new.project_id;
  perform public.notify_user(
    owner, 'application_received', new.project_id, new.id, null, new.applicant_id
  );
  return new;
end;
$$;

drop trigger if exists on_application_created_notify on public.project_applications;
create trigger on_application_created_notify
  after insert on public.project_applications
  for each row execute function public.notify_application_created();

create or replace function public.notify_application_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status and new.status in ('accepted', 'rejected') then
    perform public.notify_user(
      new.applicant_id,
      case when new.status = 'accepted' then 'application_accepted' else 'application_rejected' end,
      new.project_id,
      new.id,
      null,
      null
    );
  end if;
  return new;
end;
$$;

drop trigger if exists on_application_status_notify on public.project_applications;
create trigger on_application_status_notify
  after update of status on public.project_applications
  for each row execute function public.notify_application_status();

create or replace function public.notify_invite_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.notify_user(
    new.invitee_id, 'invite_received', new.project_id, null, new.id, new.inviter_id
  );
  return new;
end;
$$;

drop trigger if exists on_invite_created_notify on public.project_invites;
create trigger on_invite_created_notify
  after insert on public.project_invites
  for each row execute function public.notify_invite_created();

create or replace function public.notify_invite_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status and new.status in ('accepted', 'declined') then
    perform public.notify_user(
      new.inviter_id,
      case when new.status = 'accepted' then 'invite_accepted' else 'invite_declined' end,
      new.project_id,
      null,
      new.id,
      new.invitee_id
    );
  end if;
  return new;
end;
$$;

drop trigger if exists on_invite_status_notify on public.project_invites;
create trigger on_invite_status_notify
  after update of status on public.project_invites
  for each row execute function public.notify_invite_status();

-- Accepting an invite adds the invitee as a member while respecting capacity.
create or replace function public.accept_project_invite()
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
    values (new.project_id, new.invitee_id, 'member')
    on conflict (project_id, user_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists on_invite_accepted on public.project_invites;
create trigger on_invite_accepted
  after update of status on public.project_invites
  for each row execute function public.accept_project_invite();

-- Cap pending applications per user to curb spam.
create or replace function public.enforce_application_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  pending_count integer;
begin
  select count(*) into pending_count
  from public.project_applications
  where applicant_id = new.applicant_id and status = 'pending';
  if pending_count >= 10 then
    raise exception 'Application rate limit reached';
  end if;
  return new;
end;
$$;

drop trigger if exists before_application_rate_limit on public.project_applications;
create trigger before_application_rate_limit
  before insert on public.project_applications
  for each row execute function public.enforce_application_rate_limit();

-- ---------------------------------------------------------------------------
-- Row Level Security for new tables and member title updates
-- ---------------------------------------------------------------------------
alter table public.notifications enable row level security;
alter table public.project_messages enable row level security;
alter table public.project_invites enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;

drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications"
  on public.notifications for select to authenticated using (user_id = auth.uid());

drop policy if exists "Users update own notifications" on public.notifications;
create policy "Users update own notifications"
  on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Members read project messages" on public.project_messages;
create policy "Members read project messages"
  on public.project_messages for select to authenticated
  using (
    exists (
      select 1 from public.project_members m
      where m.project_id = project_id and m.user_id = auth.uid()
    )
  );

drop policy if exists "Members send project messages" on public.project_messages;
create policy "Members send project messages"
  on public.project_messages for insert to authenticated
  with check (
    author_id = auth.uid()
    and exists (
      select 1 from public.project_members m
      where m.project_id = project_id and m.user_id = auth.uid()
    )
  );

drop policy if exists "Invites visible to inviter and invitee" on public.project_invites;
create policy "Invites visible to inviter and invitee"
  on public.project_invites for select to authenticated
  using (
    inviter_id = auth.uid()
    or invitee_id = auth.uid()
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  );

drop policy if exists "Project owners create invites" on public.project_invites;
create policy "Project owners create invites"
  on public.project_invites for insert to authenticated
  with check (
    inviter_id = auth.uid()
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  );

drop policy if exists "Invitees respond to invites" on public.project_invites;
create policy "Invitees respond to invites"
  on public.project_invites for update to authenticated
  using (invitee_id = auth.uid() and status = 'pending')
  with check (invitee_id = auth.uid());

drop policy if exists "Users create own reports" on public.reports;
create policy "Users create own reports"
  on public.reports for insert to authenticated with check (reporter_id = auth.uid());

drop policy if exists "Users read own reports" on public.reports;
create policy "Users read own reports"
  on public.reports for select to authenticated using (reporter_id = auth.uid());

drop policy if exists "Users manage own blocks" on public.blocks;
create policy "Users manage own blocks"
  on public.blocks for all to authenticated
  using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

drop policy if exists "Project owners update memberships" on public.project_members;
create policy "Project owners update memberships"
  on public.project_members for update to authenticated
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

-- Owners may only edit member titles through the update policy; identity and role are immutable.
create or replace function public.guard_project_member_update()
returns trigger
language plpgsql
as $$
begin
  if new.project_id is distinct from old.project_id
    or new.user_id is distinct from old.user_id
    or new.role is distinct from old.role
    or new.joined_at is distinct from old.joined_at then
    raise exception 'Only member title can be updated';
  end if;
  return new;
end;
$$;

drop trigger if exists before_project_member_update on public.project_members;
create trigger before_project_member_update
  before update on public.project_members
  for each row execute function public.guard_project_member_update();

-- Blocked users cannot apply to projects or be invited to them.
create or replace function public.enforce_block_on_application()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  owner uuid;
begin
  select owner_id into owner from public.projects where id = new.project_id;
  if exists (
    select 1 from public.blocks b
    where (b.blocker_id = owner and b.blocked_id = new.applicant_id)
       or (b.blocker_id = new.applicant_id and b.blocked_id = owner)
  ) then
    raise exception 'Blocked users cannot apply';
  end if;
  return new;
end;
$$;

drop trigger if exists before_application_block_guard on public.project_applications;
create trigger before_application_block_guard
  before insert on public.project_applications
  for each row execute function public.enforce_block_on_application();

create or replace function public.enforce_block_on_invite()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.blocks b
    where (b.blocker_id = new.inviter_id and b.blocked_id = new.invitee_id)
       or (b.blocker_id = new.invitee_id and b.blocked_id = new.inviter_id)
  ) then
    raise exception 'Blocked users cannot be invited';
  end if;
  return new;
end;
$$;

drop trigger if exists before_invite_block_guard on public.project_invites;
create trigger before_invite_block_guard
  before insert on public.project_invites
  for each row execute function public.enforce_block_on_invite();

-- ---------------------------------------------------------------------------
-- RPCs: public stats and account deletion
-- ---------------------------------------------------------------------------
create or replace function public.get_public_stats()
returns jsonb
language sql
security definer
set search_path = public
stable
as $$
  select jsonb_build_object(
    'users', (select count(*) from public.profiles where onboarding_completed = true),
    'projects', (select count(*) from public.projects where status in ('recruiting', 'active'))
  );
$$;
revoke all on function public.get_public_stats() from public;
grant execute on function public.get_public_stats() to anon, authenticated;

create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_own_account() from public;
grant execute on function public.delete_own_account() to authenticated;

-- ---------------------------------------------------------------------------
-- Storage buckets for profile avatars and project covers
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true), ('covers', 'covers', true)
on conflict (id) do nothing;

drop policy if exists "Public read avatars" on storage.objects;
create policy "Public read avatars"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'avatars');

drop policy if exists "Users manage own avatars" on storage.objects;
create policy "Users manage own avatars"
  on storage.objects for all to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Public read covers" on storage.objects;
create policy "Public read covers"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'covers');

drop policy if exists "Users manage own covers" on storage.objects;
create policy "Users manage own covers"
  on storage.objects for all to authenticated
  using (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------------
-- Realtime publication for live updates (safe when already added)
-- ---------------------------------------------------------------------------
do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then null; when undefined_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.project_messages;
exception when duplicate_object then null; when undefined_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.project_invites;
exception when duplicate_object then null; when undefined_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.projects;
exception when duplicate_object then null; when undefined_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.project_applications;
exception when duplicate_object then null; when undefined_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.project_members;
exception when duplicate_object then null; when undefined_object then null;
end $$;

-- ---------------------------------------------------------------------------
-- First-party telemetry: usage events and client error reports (insert-only)
-- ---------------------------------------------------------------------------
create table if not exists public.client_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  session_id text not null default '',
  event text not null check (char_length(event) between 1 and 80),
  route text not null default '' check (char_length(route) <= 300),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists client_events_created_idx on public.client_events (created_at desc);
create index if not exists client_events_event_idx on public.client_events (event, created_at desc);

alter table public.client_events enable row level security;

drop policy if exists "Anyone can log client events" on public.client_events;
create policy "Anyone can log client events"
  on public.client_events for insert to anon, authenticated
  with check (true);

revoke all on public.client_events from anon, authenticated;
grant insert on public.client_events to anon, authenticated;

-- Quick health check for applied schema (callable from SQL editor).
create or replace function public.get_schema_health()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'profile_role', exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'profiles' and column_name = 'profile_role'
    ),
    'profiles_media', exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'profiles' and column_name = 'avatar_url'
    ),
    'projects_cover', exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'projects' and column_name = 'cover_url'
    ),
    'notifications', to_regclass('public.notifications') is not null,
    'project_messages', to_regclass('public.project_messages') is not null,
    'project_invites', to_regclass('public.project_invites') is not null,
    'reports', to_regclass('public.reports') is not null,
    'blocks', to_regclass('public.blocks') is not null,
    'client_events', to_regclass('public.client_events') is not null
  );
$$;
revoke all on function public.get_schema_health() from public;
grant execute on function public.get_schema_health() to anon, authenticated;
