-- =====================================================================
-- Love U Meter — Supabase schema
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Safe to run once on a fresh project.
-- =====================================================================

-- ---------- Profiles (one per account) ----------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null check (username ~ '^[A-Za-z0-9_.]{3,20}$'),
  display_name text,
  created_at   timestamptz not null default now()
);
create unique index if not exists profiles_username_lower on public.profiles (lower(username));

alter table public.profiles enable row level security;

create policy "profiles are readable by signed-in users"
  on public.profiles for select to authenticated using (true);

create policy "users update their own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Create the profile automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    new.raw_user_meta_data ->> 'username',
    coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'username')
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Lets the sign-up form check a username before creating the account.
create or replace function public.username_available(name text)
returns boolean language sql security definer set search_path = public stable as $$
  select not exists (select 1 from public.profiles where lower(username) = lower(name));
$$;
grant execute on function public.username_available(text) to anon, authenticated;

-- ---------- Rooms (one per game) ----------
create table if not exists public.rooms (
  id             uuid primary key default gen_random_uuid(),
  host_id        uuid not null references public.profiles (id) on delete cascade,
  guest_id       uuid not null references public.profiles (id) on delete cascade,
  user_low       uuid generated always as (least(host_id, guest_id)) stored,
  user_high      uuid generated always as (greatest(host_id, guest_id)) stored,
  lang           text not null default 'ar' check (lang in ('ar', 'en')),
  status         text not null default 'invited'
                 check (status in ('invited', 'active', 'finished', 'declined', 'cancelled')),
  step           integer not null default 0,
  plan           jsonb not null,
  scores         jsonb,
  background_url text,
  created_at     timestamptz not null default now(),
  finished_at    timestamptz,
  check (host_id <> guest_id)
);
create index if not exists rooms_pair on public.rooms (user_low, user_high, created_at desc);
create index if not exists rooms_guest on public.rooms (guest_id, status);
create index if not exists rooms_host on public.rooms (host_id, status);

alter table public.rooms enable row level security;

create or replace function public.is_room_member(rid uuid)
returns boolean language sql security definer set search_path = public stable as $$
  select exists (
    select 1 from public.rooms r
    where r.id = rid and auth.uid() in (r.host_id, r.guest_id)
  );
$$;

create policy "players see their rooms"
  on public.rooms for select to authenticated
  using (auth.uid() in (host_id, guest_id));

create policy "players create rooms they host"
  on public.rooms for insert to authenticated
  with check (host_id = auth.uid());

create policy "players update their rooms"
  on public.rooms for update to authenticated
  using (auth.uid() in (host_id, guest_id))
  with check (auth.uid() in (host_id, guest_id));

-- ---------- Answers (one row per player per step) ----------
create table if not exists public.room_answers (
  room_id    uuid not null references public.rooms (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  step_key   text not null,
  value      jsonb not null,
  created_at timestamptz not null default now(),
  primary key (room_id, user_id, step_key)
);

alter table public.room_answers enable row level security;

create policy "players see answers in their rooms"
  on public.room_answers for select to authenticated
  using (public.is_room_member(room_id));

create policy "players write their own answers"
  on public.room_answers for insert to authenticated
  with check (user_id = auth.uid() and public.is_room_member(room_id));

create policy "players change their own answers"
  on public.room_answers for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- Questions a couple has already seen (no repeats) ----------
create table if not exists public.used_questions (
  user_low  uuid not null,
  user_high uuid not null,
  qid       text not null,
  used_at   timestamptz not null default now(),
  primary key (user_low, user_high, qid)
);

alter table public.used_questions enable row level security;

create policy "couple reads its used questions"
  on public.used_questions for select to authenticated
  using (auth.uid() in (user_low, user_high));

create policy "couple records its used questions"
  on public.used_questions for insert to authenticated
  with check (auth.uid() in (user_low, user_high));

create policy "couple resets its used questions"
  on public.used_questions for delete to authenticated
  using (auth.uid() in (user_low, user_high));

-- ---------- API access (needed when "Grant API access to new tables" is off) ----------
grant usage on schema public to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.rooms to authenticated;
grant select, insert, update on public.room_answers to authenticated;
grant select, insert, delete on public.used_questions to authenticated;
grant execute on function public.is_room_member(uuid) to authenticated;

-- ---------- Realtime ----------
alter publication supabase_realtime add table public.rooms;
alter publication supabase_realtime add table public.room_answers;

-- ---------- Storage for room backgrounds ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('backgrounds', 'backgrounds', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "players upload backgrounds for their rooms"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'backgrounds'
    and public.is_room_member(((storage.foldername(name))[1])::uuid)
  );

-- ---------- Make the API see the new tables and functions right away ----------
notify pgrst, 'reload schema';
