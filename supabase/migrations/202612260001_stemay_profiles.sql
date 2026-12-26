-- STEMay independent authentication/profile schema
-- Apply this file in the STEMay Supabase project's SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'student'
    check (role in ('student','teacher','parent','admin')),
  preferred_language text not null default 'en'
    check (preferred_language in ('en','am','om')),
  school_name text,
  grade_level text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profile_select_own" on public.profiles;
create policy "profile_select_own" on public.profiles
  for select to authenticated using (auth.uid() = id);

drop policy if exists "profile_insert_own_non_admin" on public.profiles;
create policy "profile_insert_own_non_admin" on public.profiles
  for insert to authenticated
  with check (auth.uid() = id and role in ('student','teacher','parent'));

drop policy if exists "profile_update_own_non_admin" on public.profiles;
create policy "profile_update_own_non_admin" on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id and role <> 'admin');

create or replace function public.stemay_guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null and new.role is distinct from old.role then
    raise exception 'Profile role changes require administrator approval';
  end if;
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists stemay_profile_role_guard on public.profiles;
create trigger stemay_profile_role_guard
before update on public.profiles
for each row execute function public.stemay_guard_profile_role();

create or replace function public.stemay_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text;
  requested_language text;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'role', 'student');
  requested_language := coalesce(new.raw_user_meta_data ->> 'preferred_language', 'en');

  if requested_role not in ('student','teacher','parent') then
    requested_role := 'student';
  end if;
  if requested_language not in ('en','am','om') then
    requested_language := 'en';
  end if;

  insert into public.profiles (id, full_name, role, preferred_language)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    requested_role,
    requested_language
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists stemay_auth_user_created on auth.users;
create trigger stemay_auth_user_created
after insert on auth.users
for each row execute function public.stemay_handle_new_user();

-- The role column is not granted for direct updates by authenticated clients.
revoke update on public.profiles from authenticated;
grant update (full_name, preferred_language, school_name, grade_level)
  on public.profiles to authenticated;
grant select, insert on public.profiles to authenticated;
