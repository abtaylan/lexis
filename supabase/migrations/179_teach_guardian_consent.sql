-- 27 Aralık 2026 — Lexis Teach: çocuk modundan katılımda veli onayı (veli PIN'i) kaydı.
alter table public.teach_class_members add column if not exists guardian_consent_at timestamptz;
