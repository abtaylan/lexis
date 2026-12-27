-- Yazma Atölyesi (Essay Dersleri) — 27 Aralık 2026, bkz. LEXIS_ESSAY_GOREV.md §8.
-- İçerik backend/app/data/essay/ altındaki JSON dosyalarından yüklenir
-- (bkz. backend/app/services/essay_seed.py). RLS deseni 027_grammar_reference.sql ile aynı.

create table essay_tracks (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  learning_lang text not null default 'en',
  name_tr text not null,
  color text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table essay_lessons (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references essay_tracks(id) on delete restrict,
  slug text unique not null,
  learning_lang text not null default 'en',
  title_tr text not null,
  summary_tr text not null,
  level text not null check (level in ('a2', 'b1', 'b2', 'c1')),
  exam_relevance text[] not null default '{}',
  steps jsonb not null default '{}',
  writing_task jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  source_type text not null default 'manual' check (source_type in ('manual', 'ai_draft')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_essay_lessons_track on essay_lessons(track_id);

create table essay_templates (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  track_id uuid not null references essay_tracks(id) on delete restrict,
  learning_lang text not null default 'en',
  title_tr text not null,
  description_tr text not null default '',
  blocks jsonb not null default '[]',
  word_target int not null,
  time_limit_minutes int,
  exam text,
  sample_prompt text,
  model_essay jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index idx_essay_templates_track on essay_templates(track_id);

create table essay_phrases (
  id uuid primary key default gen_random_uuid(),
  learning_lang text not null default 'en',
  category text not null check (category in ('opening', 'transition', 'counter', 'recommend', 'conclusion')),
  text text not null,
  meaning_tr text not null,
  formality text not null check (formality in ('formal', 'neutral', 'business')),
  example text not null,
  tip_tr text,
  tracks text[] not null default '{}',
  blocks text[] not null default '{}',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (learning_lang, text)
);

create table essay_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  template_id uuid references essay_templates(id) on delete set null,
  learning_lang text not null default 'en',
  title text not null default '',
  blocks_content jsonb not null default '[]',
  word_count int not null default 0,
  status text not null default 'draft' check (status in ('draft', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_essay_drafts_user on essay_drafts(user_id, updated_at desc);
create index idx_essay_drafts_template on essay_drafts(template_id);

create table essay_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references essay_lessons(id) on delete cascade,
  step int not null default 1 check (step between 1 and 4),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create index idx_essay_progress_lesson on essay_progress(lesson_id);

alter table essay_tracks enable row level security;
alter table essay_lessons enable row level security;
alter table essay_templates enable row level security;
alter table essay_phrases enable row level security;
alter table essay_drafts enable row level security;
alter table essay_progress enable row level security;

create policy essay_tracks_select_all on essay_tracks for select using (true);
create policy essay_tracks_admin_all on essay_tracks for all using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin'::user_role));

create policy essay_lessons_select_published on essay_lessons for select using (status = 'published');
create policy essay_lessons_admin_all on essay_lessons for all using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin'::user_role));

create policy essay_templates_select_published on essay_templates for select using (status = 'published');
create policy essay_templates_admin_all on essay_templates for all using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin'::user_role));

create policy essay_phrases_select_all on essay_phrases for select using (true);
create policy essay_phrases_admin_all on essay_phrases for all using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin'::user_role));

create policy essay_drafts_owner on essay_drafts for all
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy essay_progress_owner on essay_progress for all
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

insert into essay_tracks (slug, name_tr, color, sort_order) values
  ('exam', 'Sınav Essay', '#FFE8B8', 1),
  ('business', 'İş Yazışması', '#CFE9FF', 2),
  ('academic', 'Akademik Makale', '#DCD3FF', 3),
  ('daily', 'Günlük & Blog', '#CDEFD9', 4);
