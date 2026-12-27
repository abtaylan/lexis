-- 28 Aralık 2026 — Lexis Teach: yoklama ve duyurular. Erişim yalnız backend (service role): RLS açık, politika yok.
create table public.teach_attendance (
  class_id  uuid not null,
  user_id   uuid not null,
  day       date not null,
  status    text not null check (status in ('present', 'absent', 'late', 'excused')),
  marked_at timestamptz not null default now(),
  primary key (class_id, user_id, day),
  -- Sınıftan ayrılan öğrencinin yoklaması da silinir.
  foreign key (class_id, user_id) references public.teach_class_members(class_id, user_id) on delete cascade
);

create table public.teach_announcements (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.teach_classes(id) on delete cascade,
  author_id  uuid references public.profiles(id) on delete set null,
  title      text not null check (char_length(title) between 2 and 120),
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index teach_announcements_class_idx on public.teach_announcements(class_id, created_at desc);

alter table public.teach_attendance    enable row level security;
alter table public.teach_announcements enable row level security;
