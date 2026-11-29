-- Günlük 13 dilli sosyal medya içerik paketi: tekrar-önleme kaydı
create table if not exists public.social_content_log (
  id bigserial primary key,
  post_date date not null,
  source_lang text not null,
  target_lang text not null,
  word text not null,
  level text,
  created_at timestamptz not null default now(),
  unique (source_lang, target_lang, word)
);
create index if not exists social_content_log_date_idx on public.social_content_log (post_date desc);
alter table public.social_content_log enable row level security;
comment on table public.social_content_log is 'Günlük 13 dilli sosyal medya içerik paketinde kullanılan kelimelerin tekrar-önleme kaydı (Instagram/Threads/TikTok).';
alter table public.social_content_log add column if not exists package_text text;
