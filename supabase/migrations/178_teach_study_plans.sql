-- 27 Aralık 2026 — Lexis Teach: sınıfa çalışma programı (Faz 6). Sınıf başına tek plan.
-- Sınav tarihi exam_calendar'dan (174/176) ya da öğretmenin girdiği tarihten gelir.
create table if not exists public.teach_study_plans (
  class_id         uuid primary key references public.teach_classes(id) on delete cascade,
  exam_calendar_id uuid references public.exam_calendar(id) on delete set null,
  exam_name        text not null,
  exam_at          timestamptz not null,
  start_date       date not null,
  items            jsonb not null default '[]',
  updated_at       timestamptz not null default now()
);

alter table public.teach_study_plans enable row level security;
drop policy if exists teach_study_plans_select on public.teach_study_plans;
create policy teach_study_plans_select on public.teach_study_plans for select
  using (public.teach_can_manage_class(class_id) or public.teach_is_student(class_id));
