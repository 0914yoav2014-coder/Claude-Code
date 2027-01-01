-- PushUp Challenge: everything that computes, or writes across tables.

-- Separate function so tests can move the server clock.
create function private.app_now() returns timestamptz
language sql stable set search_path = '' as $$ select now() $$;

-- ------------------------------------------------------------ progress maths
-- Running totals for every challenge day up to p_up_to.
-- A completed day extends the streak, a rest day leaves it alone, anything else ends it.
-- src/lib/challenge.ts implements the same rules; tests/integration compares the two.
create function private.daily_metrics(p_user uuid, p_up_to date)
returns table (day date, closed boolean, total_reps bigint, completed_days integer, streak integer, closed_days integer)
language plpgsql stable security definer set search_path = '' as $$
declare
  r record;
begin
  total_reps := 0; completed_days := 0; streak := 0; closed_days := 0;
  for r in
    select d::date as day, coalesce(p.completed_reps, 0) as reps,
           coalesce(p.is_completed, false) as done, coalesce(p.is_rest_day, false) as rest
    from generate_series(timestamp '2027-01-01', least(p_up_to, date '2027-12-31')::timestamp, interval '1 day') d
    left join public.daily_progress p on p.user_id = p_user and p.record_date = d::date
    order by d
  loop
    day := r.day;
    closed := r.done or r.rest;
    total_reps := total_reps + r.reps;
    if r.done then
      completed_days := completed_days + 1;
      streak := streak + 1;
    elsif not r.rest then
      streak := 0;
    end if;
    if closed then closed_days := closed_days + 1; end if;
    return next;
  end loop;
end $$;

create function private.refresh_achievements(p_user uuid) returns void
language sql security definer set search_path = '' as $$
  with reached as (
    select a.id, min(m.day) as unlocked_on
    from private.daily_metrics(p_user, (select max(record_date) from public.daily_progress where user_id = p_user)) m
    join public.achievements a on a.threshold <= case a.metric
      when 'completed_days' then m.completed_days
      when 'total_reps'     then m.total_reps
      when 'streak'         then m.streak
      when 'closed_days'    then m.closed_days
    end
    group by a.id
  ), taken_back as (
    -- A corrected typo must also take back what it unlocked.
    delete from public.user_achievements ua
    where ua.user_id = p_user and ua.achievement_id not in (select id from reached)
  )
  insert into public.user_achievements (user_id, achievement_id, unlocked_on)
    select p_user, id, unlocked_on from reached
    on conflict (user_id, achievement_id) do update set unlocked_on = excluded.unlocked_on
      where user_achievements.unlocked_on is distinct from excluded.unlocked_on;
$$;

create function private.on_progress_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare u uuid;
begin
  for u in select distinct user_id from changed loop
    perform private.refresh_achievements(u);
  end loop;
  return null;
end $$;
create trigger achievements_insert after insert on public.daily_progress
  referencing new table as changed for each statement execute function private.on_progress_change();
create trigger achievements_update after update on public.daily_progress
  referencing new table as changed for each statement execute function private.on_progress_change();
create trigger achievements_delete after delete on public.daily_progress
  referencing old table as changed for each statement execute function private.on_progress_change();

-- ----------------------------------------------------------- saving progress
-- The only way to write progress. `p_base_version` is the version the device
-- last saw (0 when it had no record). `p_age_seconds` is how long ago the edit
-- was made; an age instead of a time of day, so a wrong device clock can't decide
-- who wins. Rules, in order:
--   1. Edits made before a challenge reset are dropped.
--   2. Nothing changed on the server since the device looked: apply.
--   3. Something did change: the most recent edit wins.
create function public.save_daily_progress(
  p_date date, p_reps integer, p_is_rest_day boolean, p_base_version integer, p_age_seconds double precision
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me       uuid := auth.uid();
  edited   timestamptz := private.app_now() - make_interval(secs => greatest(p_age_seconds, 0));
  resetted timestamptz;
  cur      public.daily_progress;
begin
  if me is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  -- The latest date anywhere on Earth right now (UTC+14).
  if p_date > (private.app_now() at time zone 'Pacific/Kiritimati')::date then
    raise exception 'future_date' using errcode = '22023';
  end if;

  select reset_at into resetted from public.challenge_members where user_id = me and challenge_id = 'pushup-2027';
  select * into cur from public.daily_progress where user_id = me and record_date = p_date for update;

  if resetted is not null and edited <= resetted then
    return jsonb_build_object('applied', false, 'record', case when cur.user_id is null then null else to_jsonb(cur) end);
  end if;

  if cur.user_id is null then
    if p_base_version > 0 then  -- the record this edit was based on is gone
      return jsonb_build_object('applied', false, 'record', null);
    end if;
    insert into public.daily_progress (user_id, record_date, completed_reps, is_rest_day, edited_at)
      values (me, p_date, p_reps, p_is_rest_day, edited)
      on conflict (user_id, record_date) do nothing
      returning * into cur;
    if cur.user_id is not null then
      return jsonb_build_object('applied', true, 'record', to_jsonb(cur));
    end if;
    -- Another device inserted the same day between our read and our write.
    select * into cur from public.daily_progress where user_id = me and record_date = p_date for update;
  end if;

  if cur.version = p_base_version or edited > cur.edited_at then
    update public.daily_progress
      set completed_reps = p_reps, is_rest_day = p_is_rest_day, version = version + 1,
          edited_at = edited, updated_at = now()
      where user_id = me and record_date = p_date
      returning * into cur;
    return jsonb_build_object('applied', true, 'record', to_jsonb(cur));
  end if;
  return jsonb_build_object('applied', false, 'record', to_jsonb(cur));
end $$;

create function public.reset_challenge() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  update public.challenge_members set reset_at = private.app_now() where user_id = auth.uid();
  delete from public.daily_progress where user_id = auth.uid();
end $$;

-- ------------------------------------------------------------------- account
create function public.is_username_available(p_username text) returns boolean
language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.profiles where username = lower(p_username) and id <> auth.uid());
$$;

