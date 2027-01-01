-- PushUp Challenge: tables, constraints, indexes and Row Level Security.
--
-- Conventions
--   * Every table in `public` has RLS enabled and explicit grants.
--   * Progress is only written through the RPCs in the next migration, so the
--     conflict rules for offline edits cannot be bypassed.
--   * Helpers that must never be reachable from the API live in `private`.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- ---------------------------------------------------------------- challenges
create table public.challenges (
  id         text primary key,
  name       text not null,
  start_date date not null,
  end_date   date not null check (end_date >= start_date)
);
insert into public.challenges values
  ('pushup-2027', 'PushUp Challenge 2027', date '2027-01-01', date '2027-12-31');

-- ------------------------------------------------------------------ profiles
-- What friends may see about a person. Private preferences live in user_settings.
create table public.profiles (
  id                  uuid primary key references auth.users (id) on delete cascade,
  username            text not null check (username ~ '^[a-z0-9_]{3,20}$'),
  -- Object name inside the `avatars` bucket; always inside the owner's folder.
  avatar_path         text check (avatar_path is null or split_part(avatar_path, '/', 1) = id::text),
  -- Picture supplied by Google. Restricted to Google's host so a profile can
  -- never make a friend's browser request an arbitrary URL.
  external_avatar_url text check (external_avatar_url is null or external_avatar_url ~ '^https://lh[0-9]\.googleusercontent\.com/'),
  background_color    text check (background_color is null or background_color ~ '^#[0-9a-f]{6}$'),
  onboarded_at        timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint profiles_username_key unique (username)
);

-- ------------------------------------------------------------- user_settings
create table public.user_settings (
  user_id                   uuid primary key references public.profiles (id) on delete cascade,
  timezone                  text not null default 'UTC',
  theme                     text not null default 'dark' check (theme in ('dark', 'light', 'system')),
  -- challenge preferences
  week_starts_on            smallint not null default 1 check (week_starts_on in (0, 1)),
  quick_add                 integer[] not null default '{5,10,25}'
                              check (array_length(quick_add, 1) = 3 and 1 <= all (quick_add) and 500 >= all (quick_add)),
  celebrations              boolean not null default true,
  -- achievements
  show_achievements         boolean not null default true,
  achievement_notifications boolean not null default true,
  -- privacy
  show_on_leaderboard       boolean not null default true,
  share_today_status        boolean not null default true,
  share_reps                boolean not null default true,
  share_history             boolean not null default true,
  updated_at                timestamptz not null default now()
);

-- --------------------------------------------------------- challenge_members
create table public.challenge_members (
  challenge_id text not null references public.challenges (id),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  joined_at    timestamptz not null default now(),
  -- Edits made on any device before this moment are discarded (Reset Challenge).
  reset_at     timestamptz,
  primary key (challenge_id, user_id)
);
create index challenge_members_user_idx on public.challenge_members (user_id);

-- ------------------------------------------------------------ daily_progress
create table public.daily_progress (
  user_id           uuid not null references public.profiles (id) on delete cascade,
  record_date       date not null check (record_date between date '2027-01-01' and date '2027-12-31'),
  completed_reps    integer not null default 0 check (completed_reps between 0 and 5000),
  is_rest_day       boolean not null default false,
  -- Day 1 is 2027-01-01, and day N asks for N push-ups.
  target_reps       integer generated always as (record_date - date '2026-12-31') stored,
  is_completed      boolean generated always as (completed_reps >= (record_date - date '2026-12-31')) stored,
  version           integer not null default 1,
  -- When the person made the edit, which can be long before it reached the server.
  edited_at         timestamptz not null default now(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  -- One record per person per day.
  primary key (user_id, record_date)
);

-- --------------------------------------------------------------- friendships
-- One row per pair; the smaller uuid always comes first.
create table public.friendships (
  user_a     uuid not null references public.profiles (id) on delete cascade,
  user_b     uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_a, user_b),
  check (user_a < user_b)
);
create index friendships_user_b_idx on public.friendships (user_b);

