-- 194: Makale Çalışması (6 adımlı 30 dk makale çalışma yöntemi) oturumları
create table if not exists reading_lab_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  session_date date not null default current_date,
  title text not null default '',
  source_kind text not null default 'own',
  source_slug text,
  source_url text,
  article_text text not null default '',
  data jsonb not null default '{}'::jsonb,
  steps_done int[] not null default '{}',
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists reading_lab_sessions_user_idx on reading_lab_sessions(user_id, session_date desc);
alter table reading_lab_sessions enable row level security;
