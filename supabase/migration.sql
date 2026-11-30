-- =====================================================================
-- Together — full schema, Row Level Security and realtime.
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Safe to re-run: it only creates what is missing.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Tables ---------------------------------------------------

create table if not exists public.couples (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,
  stage       text not null default 'married' check (stage in ('dating','serious','married')),
  created_by  uuid not null references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now()
);

create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  name          text not null default '',
  couple_id     uuid references public.couples(id) on delete set null,
  last_seen_at  timestamptz not null default now(),
  created_at    timestamptz not null default now()
);

-- Every heart: self-logged actions, appreciations, "felt it" bonuses,
-- chore check-offs and challenge completions.
create table if not exists public.hearts (
  id            uuid primary key default gen_random_uuid(),
  couple_id     uuid not null references public.couples(id) on delete cascade,
  doer_id       uuid not null references auth.users(id) on delete cascade,  -- who gets the credit
  logged_by     uuid not null references auth.users(id) on delete cascade,  -- who tapped the button
  kind          text not null check (kind in ('action','appreciation','felt','chore','challenge')),
  action_key    text,
  label         text not null,
  points        int  not null check (points >= 0),   -- lifetime XP
  warmth        int  not null check (warmth >= 0),   -- what it added to the meter
  note          text,
  ref_heart_id  uuid references public.hearts(id) on delete cascade,
  created_at    timestamptz not null default now()
);
create index if not exists hearts_couple_created on public.hearts (couple_id, created_at desc);
-- One "Felt it" per heart per person.
create unique index if not exists hearts_one_felt on public.hearts (ref_heart_id, logged_by) where kind = 'felt';

create table if not exists public.together_days (
  id          uuid primary key default gen_random_uuid(),
  couple_id   uuid not null references public.couples(id) on delete cascade,
  day         date not null,                 -- America/Denver calendar day
  note        text,
  created_by  uuid not null references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (couple_id, day)
);

create table if not exists public.chores (
  id              uuid primary key default gen_random_uuid(),
  couple_id       uuid not null references public.couples(id) on delete cascade,
  name            text not null,
  assignee_id     uuid references auth.users(id) on delete set null,   -- null = Together
  points          int  not null default 3 check (points between 1 and 10),
  times_per_week  int  not null default 1 check (times_per_week between 1 and 14),
  created_at      timestamptz not null default now()
);

