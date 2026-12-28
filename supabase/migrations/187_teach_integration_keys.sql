-- 28 Aralık 2026 — Lexis Teach: Ders Takip (ve benzeri sistemler) bağlantısı.
-- Sınıf başına tek anahtar; yalnız SHA-256 özeti saklanır. Erişim yalnız backend (service role).
create table if not exists public.teach_integration_keys (
  class_id     uuid primary key references public.teach_classes(id) on delete cascade,
  key_hash     text not null unique,
  created_by   uuid not null,
  created_at   timestamptz not null default now(),
  last_used_at timestamptz
);
alter table public.teach_integration_keys enable row level security;