create function public.complete_onboarding(p_timezone text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  insert into public.challenge_members (challenge_id, user_id) values ('pushup-2027', auth.uid()) on conflict do nothing;
  update public.user_settings set timezone = p_timezone where user_id = auth.uid();
  update public.profiles set onboarded_at = coalesce(onboarded_at, now()) where id = auth.uid();
end $$;

-- Cascades to every row the account owns. The app removes the avatar file first.
create function public.delete_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- ------------------------------------------------------------------- friends
create function private.new_invite_code() returns text
language sql volatile set search_path = '' as $$
  -- 10 characters of Crockford base32 from 10 random bytes: 50 bits.
  select string_agg(substr('0123456789ABCDEFGHJKMNPQRSTVWXYZ', 1 + (get_byte(b, i) & 31), 1), '')
  from (select extensions.gen_random_bytes(10) as b) s, generate_series(0, 9) i;
$$;

create function public.get_invite_code() returns text
language plpgsql security definer set search_path = '' as $$
declare result text;
begin
  if auth.uid() is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  insert into public.friend_invites (code, inviter_id) values (private.new_invite_code(), auth.uid())
    on conflict (inviter_id) do nothing;
  select code into result from public.friend_invites where inviter_id = auth.uid();
  return result;
end $$;

create function public.renew_invite_code() returns text
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  delete from public.friend_invites where inviter_id = auth.uid();
  return public.get_invite_code();
end $$;

-- Shown on the invitation page before signing in, so it returns only the public card.
create function public.lookup_invite(p_code text)
returns table (username text, avatar_path text, external_avatar_url text, background_color text, is_self boolean, already_friends boolean)
language sql stable security definer set search_path = '' as $$
  select p.username, p.avatar_path, p.external_avatar_url, p.background_color,
         p.id is not distinct from auth.uid(),
         auth.uid() is not null and private.are_friends(p.id, auth.uid())
  from public.friend_invites i join public.profiles p on p.id = i.inviter_id
  where i.code = upper(p_code);
$$;

create function public.accept_invite(p_code text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  inviter uuid;
  inviter_name text;
begin
  if me is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  select p.id, p.username into inviter, inviter_name
    from public.friend_invites i join public.profiles p on p.id = i.inviter_id where i.code = upper(p_code);
  if inviter is null then raise exception 'invite_not_found' using errcode = 'P0002'; end if;
  if inviter = me then raise exception 'own_invite' using errcode = '22023'; end if;
  insert into public.friendships (user_a, user_b) values (least(me, inviter), greatest(me, inviter)) on conflict do nothing;
  return inviter_name;
end $$;

-- Also replaces the caller's invite link, so the old one can't be used to come back.
create function public.remove_friend(p_friend uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  delete from public.friendships
    where user_a = least(auth.uid(), p_friend) and user_b = greatest(auth.uid(), p_friend);
  if found then
    delete from public.reactions
      where (sender_id = auth.uid() and recipient_id = p_friend) or (sender_id = p_friend and recipient_id = auth.uid());
    delete from public.friend_invites where inviter_id = auth.uid();
  end if;
end $$;

-- The caller and their friends, ranked by completed days. NULL means "kept private".
-- If a friend hides today's status, today is left out of their counts as well,
-- otherwise the day counter would give it away.
create function public.get_leaderboard()
returns table (
  user_id uuid, username text, avatar_path text, external_avatar_url text, background_color text,
  is_me boolean, is_visible boolean, shares_history boolean, rank bigint,
  completed_days integer, total_reps bigint, current_streak integer,
  today_target integer, today_completed boolean, today_rest boolean, today_reps integer
)
language sql stable security definer set search_path = '' as $$
  with people as (
    select p.*, s.timezone, s.share_history, p.id = auth.uid() as me,
           p.id = auth.uid() or s.show_on_leaderboard as visible,
           p.id = auth.uid() or s.share_today_status as status_ok,
           p.id = auth.uid() or s.share_reps as reps_ok,
           (private.app_now() at time zone s.timezone)::date as today
    from public.profiles p
    join public.user_settings s on s.user_id = p.id
    where auth.uid() is not null and (p.id = auth.uid() or private.are_friends(p.id, auth.uid()))
  ), scored as (
    select p.*, coalesce(m.completed_days, 0) as days, coalesce(m.total_reps, 0) as reps, coalesce(m.streak, 0) as streak
    from people p
    left join lateral (
      -- Today counts once it is completed; until then the streak is yesterday's.
      select dm.completed_days, dm.total_reps,
             case when dm.day = p.today and not dm.closed then lag(dm.streak, 1, 0) over (order by dm.day) else dm.streak end as streak
      from private.daily_metrics(p.id, case when p.status_ok then p.today else p.today - 1 end) dm
      order by dm.day desc limit 1
    ) m on p.visible
  )
  select s.id, s.username, s.avatar_path, s.external_avatar_url, s.background_color, s.me, s.visible, s.me or s.share_history,
         case when s.visible then rank() over (partition by s.visible order by s.days desc) end,
         case when s.visible then s.days end,
         case when s.visible and s.reps_ok then s.reps end,
         case when s.visible then s.streak end,
         case when s.today between date '2027-01-01' and date '2027-12-31' then s.today - date '2026-12-31' end,
         case when s.status_ok then coalesce(d.is_completed, false) end,
         case when s.status_ok then coalesce(d.is_rest_day, false) end,
         case when s.status_ok and s.reps_ok then coalesce(d.completed_reps, 0) end
  from scored s
  left join public.daily_progress d on d.user_id = s.id and d.record_date = s.today
  order by 9 nulls last, s.username;
$$;

create function public.get_friend_progress(p_friend uuid)
returns table (record_date date, is_completed boolean, is_rest_day boolean, completed_reps integer)
language sql stable security definer set search_path = '' as $$
  select d.record_date, d.is_completed, d.is_rest_day, case when s.share_reps then d.completed_reps end
  from public.daily_progress d
  join public.user_settings s on s.user_id = d.user_id
  where d.user_id = p_friend
    and private.are_friends(p_friend, auth.uid())
    and s.share_history
    and (s.share_today_status or d.record_date < (private.app_now() at time zone s.timezone)::date)
  order by d.record_date;
$$;

-- ------------------------------------------------------------- notifications
-- A device belongs to whoever signed in on it last.
create function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth)
    values (auth.uid(), p_endpoint, p_p256dh, p_auth)
    on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth;
end $$;

-- Called every minute by the send-reminders Edge Function. Marks reminders as
-- sent and returns one row per device. Finished and rest days are skipped.
create function public.claim_due_reminders()
returns table (subscription_id uuid, endpoint text, p256dh text, auth text, slot text, reminder_date date, target integer, completed integer)
language sql volatile security definer set search_path = '' as $$
  with local as (
    select n.*, (private.app_now() at time zone s.timezone) as ts
    from public.notification_preferences n join public.user_settings s using (user_id)
    where n.enabled and exists (select 1 from public.push_subscriptions ps where ps.user_id = n.user_id)
  ), due as (
    select l.user_id, l.ts::date as day, v.slot
    from local l
    cross join lateral (values
      ('main',  l.weekly_times[extract(dow from l.ts)::int + 1]),
      ('extra', case when l.extra_enabled then l.extra_time end)
    ) v (slot, at)
    where v.at is not null
      and l.ts >= l.ts::date + v.at and l.ts < l.ts::date + v.at + interval '10 minutes'
      and l.ts::date between date '2027-01-01' and date '2027-12-31'
      and not exists (select 1 from public.daily_progress d
                      where d.user_id = l.user_id and d.record_date = l.ts::date and (d.is_completed or d.is_rest_day))
  ), claimed as (
    insert into public.reminder_log (user_id, reminder_date, slot)
      select user_id, day, slot from due on conflict do nothing
      returning user_id, reminder_date, slot
  )
  select ps.id, ps.endpoint, ps.p256dh, ps.auth, c.slot, c.reminder_date,
         c.reminder_date - date '2026-12-31',
         coalesce((select d.completed_reps from public.daily_progress d
                   where d.user_id = c.user_id and d.record_date = c.reminder_date), 0)
  from claimed c join public.push_subscriptions ps on ps.user_id = c.user_id;
$$;

-- -------------------------------------------------------------------- grants
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.are_friends(uuid, uuid) to authenticated;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.save_daily_progress(date, integer, boolean, integer, double precision),
  public.reset_challenge(), public.is_username_available(text), public.complete_onboarding(text), public.delete_account(),
  public.get_invite_code(), public.renew_invite_code(), public.accept_invite(text), public.remove_friend(uuid),
  public.get_leaderboard(), public.get_friend_progress(uuid), public.save_push_subscription(text, text, text)
  to authenticated;
grant execute on function public.lookup_invite(text) to anon, authenticated;
grant execute on function public.claim_due_reminders() to service_role;
