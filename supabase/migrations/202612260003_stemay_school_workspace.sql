-- STEMay school workspace: classes and staff/learner roster.
-- Apply after 202612260001 and 202612260002 in the STEMay Supabase SQL Editor.

create table if not exists public.school_classes (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  name text not null,
  grade_level text not null,
  academic_year text not null default '2026/2027',
  created_at timestamptz not null default now(),
  unique (school_id, name)
);

create table if not exists public.school_members (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  class_id uuid references public.school_classes(id) on delete set null,
  full_name text not null,
  email text,
  role text not null check (role in ('teacher','student')),
  grade_level text,
  created_at timestamptz not null default now()
);

create index if not exists school_classes_school_idx on public.school_classes(school_id);
create index if not exists school_members_school_role_idx on public.school_members(school_id, role);
create index if not exists school_members_class_idx on public.school_members(class_id);

alter table public.school_classes enable row level security;
alter table public.school_members enable row level security;

drop policy if exists "approved_school_owner_manages_classes" on public.school_classes;
create policy "approved_school_owner_manages_classes" on public.school_classes
  for all to authenticated
  using (exists (
    select 1 from public.schools s
    where s.id = school_classes.school_id
      and s.owner_id = auth.uid()
      and s.status = 'approved'
  ))
  with check (exists (
    select 1 from public.schools s
    where s.id = school_classes.school_id
      and s.owner_id = auth.uid()
      and s.status = 'approved'
  ));

drop policy if exists "approved_school_owner_manages_members" on public.school_members;
create policy "approved_school_owner_manages_members" on public.school_members
  for all to authenticated
  using (exists (
    select 1 from public.schools s
    where s.id = school_members.school_id
      and s.owner_id = auth.uid()
      and s.status = 'approved'
  ))
  with check (
    exists (
      select 1 from public.schools s
      where s.id = school_members.school_id
        and s.owner_id = auth.uid()
        and s.status = 'approved'
    )
    and (
      class_id is null or exists (
        select 1 from public.school_classes c
        where c.id = school_members.class_id
          and c.school_id = school_members.school_id
      )
    )
  );

grant select, insert, update, delete on public.school_classes to authenticated;
grant select, insert, update, delete on public.school_members to authenticated;