create table public.friend_invites (
  code       text primary key check (code ~ '^[0-9A-HJKMNP-TV-Z]{10}$'),
  inviter_id uuid not null unique references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------- reactions
create table public.reactions (
  id            bigint generated always as identity primary key,
  sender_id     uuid not null references public.profiles (id) on delete cascade,
  recipient_id  uuid not null references public.profiles (id) on delete cascade,
  kind          text not null check (kind in ('great_job', 'keep_going', 'impressive', 'lets_go')),
  reaction_date date not null default ((now() at time zone 'utc')::date),
  created_at    timestamptz not null default now(),
  seen_at       timestamptz,
  check (sender_id <> recipient_id),
  unique (sender_id, recipient_id, reaction_date, kind)
);
create index reactions_recipient_idx on public.reactions (recipient_id, created_at desc);

-- -------------------------------------------------------------- achievements
create table public.achievements (
  id          text primary key,
  name        text not null,
  description text not null,
  metric      text not null check (metric in ('completed_days', 'total_reps', 'streak', 'closed_days')),
  threshold   integer not null check (threshold > 0),
  sort_order  smallint not null unique
);
insert into public.achievements (id, name, description, metric, threshold, sort_order) values
  ('first-step',          'First Step',          'Complete your first daily goal.',                               'completed_days', 1,     1),
  ('one-week',            'One Week',            'Complete 7 daily goals.',                                       'completed_days', 7,     2),
  ('one-month',           'One Month',           'Complete 30 daily goals.',                                      'completed_days', 30,    3),
  ('club-100',            '100 Club',            'Do 100 push-ups in total.',                                     'total_reps',     100,   4),
  ('club-500',            '500 Club',            'Do 500 push-ups in total.',                                     'total_reps',     500,   5),
  ('club-1000',           '1,000 Club',          'Do 1,000 push-ups in total.',                                   'total_reps',     1000,  6),
  ('club-10000',          '10,000 Club',         'Do 10,000 push-ups in total.',                                  'total_reps',     10000, 7),
  ('streak-7',            '7-Day Streak',        'Complete 7 goals in a row. Rest days don''t break a streak.',   'streak',         7,     8),
  ('streak-30',           '30-Day Streak',       'Complete 30 goals in a row. Rest days don''t break a streak.',  'streak',         30,    9),
  ('streak-100',          '100-Day Streak',      'Complete 100 goals in a row. Rest days don''t break a streak.', 'streak',         100,   10),
  ('halfway-there',       'Halfway There',       'Complete 183 daily goals, more than half the year.',            'completed_days', 183,   11),
  ('challenge-completed', 'Challenge Completed', 'Close out all 365 days, each one completed or taken as rest.',  'closed_days',    365,   12);

-- Written only by the database, whenever progress changes.
create table public.user_achievements (
  user_id        uuid not null references public.profiles (id) on delete cascade,
  achievement_id text not null references public.achievements (id) on delete cascade,
  unlocked_on    date not null,
  created_at     timestamptz not null default now(),
  primary key (user_id, achievement_id)
);
create index user_achievements_achievement_idx on public.user_achievements (achievement_id);

-- -------------------------------------------------- notification_preferences
create table public.notification_preferences (
  user_id       uuid primary key references public.profiles (id) on delete cascade,
  enabled       boolean not null default false,
  -- Seven entries, Sunday first. NULL means no reminder on that weekday.
  weekly_times  time[] not null default array['18:00','18:00','18:00','18:00','18:00','18:00','18:00']::time[]
                  check (array_length(weekly_times, 1) = 7 and array_lower(weekly_times, 1) = 1),
  extra_enabled boolean not null default false,
  extra_time    time not null default '21:00',
  updated_at    timestamptz not null default now()
);

create table public.push_subscriptions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  -- The server sends requests to this URL, so only real push services are accepted.
  endpoint   text not null unique constraint push_subscriptions_endpoint_host check (
    endpoint ~ '^https://(fcm\.googleapis\.com|web\.push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)/'
    and length(endpoint) < 2048),
  p256dh     text not null check (length(p256dh) < 200),
  auth       text not null check (length(auth) < 100),
  created_at timestamptz not null default now()
);
create index push_subscriptions_user_idx on public.push_subscriptions (user_id);

-- One row per reminder sent, so a reminder can never go out twice.
create table public.reminder_log (
  user_id       uuid not null references public.profiles (id) on delete cascade,
  reminder_date date not null,
  slot          text not null check (slot in ('main', 'extra')),
  sent_at       timestamptz not null default now(),
  primary key (user_id, reminder_date, slot)
);

-- ------------------------------------------------------------------- helpers
create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger touch before update on public.profiles                 for each row execute function private.touch_updated_at();
create trigger touch before update on public.user_settings            for each row execute function private.touch_updated_at();
create trigger touch before update on public.notification_preferences for each row execute function private.touch_updated_at();

-- security definer: reads friendships without recursing into its own policy.
create function private.are_friends(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.friendships
    where user_a = least(a, b) and user_b = greatest(a, b)
  );
$$;
grant usage on schema private to authenticated;
revoke execute on all functions in schema private from public;
grant execute on function private.are_friends(uuid, uuid) to authenticated;

