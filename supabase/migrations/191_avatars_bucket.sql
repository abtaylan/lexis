-- Profil resimleri: herkese açık okunur; yazma yalnızca backend (service role) üzerinden.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg'])
on conflict (id) do nothing;
