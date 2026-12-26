-- STEMay school registration: independent from all other projects.
-- Apply after 202612260001_stemay_profiles.sql in the STEMay Supabase SQL Editor.

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('student','teacher','parent','school_admin','admin'));

create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null,
  phone text not null,
  city text not null,
  region text not null,
  institution_type text not null default 'Government'
    check (institution_type in ('Government','Private','Community','Other')),
  status text not null default 'pending'
    check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists schools_status_created_idx
  on public.schools(status, created_at desc);

alter table public.schools enable row level security;

drop policy if exists "school_owner_can_read_own" on public.schools;
create policy "school_owner_can_read_own" on public.schools
  for select to authenticated using (auth.uid() = owner_id);

-- No client-side insert/update policies: the trusted auth trigger creates
-- pending registrations from the new account's submitted metadata.
revoke all on public.schools from anon, authenticated;
grant select on public.schools to authenticated;

create or replace function public.stemay_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text;
  requested_language text;
  requested_school_name text;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'role', 'student');
  requested_language := coalesce(new.raw_user_meta_data ->> 'preferred_language', 'en');

  if requested_role not in ('student','teacher','parent','school_admin') then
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

  if requested_role = 'school_admin' then
    requested_school_name := nullif(trim(coalesce(new.raw_user_meta_data ->> 'school_name','')), '');
    if requested_school_name is null then
      raise exception 'School name is required for school registration';
    end if;

    insert into public.schools (owner_id, name, phone, city, region, institution_type)
    values (
      new.id,
      requested_school_name,
      coalesce(new.raw_user_meta_data ->> 'school_phone',''),
      coalesce(new.raw_user_meta_data ->> 'school_city',''),
      coalesce(new.raw_user_meta_data ->> 'school_region',''),
      case
        when new.raw_user_meta_data ->> 'school_type' in ('Government','Private','Community','Other')
          then new.raw_user_meta_data ->> 'school_type'
        else 'Government'
      end
    )
    on conflict (owner_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists stemay_auth_user_created on auth.users;
create trigger stemay_auth_user_created
after insert on auth.users
for each row execute function public.stemay_handle_new_user();
