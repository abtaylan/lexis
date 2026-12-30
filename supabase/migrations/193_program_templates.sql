-- 193: sistem program şablonları (tarihli, gün gün konulu YDS/YÖKDİL programları)
create table if not exists program_templates (
  key text primary key,
  name text not null,
  color text not null default '#378ADD',
  description text,
  exam_date date,
  weeks jsonb not null default '[]'::jsonb,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table program_templates enable row level security;
-- Veri (2027-YDS/1 ve 2027-YÖKDİL/2) 31 Aralık 2026'da study_roadmap_weeks'ten kopyalanarak yüklendi.