create function private.valid_timezone() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = new.timezone) then
    new.timezone := coalesce(case when tg_op = 'UPDATE' then old.timezone end, 'UTC');
  end if;
  return new;
end $$;
create trigger check_timezone_insert before insert on public.user_settings for each row execute function private.valid_timezone();
create trigger check_timezone_update before update of timezone on public.user_settings for each row
  when (new.timezone is distinct from old.timezone) execute function private.valid_timezone();

-- Every new account gets a profile and default settings.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  picture text := new.raw_user_meta_data ->> 'avatar_url';
  candidate text;
begin
  loop
    candidate := 'athlete_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
    exit when not exists (select 1 from public.profiles where username = candidate);
  end loop;
  insert into public.profiles (id, username, external_avatar_url)
  values (new.id, candidate, case when picture ~ '^https://lh[0-9]\.googleusercontent\.com/' then picture end);
  insert into public.user_settings (user_id) values (new.id);
  insert into public.notification_preferences (user_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- -------------------------------------------------------- row level security
alter table public.challenges               enable row level security;
alter table public.profiles                 enable row level security;
alter table public.user_settings            enable row level security;
alter table public.challenge_members        enable row level security;
alter table public.daily_progress           enable row level security;
alter table public.friendships              enable row level security;
alter table public.friend_invites           enable row level security;
alter table public.reactions                enable row level security;
alter table public.achievements             enable row level security;
alter table public.user_achievements        enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.push_subscriptions       enable row level security;
alter table public.reminder_log             enable row level security;

-- Start from nothing, then grant exactly what the app uses.
revoke all on all tables in schema public from anon, authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

grant select on public.challenges, public.achievements to authenticated;
create policy "Signed-in users read challenges"   on public.challenges   for select to authenticated using (true);
create policy "Signed-in users read achievements" on public.achievements for select to authenticated using (true);

grant select on public.profiles to authenticated;
grant update (username, avatar_path, external_avatar_url, background_color) on public.profiles to authenticated;
create policy "Read own and friends' profiles" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or private.are_friends(id, (select auth.uid())));
create policy "Update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

grant select on public.user_settings to authenticated;
grant update (timezone, theme, week_starts_on, quick_add, celebrations, show_achievements,
              achievement_notifications, show_on_leaderboard, share_today_status, share_reps, share_history)
  on public.user_settings to authenticated;
create policy "Read own settings" on public.user_settings for select to authenticated using (user_id = (select auth.uid()));
create policy "Update own settings" on public.user_settings for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select on public.challenge_members to authenticated;
create policy "Read own membership" on public.challenge_members for select to authenticated using (user_id = (select auth.uid()));

-- Friends' progress is exposed only through RPCs that apply privacy settings.
grant select on public.daily_progress to authenticated;
create policy "Read own progress" on public.daily_progress for select to authenticated using (user_id = (select auth.uid()));

grant select on public.friendships to authenticated;
create policy "Read own friendships" on public.friendships for select to authenticated
  using ((select auth.uid()) in (user_a, user_b));

-- friend_invites and reminder_log: no grants and no policies, so RPC / service role only.

grant select on public.reactions to authenticated;
grant insert (sender_id, recipient_id, kind) on public.reactions to authenticated;
grant update (seen_at) on public.reactions to authenticated;
create policy "Read reactions sent or received" on public.reactions for select to authenticated
  using ((select auth.uid()) in (sender_id, recipient_id));
create policy "React to friends" on public.reactions for insert to authenticated
  with check (sender_id = (select auth.uid()) and private.are_friends(sender_id, recipient_id));
create policy "Mark received reactions as seen" on public.reactions for update to authenticated
  using (recipient_id = (select auth.uid())) with check (recipient_id = (select auth.uid()));

grant select on public.user_achievements to authenticated;
create policy "Read own achievements" on public.user_achievements for select to authenticated using (user_id = (select auth.uid()));

grant select on public.notification_preferences to authenticated;
grant update (enabled, weekly_times, extra_enabled, extra_time) on public.notification_preferences to authenticated;
create policy "Read own reminders" on public.notification_preferences for select to authenticated using (user_id = (select auth.uid()));
create policy "Update own reminders" on public.notification_preferences for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select, delete on public.push_subscriptions to authenticated;
create policy "Read own devices" on public.push_subscriptions for select to authenticated using (user_id = (select auth.uid()));
create policy "Remove own devices" on public.push_subscriptions for delete to authenticated using (user_id = (select auth.uid()));

-- ----------------------------------------------------------- profile pictures
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1048576, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "List own avatar files" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Upload own avatar" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Delete own avatar" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