create table if not exists public.chore_checks (
  id          uuid primary key default gen_random_uuid(),
  couple_id   uuid not null references public.couples(id) on delete cascade,
  chore_id    uuid not null references public.chores(id) on delete cascade,
  week_start  date not null,                 -- the Sunday (Denver) this check belongs to
  done_by     uuid not null references auth.users(id) on delete cascade,
  heart_id    uuid references public.hearts(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists chore_checks_week on public.chore_checks (couple_id, week_start);

create table if not exists public.rewards (
  couple_id   uuid not null references public.couples(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  title       text not null,
  target      int  not null default 10 check (target between 1 and 100),
  updated_at  timestamptz not null default now(),
  primary key (couple_id, user_id)
);

create table if not exists public.challenge_progress (
  couple_id     uuid not null references public.couples(id) on delete cascade,
  week_start    date not null,
  progress      int  not null default 0,
  completed_at  timestamptz,
  primary key (couple_id, week_start)
);

create table if not exists public.grocery_items (
  id          uuid primary key default gen_random_uuid(),
  couple_id   uuid not null references public.couples(id) on delete cascade,
  name        text not null,
  qty         text,
  checked     boolean not null default false,
  added_by    uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  checked_at  timestamptz
);
create index if not exists grocery_couple on public.grocery_items (couple_id);

create table if not exists public.favorite_meals (
  couple_id   uuid not null references public.couples(id) on delete cascade,
  meal_id     text not null,
  created_at  timestamptz not null default now(),
  primary key (couple_id, meal_id)
);

-- ---------- Helpers --------------------------------------------------

-- The couple the signed-in user belongs to (null if not paired yet).
create or replace function public.my_couple_id()
returns uuid language sql stable security definer set search_path = public as $$
  select couple_id from public.profiles where id = auth.uid()
$$;

-- A user id is a member of my couple.
create or replace function public.in_my_couple(uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = uid and couple_id is not null and couple_id = public.my_couple_id()
  )
$$;

-- Create a profile automatically on signup (name comes from signup metadata).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Pairing (RPCs) ------------------------------------------

create or replace function public.create_couple()
returns public.couples language plpgsql security definer set search_path = public as $$
declare
  c public.couples;
  new_code text;
  alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';  -- no 0/O/1/I
  i int;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if (select couple_id from profiles where id = auth.uid()) is not null then
    raise exception 'You are already in a couple';
  end if;
  loop
    new_code := '';
    for i in 1..6 loop
      new_code := new_code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from couples where code = new_code);
  end loop;
  insert into couples (code, created_by) values (new_code, auth.uid()) returning * into c;
  update profiles set couple_id = c.id where id = auth.uid();
  return c;
end $$;

create or replace function public.join_couple(join_code text)
returns public.couples language plpgsql security definer set search_path = public as $$
declare
  c public.couples;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if (select couple_id from profiles where id = auth.uid()) is not null then
    raise exception 'You are already in a couple';
  end if;
  select * into c from couples where code = upper(trim(join_code));
  if c.id is null then raise exception 'No couple found with that code'; end if;
  if (select count(*) from profiles where couple_id = c.id) >= 2 then
    raise exception 'That couple is already full';
  end if;
  update profiles set couple_id = c.id where id = auth.uid();
  return c;
end $$;

-- Meter + XP inputs: one row per Denver day with the warmth added that day.
create or replace function public.couple_daily()
returns table (day date, warmth bigint, hearts bigint)
language sql stable security definer set search_path = public as $$
  select (created_at at time zone 'America/Denver')::date as day,
         sum(warmth)::bigint, count(*)::bigint
  from hearts
  where couple_id = public.my_couple_id()
  group by 1 order by 1
$$;

create or replace function public.couple_xp()
returns bigint language sql stable security definer set search_path = public as $$
  select coalesce(sum(points), 0)::bigint from hearts where couple_id = public.my_couple_id()
$$;

grant execute on function public.create_couple() to authenticated;
grant execute on function public.join_couple(text) to authenticated;
grant execute on function public.couple_daily() to authenticated;
grant execute on function public.couple_xp() to authenticated;

-- ---------- Row Level Security ---------------------------------------
-- Rule: you can only see or change rows that belong to your own couple.

alter table public.couples            enable row level security;
alter table public.profiles           enable row level security;
alter table public.hearts             enable row level security;
alter table public.together_days      enable row level security;
alter table public.chores             enable row level security;
alter table public.chore_checks       enable row level security;
alter table public.rewards            enable row level security;
alter table public.challenge_progress enable row level security;
alter table public.grocery_items      enable row level security;
alter table public.favorite_meals     enable row level security;

-- couples: read + update your own (stage). Created only via create_couple().
drop policy if exists couples_select on public.couples;
create policy couples_select on public.couples for select to authenticated
  using (id = public.my_couple_id());
drop policy if exists couples_update on public.couples;
create policy couples_update on public.couples for update to authenticated
  using (id = public.my_couple_id()) with check (id = public.my_couple_id());

-- profiles: see yourself and your partner; edit only yourself, never your couple_id.
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or (couple_id is not null and couple_id = public.my_couple_id()));
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and couple_id is not distinct from public.my_couple_id());

-- hearts: couple members read; you insert as yourself, crediting someone in your couple.
drop policy if exists hearts_select on public.hearts;
create policy hearts_select on public.hearts for select to authenticated
  using (couple_id = public.my_couple_id());
drop policy if exists hearts_insert on public.hearts;
create policy hearts_insert on public.hearts for insert to authenticated
  with check (couple_id = public.my_couple_id() and logged_by = auth.uid() and public.in_my_couple(doer_id));
drop policy if exists hearts_delete on public.hearts;
create policy hearts_delete on public.hearts for delete to authenticated
  using (couple_id = public.my_couple_id() and logged_by = auth.uid());

