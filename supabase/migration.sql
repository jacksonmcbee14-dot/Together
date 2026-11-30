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
