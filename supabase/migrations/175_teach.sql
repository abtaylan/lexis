-- ============================================================
-- LEXIS TEACH — Faz 1: şema + RLS (bkz. LEXIS_TEACH_KURUM_PLATFORMU_GOREV.md)
-- Migration: 175_teach.sql
-- ============================================================
-- Mevcut organizations / organization_members üzerine kurulur.
-- Yazma işlemleri backend service-role client'tan geçer; buradaki
-- politikalar yalnız okuma savunmasıdır.
-- ============================================================

-- ── 1) Kurum: Teach anlaşması bayrağı, teacher rolü ─────────
alter table public.organizations
  add column if not exists teach_enabled boolean not null default false;

comment on column public.organizations.teach_enabled is
  'Teach anlaşması yapıldı mı (admin açar). Açıksa owner/admin/teacher sınırsız sınıf ve öğrenci ekler.';

alter table public.organization_members
  drop constraint if exists organization_members_role_check;
alter table public.organization_members
  add constraint organization_members_role_check
  check (role in ('owner', 'admin', 'teacher', 'member'));

-- Üyelik Teach davet koduyla mı oluştu (sınıftan ayrılınca geri alınır).
alter table public.organization_members
  add column if not exists via_teach boolean not null default false;

-- ── 2) 043'teki kendine referanslı RLS politikasının düzeltmesi ──
create or replace function public.org_role(p_org uuid)
returns text language sql stable security definer set search_path = public as $$
  select role::text from public.organization_members
  where org_id = p_org and user_id = auth.uid()
$$;

drop policy if exists "organizations_select_members" on public.organizations;
create policy "organizations_select_members" on public.organizations
  for select using (public.org_role(id) is not null);

drop policy if exists "organization_members_select_same_org" on public.organization_members;
create policy "organization_members_select_same_org" on public.organization_members
  for select using (
    user_id = auth.uid()
    or public.org_role(org_id) in ('owner', 'admin', 'teacher')
  );

-- ── 3) Tablolar ─────────────────────────────────────────────
create table public.teach_classes (
  id              uuid primary key default gen_random_uuid(),
  org_id          uuid not null references public.organizations(id) on delete cascade,
  owner_id        uuid references public.profiles(id) on delete set null,
  name            text not null check (char_length(name) between 2 and 80),
  target_language text not null default 'en',
  level           text check (level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  exam_type       text,
  archived        boolean not null default false,
  created_at      timestamptz not null default now()
);
create index teach_classes_org_idx on public.teach_classes(org_id);
create index teach_classes_owner_idx on public.teach_classes(owner_id);

create table public.teach_class_members (
  class_id  uuid not null references public.teach_classes(id) on delete cascade,
  user_id   uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, user_id)
);
create index teach_class_members_user_idx on public.teach_class_members(user_id);

create table public.teach_invites (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.teach_classes(id) on delete cascade,
  code       text not null unique,
  expires_at timestamptz,
  max_uses   integer check (max_uses > 0),
  uses       integer not null default 0,
  active     boolean not null default true,
  created_at timestamptz not null default now()
);
create index teach_invites_class_idx on public.teach_invites(class_id);

create table public.teach_assignments (
  id           uuid primary key default gen_random_uuid(),
  class_id     uuid not null references public.teach_classes(id) on delete cascade,
  created_by   uuid references public.profiles(id) on delete set null,
  type         text not null check (type in ('word_set', 'exam_set', 'game', 'lesson', 'essay', 'book')),
  title        text not null check (char_length(title) between 2 and 120),
  instructions text,
  payload      jsonb not null default '{}',
  due_at       timestamptz,
  -- false: tüm sınıf (sonradan katılan da görür); true: yalnız teach_assignment_targets
  targeted     boolean not null default false,
  created_at   timestamptz not null default now()
);
create index teach_assignments_class_idx on public.teach_assignments(class_id);

create table public.teach_assignment_targets (
  assignment_id uuid not null references public.teach_assignments(id) on delete cascade,
  user_id       uuid not null references public.profiles(id) on delete cascade,
  primary key (assignment_id, user_id)
);

create table public.teach_submissions (
  assignment_id uuid not null references public.teach_assignments(id) on delete cascade,
  user_id       uuid not null references public.profiles(id) on delete cascade,
  status        text not null default 'completed' check (status in ('in_progress', 'completed')),
  score         integer check (score between 0 and 100),
  correct       integer not null default 0 check (correct >= 0),
  total         integer not null default 0 check (total >= 0),
  duration_sec  integer not null default 0 check (duration_sec >= 0),
  attempts      integer not null default 1,
  detail        jsonb not null default '{}',
  finished_at   timestamptz,
  primary key (assignment_id, user_id)
);
create index teach_submissions_user_idx on public.teach_submissions(user_id);

create table public.teach_timetable_entries (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.teach_classes(id) on delete cascade,
  weekday    smallint not null check (weekday between 1 and 7),
  start_time time not null,
  end_time   time not null,
  title      text not null,
  room       text,
  note       text,
  check (end_time > start_time)
);
create index teach_timetable_class_idx on public.teach_timetable_entries(class_id);

-- Sınav takvimi (exam_calendar) 174_exam_calendar_plans.sql'de tanımlı.

-- ── 4) RLS yardımcıları (politikalar birbirini sorgulamasın) ──
create or replace function public.teach_can_manage_class(p_class uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.teach_classes c
    join public.organization_members m on m.org_id = c.org_id and m.user_id = auth.uid()
    where c.id = p_class
      and (m.role in ('owner', 'admin') or (m.role = 'teacher' and c.owner_id = auth.uid()))
  )