-- Generic "whole couple can do everything" tables.
do $$
declare t text;
begin
  foreach t in array array['together_days','chores','chore_checks','rewards','challenge_progress','grocery_items','favorite_meals']
  loop
    execute format('drop policy if exists %I on public.%I', t || '_all', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (couple_id = public.my_couple_id()) with check (couple_id = public.my_couple_id())',
      t || '_all', t);
  end loop;
end $$;

-- ---------- Realtime -------------------------------------------------
-- Realtime respects the RLS policies above.
do $$
declare t text;
begin
  foreach t in array array['hearts','together_days','chores','chore_checks','rewards','challenge_progress','grocery_items','favorite_meals','couples','profiles']
  loop
    if not exists (
      select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- Deletes need the full old row so realtime can route them by couple.
alter table public.grocery_items replica identity full;
alter table public.chore_checks  replica identity full;
alter table public.chores        replica identity full;
alter table public.favorite_meals replica identity full;

-- ---------- Per-user preferences (themes) — added for the theme collection ----------
-- Private to each user: your partner can't read it. Purely additive.
create table if not exists public.user_prefs (
  user_id          uuid primary key references auth.users(id) on delete cascade,
  theme            text,
  favorite_themes  text[] not null default '{}',
  updated_at       timestamptz not null default now()
);
alter table public.user_prefs enable row level security;
drop policy if exists user_prefs_own on public.user_prefs;
create policy user_prefs_own on public.user_prefs for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- =====================================================================
-- v3: Today · Pick our night · Surprise dates · Memories · Come, Follow Me · Chores v2
-- Additive only. Safe to re-run.
-- =====================================================================

-- ---------- Date ideas, rounds and PRIVATE votes ----------
create table if not exists public.custom_ideas (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null, blurb text not null default '',
  cost int not null default 0 check (cost between 0 and 2),
  minutes int not null default 60, place text not null default 'either', energy text not null default 'med',
  quick boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.date_rounds (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  started_by uuid not null references auth.users(id) on delete cascade,
  mode text not null default 'two' check (mode in ('two','pass')),
  constraints jsonb not null default '{}',
  ideas text[] not null,
  deal_no int not null default 1,
  status text not null default 'picking' check (status in ('picking','matched','nomatch','closed')),
  matches text[] not null default '{}',
  reveal_id text,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists date_rounds_couple on public.date_rounds (couple_id, created_at desc);

-- Votes: each person can read ONLY their own row (RLS below). Written only via submit_picks().
create table if not exists public.date_votes (
  round_id uuid not null references public.date_rounds(id) on delete cascade,
  deal_no int not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  picks text[] not null default '{}',
  created_at timestamptz not null default now(),
  primary key (round_id, deal_no, user_id)
);

create table if not exists public.saved_ideas (
  couple_id uuid not null references public.couples(id) on delete cascade,
  idea_id text not null,
  source text not null default 'saved' check (source in ('match','saved')),
  created_at timestamptz not null default now(),
  primary key (couple_id, idea_id)
);

-- ---------- Plans and surprise secrets ----------
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  idea_id text,
  title text,                         -- null while a surprise is hidden
  planner_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz,
  surprise boolean not null default false,
  hints text[] not null default '{}', -- what the other partner may see
  location text, details text,        -- null while a surprise is hidden
  revealed_at timestamptz,
  status text not null default 'planned' check (status in ('planned','done','skipped')),
  memory_id uuid,
  created_at timestamptz not null default now()
);
create index if not exists plans_couple on public.plans (couple_id, at);

-- Hidden surprise details: readable/writable by the planner only.
create table if not exists public.plan_secrets (
  plan_id uuid primary key references public.plans(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text, location text, details text
);

-- ---------- Memories (dates, notes, photos) ----------
create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  kind text not null check (kind in ('date','note','photo')),
  plan_id uuid references public.plans(id) on delete set null,
  title text,
  happened_on date not null default ((now() at time zone 'America/Denver')::date),
  photo_path text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists memories_couple on public.memories (couple_id, happened_on desc, created_at desc);
create table if not exists public.memory_notes (
  memory_id uuid not null references public.memories(id) on delete cascade,
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  updated_at timestamptz not null default now(),
  primary key (memory_id, user_id)
);

-- ---------- Come, Follow Me ----------
create table if not exists public.study_days (
  couple_id uuid not null references public.couples(id) on delete cascade,
  day date not null,                       -- couple's local (America/Denver) date
  passage int,                             -- chosen daily passage index (null = suggested)
  done_by uuid references auth.users(id) on delete set null,
  done_at timestamptz,
  primary key (couple_id, day)
);
create table if not exists public.study_notes (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  day date not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

-- ---------- Chores v2 (existing rows keep working) ----------
alter table public.chores add column if not exists freq text not null default 'weekly';
alter table public.chores add column if not exists days int[] not null default '{}';
alter table public.chores add column if not exists owner text not null default 'either';
alter table public.chores add column if not exists next_assignee_id uuid references auth.users(id) on delete set null;
alter table public.chores add column if not exists once_on date;
alter table public.chores add column if not exists archived boolean not null default false;
do $$ begin
  alter table public.chores add constraint chores_freq_chk check (freq in ('daily','weekdays','weekly','once'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.chores add constraint chores_owner_chk check (owner in ('person','either','alternate'));
exception when duplicate_object then null; end $$;
-- Existing chores: an assigned chore belongs to that person; unassigned = either of us.
update public.chores set owner = 'person' where assignee_id is not null and owner = 'either' and freq = 'weekly' and days = '{}';

create table if not exists public.chore_done (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  chore_id uuid not null references public.chores(id) on delete cascade,
  occ text not null,                      -- occurrence key: YYYY-MM-DD, w:YYYY-MM-DD (week) or 'once'
  done_by uuid not null references auth.users(id) on delete cascade,
  assigned_to uuid references auth.users(id) on delete set null,
  covered boolean not null default false,
  heart_id uuid references public.hearts(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (chore_id, occ)                  -- two taps at once = one completion
);
create table if not exists public.chore_moves (
  chore_id uuid not null references public.chores(id) on delete cascade,
  couple_id uuid not null references public.couples(id) on delete cascade,
  occ text not null,
  to_day date not null,
  primary key (chore_id, occ)
);
-- Carry this week's existing check-offs into the new model.
insert into public.chore_done (couple_id, chore_id, occ, done_by, assigned_to, heart_id, created_at)
select cc.couple_id, cc.chore_id, 'w:' || cc.week_start::text, cc.done_by, c.assignee_id, cc.heart_id, cc.created_at
from public.chore_checks cc join public.chores c on c.id = cc.chore_id
where c.freq = 'weekly'
on conflict (chore_id, occ) do nothing;

-- Alternate rotation: advance exactly once per recorded completion, undo on delete.
create or replace function public.chore_rotate() returns trigger language plpgsql security definer set search_path = public as $$
declare c public.chores; other uuid;
begin
  if tg_op = 'INSERT' then
    select * into c from chores where id = new.chore_id;
    if c.owner = 'alternate' and new.assigned_to is not null then
      select id into other from profiles where couple_id = c.couple_id and id <> new.assigned_to limit 1;
      update chores set next_assignee_id = coalesce(other, new.assigned_to) where id = c.id;
    end if;
    return new;
  else
    select * into c from chores where id = old.chore_id;
    if c.owner = 'alternate' and old.assigned_to is not null then
      update chores set next_assignee_id = old.assigned_to where id = c.id;
    end if;
    return old;
  end if;
end $$;
drop trigger if exists chore_done_rotate on public.chore_done;
create trigger chore_done_rotate after insert or delete on public.chore_done for each row execute function public.chore_rotate();

-- ---------- Per-user prefs additions (private) ----------
alter table public.user_prefs add column if not exists pinned text;
alter table public.user_prefs add column if not exists notes_seen_at timestamptz;
alter table public.user_prefs add column if not exists study_reminder boolean not null default false;
alter table public.user_prefs add column if not exists study_time text not null default '21:00';
alter table public.user_prefs add column if not exists tz text not null default 'America/Denver';
alter table public.user_prefs add column if not exists push_sub jsonb;
alter table public.user_prefs add column if not exists last_reminded date;

-- ---------- Functions ----------
create or replace function public.partner_of(uid uuid) returns uuid language sql stable security definer set search_path = public as $$
  select p2.id from profiles p1 join profiles p2 on p2.couple_id = p1.couple_id and p2.id <> p1.id where p1.id = uid limit 1
$$;

-- Submit picks for the current deal. In pass-the-phone mode the phone owner may submit the
-- partner's picks; they can never read them back (date_votes RLS = own rows only).
create or replace function public.submit_picks(p_round uuid, p_picks text[], p_as_partner boolean default false)
returns public.date_rounds language plpgsql security definer set search_path = public as $$
declare r public.date_rounds; voter uuid; a text[]; b text[]; m text[]; n int;
begin
  select * into r from date_rounds where id = p_round for update;
  if r.id is null or r.couple_id <> my_couple_id() then raise exception 'Round not found'; end if;
  if r.status <> 'picking' then return r; end if;
  if p_as_partner then
    if r.mode <> 'pass' then raise exception 'Partner picks only in pass-the-phone mode'; end if;
    voter := partner_of(auth.uid());
  else voter := auth.uid(); end if;
  if voter is null then raise exception 'No partner yet'; end if;
  insert into date_votes (round_id, deal_no, user_id, picks)
  values (r.id, r.deal_no, voter, (select coalesce(array_agg(x), '{}') from unnest(p_picks) x where x = any(r.ideas)))
  on conflict (round_id, deal_no, user_id) do update set picks = excluded.picks, created_at = now();
  select count(*) into n from date_votes where round_id = r.id and deal_no = r.deal_no;
  if n >= 2 then
    select picks into a from date_votes where round_id = r.id and deal_no = r.deal_no order by user_id limit 1;
    select picks into b from date_votes where round_id = r.id and deal_no = r.deal_no order by user_id desc limit 1;
    select coalesce(array_agg(i order by ord), '{}') into m from unnest(r.ideas) with ordinality t(i, ord) where i = any(a) and i = any(b);
    update date_rounds set matches = m,
      status = case when cardinality(m) > 0 then 'matched' else 'nomatch' end,
      reveal_id = case when cardinality(m) > 0 then m[1 + floor(random() * cardinality(m))::int] else null end,
      finished_at = now()
    where id = r.id returning * into r;
  end if;
  return r;
end $$;

-- Who has finished the current deal (never what they picked).
create or replace function public.round_done(p_round uuid) returns table (user_id uuid) language sql stable security definer set search_path = public as $$
  select v.user_id from date_votes v join date_rounds r on r.id = v.round_id and v.deal_no = r.deal_no
  where r.id = p_round and r.couple_id = my_couple_id()
$$;

create or replace function public.redeal_round(p_round uuid, p_ideas text[]) returns public.date_rounds language plpgsql security definer set search_path = public as $$
declare r public.date_rounds;
begin
  update date_rounds set ideas = p_ideas, deal_no = deal_no + 1, status = 'picking', matches = '{}', reveal_id = null, finished_at = null
  where id = p_round and couple_id = my_couple_id() and status = 'nomatch' returning * into r;
  if r.id is null then raise exception 'Round can''t be re-dealt'; end if;
  return r;
end $$;

create or replace function public.reveal_plan(p_plan uuid) returns public.plans language plpgsql security definer set search_path = public as $$
declare p public.plans; s public.plan_secrets;
begin
  select * into s from plan_secrets where plan_id = p_plan and owner_id = auth.uid();
  if s.plan_id is null then raise exception 'Only the planner can reveal this'; end if;
  update plans set title = s.title, location = s.location, details = s.details, revealed_at = now()
  where id = p_plan returning * into p;
  return p;
end $$;

create or replace function public.complete_chore(p_chore uuid, p_occ text, p_assigned uuid)
returns public.chore_done language plpgsql security definer set search_path = public as $$
declare d public.chore_done; c public.chores;
begin
  select * into c from chores where id = p_chore and couple_id = my_couple_id();
  if c.id is null then raise exception 'Chore not found'; end if;
  insert into chore_done (couple_id, chore_id, occ, done_by, assigned_to, covered)
  values (c.couple_id, c.id, p_occ, auth.uid(), p_assigned, p_assigned is not null and p_assigned <> auth.uid())
  on conflict (chore_id, occ) do nothing returning * into d;
  if d.id is null then select * into d from chore_done where chore_id = c.id and occ = p_occ; end if;
  return d;
end $$;

grant execute on function public.submit_picks(uuid, text[], boolean) to authenticated;
grant execute on function public.round_done(uuid) to authenticated;
grant execute on function public.redeal_round(uuid, text[]) to authenticated;
grant execute on function public.reveal_plan(uuid) to authenticated;
grant execute on function public.complete_chore(uuid, text, uuid) to authenticated;

-- ---------- RLS ----------
alter table public.custom_ideas enable row level security;
alter table public.date_rounds enable row level security;
alter table public.date_votes enable row level security;
alter table public.saved_ideas enable row level security;
alter table public.plans enable row level security;
alter table public.plan_secrets enable row level security;
alter table public.memories enable row level security;
alter table public.memory_notes enable row level security;
alter table public.study_days enable row level security;
alter table public.study_notes enable row level security;
alter table public.chore_done enable row level security;
alter table public.chore_moves enable row level security;

do $$
declare t text;
begin
  foreach t in array array['custom_ideas','saved_ideas','memories','study_days','chore_moves']
  loop
    execute format('drop policy if exists %I on public.%I', t || '_all', t);
    execute format('create policy %I on public.%I for all to authenticated using (couple_id = public.my_couple_id()) with check (couple_id = public.my_couple_id())', t || '_all', t);
  end loop;
end $$;

-- Rounds: couple can read, start and delete; status changes only via functions.
drop policy if exists rounds_select on public.date_rounds;
create policy rounds_select on public.date_rounds for select to authenticated using (couple_id = public.my_couple_id());
drop policy if exists rounds_insert on public.date_rounds;
create policy rounds_insert on public.date_rounds for insert to authenticated with check (couple_id = public.my_couple_id() and started_by = auth.uid() and status = 'picking' and deal_no = 1 and matches = '{}');
drop policy if exists rounds_delete on public.date_rounds;
create policy rounds_delete on public.date_rounds for delete to authenticated using (couple_id = public.my_couple_id());

-- Votes: own rows only. No direct writes (submit_picks does that).
drop policy if exists votes_own on public.date_votes;
create policy votes_own on public.date_votes for select to authenticated using (user_id = auth.uid());

-- Plans: couple reads; the planner writes. Secrets: planner only.
drop policy if exists plans_select on public.plans;
create policy plans_select on public.plans for select to authenticated using (couple_id = public.my_couple_id());
drop policy if exists plans_insert on public.plans;
create policy plans_insert on public.plans for insert to authenticated with check (couple_id = public.my_couple_id() and planner_id = auth.uid());
drop policy if exists plans_update on public.plans;
create policy plans_update on public.plans for update to authenticated using (couple_id = public.my_couple_id()) with check (couple_id = public.my_couple_id());
drop policy if exists plans_delete on public.plans;
create policy plans_delete on public.plans for delete to authenticated using (couple_id = public.my_couple_id() and planner_id = auth.uid());
-- A hidden surprise must not get its secret fields written into the shared row.
create or replace function public.plans_guard() returns trigger language plpgsql as $$
begin
  if new.surprise and new.revealed_at is null and (new.title is not null or new.location is not null or new.details is not null) then
    raise exception 'Hidden surprise details belong in plan_secrets';
  end if;
  return new;
end $$;
drop trigger if exists plans_guard on public.plans;
create trigger plans_guard before insert or update on public.plans for each row execute function public.plans_guard();

drop policy if exists secrets_owner on public.plan_secrets;
create policy secrets_owner on public.plan_secrets for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists mnotes_select on public.memory_notes;
create policy mnotes_select on public.memory_notes for select to authenticated using (couple_id = public.my_couple_id());
drop policy if exists mnotes_write on public.memory_notes;
create policy mnotes_write on public.memory_notes for all to authenticated using (user_id = auth.uid() and couple_id = public.my_couple_id()) with check (user_id = auth.uid() and couple_id = public.my_couple_id());

drop policy if exists snotes_select on public.study_notes;
create policy snotes_select on public.study_notes for select to authenticated using (couple_id = public.my_couple_id());
drop policy if exists snotes_write on public.study_notes;
create policy snotes_write on public.study_notes for all to authenticated using (user_id = auth.uid() and couple_id = public.my_couple_id()) with check (user_id = auth.uid() and couple_id = public.my_couple_id());

drop policy if exists chore_done_select on public.chore_done;
create policy chore_done_select on public.chore_done for select to authenticated using (couple_id = public.my_couple_id());
drop policy if exists chore_done_delete on public.chore_done;
create policy chore_done_delete on public.chore_done for delete to authenticated using (couple_id = public.my_couple_id());

-- ---------- Photo storage (private bucket, folder per couple) ----------
insert into storage.buckets (id, name, public) values ('memories', 'memories', false) on conflict (id) do nothing;
drop policy if exists memories_rw on storage.objects;
create policy memories_rw on storage.objects for all to authenticated
  using (bucket_id = 'memories' and (storage.foldername(name))[1] = public.my_couple_id()::text)
  with check (bucket_id = 'memories' and (storage.foldername(name))[1] = public.my_couple_id()::text);

-- ---------- Realtime ----------
do $$
declare t text;
begin
  foreach t in array array['custom_ideas','date_rounds','saved_ideas','plans','memories','memory_notes','study_days','study_notes','chore_done','chore_moves']
  loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
alter table public.saved_ideas replica identity full;
alter table public.chore_done replica identity full;
alter table public.chore_moves replica identity full;
alter table public.memory_notes replica identity full;
alter table public.memories replica identity full;
alter table public.plans replica identity full;
alter table public.date_rounds replica identity full;
alter table public.study_days replica identity full;
alter table public.custom_ideas replica identity full;

-- v3.1: close a round; link a chore completion to its heart; matches are saved explicitly.
create or replace function public.close_round(p_round uuid) returns void language sql security definer set search_path = public as $$
  update date_rounds set status = 'closed' where id = p_round and couple_id = public.my_couple_id() and status in ('matched','nomatch')
$$;
create or replace function public.attach_chore_heart(p_done uuid, p_heart uuid) returns void language sql security definer set search_path = public as $$
  update chore_done set heart_id = p_heart where id = p_done and done_by = auth.uid()
$$;
grant execute on function public.close_round(uuid) to authenticated;
grant execute on function public.attach_chore_heart(uuid, uuid) to authenticated;

-- v3.2: who has finished the current deal (never what they picked) — drives Today's "Make your picks".
alter table public.date_rounds add column if not exists done_users uuid[] not null default '{}';
create or replace function public.round_done_sync() returns trigger language plpgsql security definer set search_path = public as $$
begin
  update date_rounds r set done_users = (select coalesce(array_agg(v.user_id), '{}') from date_votes v where v.round_id = r.id and v.deal_no = r.deal_no)
  where r.id = new.round_id;
  return new;
end $$;
drop trigger if exists date_votes_done on public.date_votes;
create trigger date_votes_done after insert or update on public.date_votes for each row execute function public.round_done_sync();
create or replace function public.redeal_round(p_round uuid, p_ideas text[]) returns public.date_rounds language plpgsql security definer set search_path = public as $$
declare r public.date_rounds;
begin
  update date_rounds set ideas = p_ideas, deal_no = deal_no + 1, status = 'picking', matches = '{}', reveal_id = null, finished_at = null, done_users = '{}'
  where id = p_round and couple_id = my_couple_id() and status = 'nomatch' returning * into r;
  if r.id is null then raise exception 'Round can''t be re-dealt'; end if;
  return r;
end $$;
