-- Love U Meter v2: gender + PIN sign-up.
-- Run once in Supabase → SQL Editor, after schema.sql.
-- Also: Authentication → Sign In / Providers → Email → turn OFF "Confirm email".

alter table public.profiles add column if not exists gender text;
do $$ begin
  alter table public.profiles add constraint profiles_gender_check check (gender in ('m','f'));
exception when duplicate_object then null; end $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare g text := new.raw_user_meta_data->>'gender';
begin
  insert into public.profiles (id, username, display_name, gender)
  values (
    new.id,
    new.raw_user_meta_data->>'username',
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'username'),
    case when g in ('m','f') then g else null end
  );
  return new;
end $$;

-- Games in progress were built with the v1 steps; v2 changes the step list.
update public.rooms set status = 'cancelled' where status in ('invited', 'active');

notify pgrst, 'reload schema';