$$;

create or replace function public.teach_is_student(p_class uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.teach_class_members
    where class_id = p_class and user_id = auth.uid()
  )
$$;

create or replace function public.teach_can_see_assignment(p_assignment uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.teach_assignments a
    where a.id = p_assignment
      and (
        public.teach_can_manage_class(a.class_id)
        or (
          public.teach_is_student(a.class_id)
          and (not a.targeted or exists (
            select 1 from public.teach_assignment_targets t
            where t.assignment_id = a.id and t.user_id = auth.uid()
          ))
        )
      )
  )
$$;

alter table public.teach_classes            enable row level security;
alter table public.teach_class_members      enable row level security;
alter table public.teach_invites            enable row level security;
alter table public.teach_assignments        enable row level security;
alter table public.teach_assignment_targets enable row level security;
alter table public.teach_submissions        enable row level security;
alter table public.teach_timetable_entries  enable row level security;

create policy teach_classes_select on public.teach_classes for select
  using (public.teach_can_manage_class(id) or public.teach_is_student(id));
create policy teach_class_members_select on public.teach_class_members for select
  using (user_id = auth.uid() or public.teach_can_manage_class(class_id));
create policy teach_invites_select on public.teach_invites for select
  using (public.teach_can_manage_class(class_id));
create policy teach_assignments_select on public.teach_assignments for select
  using (public.teach_can_see_assignment(id));
create policy teach_targets_select on public.teach_assignment_targets for select
  using (user_id = auth.uid() or exists (
    select 1 from public.teach_assignments a
    where a.id = assignment_id and public.teach_can_manage_class(a.class_id)
  ));
create policy teach_submissions_select on public.teach_submissions for select
  using (user_id = auth.uid() or exists (
    select 1 from public.teach_assignments a
    where a.id = assignment_id and public.teach_can_manage_class(a.class_id)
  ));
create policy teach_timetable_select on public.teach_timetable_entries for select
  using (public.teach_can_manage_class(class_id) or public.teach_is_student(class_id));

-- ── 5) Koda katılma / sınıftan ayrılma (tek işlem, yarışsız) ──
-- Hata mesajları backend'de HTTP koduna çevrilir.
create or replace function public.teach_join_class(p_code text, p_user uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_inv   public.teach_invites%rowtype;
  v_class public.teach_classes%rowtype;
  v_org   public.organizations%rowtype;
begin
  select * into v_inv from public.teach_invites where code = upper(trim(p_code)) for update;
  if not found or not v_inv.active then raise exception 'TEACH_CODE_INVALID'; end if;

  select * into v_class from public.teach_classes where id = v_inv.class_id;
  if v_class.archived then raise exception 'TEACH_CODE_INVALID'; end if;
  if v_class.owner_id = p_user then raise exception 'TEACH_OWN_CLASS'; end if;

  -- Zaten sınıfta: kullanım sayılmaz (kod süresi dolmuş olsa da sorun değil).
  if exists (select 1 from public.teach_class_members where class_id = v_class.id and user_id = p_user) then
    return v_class.id;
  end if;

  if v_inv.expires_at is not null and v_inv.expires_at < now() then raise exception 'TEACH_CODE_EXPIRED'; end if;
  if v_inv.max_uses is not null and v_inv.uses >= v_inv.max_uses then raise exception 'TEACH_CODE_FULL'; end if;

  select * into v_org from public.organizations where id = v_class.org_id;
  if not v_org.teach_enabled or (v_org.expires_at is not null and v_org.expires_at < now()) then
    raise exception 'TEACH_NOT_ACTIVE';
  end if;

  insert into public.organization_members (org_id, user_id, role, via_teach)
  values (v_class.org_id, p_user, 'member', true)
  on conflict (org_id, user_id) do nothing;

  insert into public.teach_class_members (class_id, user_id) values (v_class.id, p_user);
  update public.teach_invites set uses = uses + 1 where id = v_inv.id;
  return v_class.id;
end $$;

create or replace function public.teach_leave_class(p_class uuid, p_user uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_org uuid;
begin
  select org_id into v_org from public.teach_classes where id = p_class;
  delete from public.teach_class_members where class_id = p_class and user_id = p_user;
  -- Kurumda başka sınıfı kalmayan, koda katılarak gelmiş öğrencinin kurum üyeliği de kalkar.
  if not exists (
    select 1 from public.teach_class_members cm
    join public.teach_classes c on c.id = cm.class_id
    where c.org_id = v_org and cm.user_id = p_user
  ) then
    delete from public.organization_members
    where org_id = v_org and user_id = p_user and role = 'member' and via_teach;
  end if;
end $$;

revoke all on function public.teach_join_class(text, uuid) from public, anon, authenticated;
revoke all on function public.teach_leave_class(uuid, uuid) from public, anon, authenticated;
grant execute on function public.teach_join_class(text, uuid) to service_role;
grant execute on function public.teach_leave_class(uuid, uuid) to service_role;

-- Kurumdan çıkarılan kullanıcı o kurumun sınıflarından da düşer.
create or replace function public.teach_drop_classes_on_org_leave()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from public.teach_class_members cm
  using public.teach_classes c
  where c.id = cm.class_id and c.org_id = old.org_id and cm.user_id = old.user_id;
  return old;
end $$;

create trigger teach_org_member_removed
  after delete on public.organization_members
  for each row execute function public.teach_drop_classes_on_org_leave();
