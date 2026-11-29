-- 130: Gramer Cümle Kurma (grammar_sentence) için 13 dilli çeviri tablosu.
-- game_grammar_sentences artık dil-bağımsız "kavram" (topic_tag + level);
-- her dildeki cümle game_grammar_sentence_translations'ta tutulur.
-- Oyun, kullanıcının öğrenilen + ana dilinin ikisinde de yayınlanmış
-- karşılığı olan bir kavram seçer (pick_grammar_sentence). word_hints,
-- İngilizce ipucu listesiyle indeks hizalı dil-başına metin dizisidir.
-- NOT: mevcut en/tr verisinde bazı satırlarda native/target alanları
-- yer değiştirmişti (453 satır) -- geri doldurma ipucu ifadesinin hangi
-- cümlede geçtiğine bakarak İngilizce tarafı belirler; 12 belirsiz satır
-- elle düzeltildi (aşağıda).

create table if not exists public.game_grammar_sentence_translations (
  id uuid primary key default gen_random_uuid(),
  sentence_id uuid not null references public.game_grammar_sentences(id) on delete cascade,
  lang text not null,
  sentence text not null,
  word_hints jsonb not null default '[]'::jsonb,
  status text not null default 'published' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  unique (sentence_id, lang)
);
create index if not exists ggst_lang_status_idx on public.game_grammar_sentence_translations (lang, status);
alter table public.game_grammar_sentence_translations enable row level security;
create policy "ggst_select_published" on public.game_grammar_sentence_translations for select using (status = 'published');
create policy "ggst_admin_all" on public.game_grammar_sentence_translations for all using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- en/tr geri doldurma (ilk ekleme)
insert into public.game_grammar_sentence_translations (sentence_id, lang, sentence, word_hints)
select s.id, 'en', s.target_sentence,
  coalesce((select jsonb_agg(h->>'phrase') from jsonb_array_elements(s.word_hints) h), '[]'::jsonb)
from public.game_grammar_sentences s where s.status = 'published'
on conflict (sentence_id, lang) do nothing;

insert into public.game_grammar_sentence_translations (sentence_id, lang, sentence, word_hints)
select s.id, 'tr', s.native_sentence,
  coalesce((select jsonb_agg(h->>'translation') from jsonb_array_elements(s.word_hints) h), '[]'::jsonb)
from public.game_grammar_sentences s where s.status = 'published'
on conflict (sentence_id, lang) do nothing;

-- Yer değiştirmiş satırların düzeltmesi (ipucu ifadesi / Türkçe karakter sezgisi)
with classified as (
  select s.id, s.target_sentence, s.native_sentence,
    case
      when s.word_hints->0->>'phrase' is not null and position(lower(s.word_hints->0->>'phrase') in lower(s.target_sentence)) > 0 then 'target'
      when s.word_hints->0->>'phrase' is not null and position(lower(s.word_hints->0->>'phrase') in lower(s.native_sentence)) > 0 then 'native'
      when s.native_sentence ~ '[çğıöşüÇĞİÖŞÜ]' then 'target'
      when s.target_sentence ~ '[çğıöşüÇĞİÖŞÜ]' then 'native'
      else 'unknown' end as en_side
  from public.game_grammar_sentences s where s.status='published')
update public.game_grammar_sentence_translations t
set sentence = case when (t.lang='en') = (c.en_side='target') then c.target_sentence else c.native_sentence end
from classified c where t.sentence_id = c.id and t.lang in ('en','tr') and c.en_side <> 'unknown';

-- 12 belirsiz satır: elle (5'inde İngilizce native_sentence'te, 7'sinde target_sentence'te)
update public.game_grammar_sentence_translations t
set sentence = case when (t.lang='en') = (not (s.id in (
    '700af271-daba-45fa-8b9b-aa614ff2b11a','4d7eb3b2-64e6-49b6-8828-e1d4778d322e',
    'dfacebd1-c39b-4e10-9a78-3cfa747d2bac','24b370e9-76a5-4af2-b571-fc427bef1bcf',
    '4bae86a4-abe0-4be0-93f8-7db124bd76a4'))) then s.target_sentence else s.native_sentence end
from public.game_grammar_sentences s
where t.sentence_id = s.id and t.lang in ('en','tr') and s.id in (
  'c167dbed-59f5-4b69-8870-dab45f8b1292','166d8d1f-92c5-49cf-b90c-e67b65e0c5b5',
  '700af271-daba-45fa-8b9b-aa614ff2b11a','4d7eb3b2-64e6-49b6-8828-e1d4778d322e',
  '82360920-0cbb-4b4e-aaaa-e1156179ad7c','4a141597-aafa-4392-91a7-80aa81a732ac',
  'f9697c6d-6fdf-44f4-8d29-99d1d44c95ae','f898e78b-a632-4bec-a448-bf171a8a2071',
  '7e1f8515-b217-44ca-8158-110669eec015','dfacebd1-c39b-4e10-9a78-3cfa747d2bac',
  '24b370e9-76a5-4af2-b571-fc427bef1bcf','4bae86a4-abe0-4be0-93f8-7db124bd76a4');

create or replace function public.pick_grammar_sentence(p_learning text, p_native text, p_attempted uuid[] default '{}')
returns table (id uuid, topic_tag text, level text, learning_sentence text, native_sentence text, learning_hints jsonb, native_hints jsonb)
language sql stable as $$
  select s.id, s.topic_tag, s.level, tl.sentence, tn.sentence, tl.word_hints, tn.word_hints
  from public.game_grammar_sentences s
  join public.game_grammar_sentence_translations tl on tl.sentence_id = s.id and tl.lang = p_learning and tl.status = 'published'
  join public.game_grammar_sentence_translations tn on tn.sentence_id = s.id and tn.lang = p_native and tn.status = 'published'
  where s.status = 'published' and not (s.id = any(coalesce(p_attempted, '{}')))
  order by random()
  limit 1;
$$;
