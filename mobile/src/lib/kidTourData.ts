// mobile/src/lib/kidTourData.ts — Çocuk modu "Dünya Turu" içerik motoru (13 Aralık 2026).
// İngilizce: MEB 2–8. sınıf temaları (kidsGrammar.ts) + konu kavramı başına ders/soru.
// Diğer 12 dil: CEFR A1–B1 iskeleti (12 tema × 3 konu), her dil kendi örnek cümlelerini verir (kidTourLangs.ts).
// Soru biçimi: örnek cümlede bir kelime boşaltılır, 3 seçenekten doğrusu seçilir. Cümlenin anlamı (gloss) altta gösterilir.
import { KIDS_GRAMMAR, KIDS_GRAMMAR_GRADES } from '@/lib/kidsGrammar';
import { TOUR_LANG_ROWS, type TourRow } from '@/lib/kidTourLangs';
import { TOUR_LANG_ROWS_HI } from '@/lib/kidTourLangsHi';
import { TOUR_ROWS_HI_EXTRA, EN_BASE_ROWS } from '@/lib/kidTourLangsExtra';
import { CONCEPTS_HI, CEFR_THEMES_HI } from '@/lib/kidTourHiConcepts';

export interface TourQuestion {
  stem: string;
  opts: string[];
  ans: number;
}
export interface TourLesson {
  title: string; // tr
  titleEn: string;
  rule?: string; // tr
  ruleEn?: string;
  ex: string; // hedef dilde örnek cümle
  gloss?: string; // tr
  glossEn?: string;
  q?: TourQuestion;
  cid?: string; // kavram kimliği: 'e:<kavram>' (MEB) veya 'c:<sıra>' (CEFR); çeviri için kidTourI18n.ts
}
export interface TourTopic {
  key: string;
  lesson: TourLesson;
}
export interface TourTheme {
  id: string;
  en: string;
  tr: string;
  topics: TourTopic[];
}
export interface TourLevel {
  id: string; // '2'..'8' veya 'A1'..
  label: string;
  themes: TourTheme[];
}
export interface Tour {
  lang: string;
  source: 'meb' | 'cefr';
  levels: TourLevel[];
}

export const TOUR_LANGS: { code: string; name: string; rtl?: boolean }[] = [
  { code: 'en', name: 'English' },
  { code: 'tr', name: 'Türkçe' },
  { code: 'de', name: 'Deutsch' },
  { code: 'fr', name: 'Français' },
  { code: 'es', name: 'Español' },
  { code: 'it', name: 'Italiano' },
  { code: 'pt', name: 'Português' },
  { code: 'nl', name: 'Nederlands' },
  { code: 'ru', name: 'Русский' },
  { code: 'ar', name: 'العربية', rtl: true },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
  { code: 'zh', name: '中文' },
];

function mkQ(row: [string, string, string, string], seed: number): TourQuestion {
  const [ex, ans, w1, w2] = row;
  const stem = ex.replace(ans, '___');
  const all = [ans, w1, w2];
  const shift = seed % 3;
  const opts = [...all.slice(shift), ...all.slice(0, shift)];
  return { stem, opts, ans: opts.indexOf(ans) };
}

// ─────────────── İngilizce (MEB) kavram dersleri ───────────────
// [kuralTr, kuralEn, örnek, doğru, yanlış1, yanlış2]
type EnC = [string, string, string, string, string, string];
const EN_CONCEPTS: Record<string, EnC> = {
  artic: ['a ünsüz, an ünlü sesle başlayan kelimelerin önüne gelir.', 'Use "a" before consonant sounds and "an" before vowel sounds.', "It's an apple.", 'an', 'a', 'some'],
  demo: ['this yakındaki, that uzaktaki şey için kullanılır.', '"This" is for things near you, "that" for things far away.', 'That is my school over there.', 'That', 'This', 'These'],
  who: ['Who kişiyi, What şeyi sorar.', '"Who" asks about people, "what" about things.', 'Who is she? She is my sister.', 'Who', 'What', 'Where'],
  where: ['in, on, at yer bildirir; Türkiye gibi ülkeler için in kullanılır.', 'in, on, at show place; use "in" for countries.', 'We live in Turkey.', 'in', 'on', 'at'],
  name: ['İsmini söylerken My name is… ya da I am… dersin.', 'To say your name: "My name is…" or "I am…".', 'My name is Ayşe.', 'name', 'age', 'colour'],
  imper: ['Emir cümlesi fiille başlar, please nezaket katar.', 'Imperatives start with the verb; "please" makes them polite.', 'Open your book, please.', 'Open', 'Opens', 'Opening'],
  tobe: ['am/is/are özneye göre seçilir: I am, he/she/it is, we/you/they are.', 'Choose am/is/are by subject: I am, he/she/it is, we/you/they are.', 'She is ten years old.', 'is', 'am', 'are'],
  howmany: ['Sayılabilen çoğul isimlerle How many…? sorulur.', 'Use "How many" with countable plural nouns.', 'How many chairs are there?', 'many', 'much', 'a'],
  quant: ['some olumlu, any olumsuz ve soru cümlelerinde kullanılır.', 'Use "some" in positive sentences, "any" in negatives and questions.', "I don't have any pens.", 'any', 'some', 'a'],
  poss: ['my, your, his, her sahiplik bildirir.', 'my, your, his, her show who something belongs to.', 'This is her bag.', 'her', 'she', 'he'],
  canper: ['Can ile yapabilirliği ve izni anlatırız.', '"Can" talks about ability and permission.', 'Can I go outside, please?', 'Can', 'Am', 'Do'],
  havegot: ['have got / has got sahip olmayı anlatır; he/she/it ile has got.', '"have got / has got" shows possession; use "has got" with he/she/it.', 'She has got blue eyes.', 'has', 'have', 'is'],
  there: ['there is tek, there are çoğul şeyler için kullanılır.', '"There is" is for one thing, "there are" for many.', 'There are three books on the desk.', 'are', 'is', 'am'],
  likes: ['like + fiil-ing, sevdiğin etkinliği anlatır.', '"like" + verb-ing talks about activities you enjoy.', 'I like playing football.', 'playing', 'play', 'played'],
  wh: ['What, Where, When, Why, Who soru kelimeleridir.', 'What, Where, When, Why, Who are question words.', 'Why are you late? Because I missed the bus.', 'Why', 'Where', 'Who'],
  sp: ['Alışkanlıklar için geniş zaman: he/she/it ile fiile -s gelir.', 'Simple present is for habits: add -s with he/she/it.', 'He plays tennis every day.', 'plays', 'play', 'playing'],
  pprog: ['Şu an olanlar: am/is/are + fiil-ing.', 'For things happening now: am/is/are + verb-ing.', 'They are watching TV now.', 'watching', 'watch', 'watched'],
  will: ['will ile gelecek ve anlık kararlar anlatılır.', '"will" is for the future and quick decisions.', 'I will help you with your bag.', 'will', 'did', 'am'],
  goingto: ['be going to ile önceden planlanan şeyler anlatılır.', '"be going to" is for plans.', 'We are going to visit our grandma.', 'going', 'go', 'went'],
  must: ['must zorunluluk, mustn’t yasak bildirir.', '"must" shows duty, "mustn’t" shows prohibition.', 'You must wear a seat belt.', 'must', "mustn't", "can't"],
  should: ['should öğüt vermek için kullanılır.', '"should" is used to give advice.', 'You should drink more water.', 'should', "shouldn't", "mustn't"],
  past: ['Geçmiş zaman: fiil-ed ya da düzensiz fiil; was/were.', 'Past simple: verb-ed, irregular verbs, was/were.', 'We visited the museum yesterday.', 'visited', 'visit', 'visiting'],
  usedto: ['used to eskiden yaptığın alışkanlıkları anlatır.', '"used to" talks about past habits.', 'I used to play with dolls.', 'used', 'use', 'using'],
  pastprog: ['Geçmişte o sırada sürmekte olan olay: was/were + fiil-ing.', 'For something in progress in the past: was/were + verb-ing.', 'I was reading when you called.', 'was', 'were', 'am'],
  pperf: ['Present perfect: have/has + fiilin 3. hâli.', 'Present perfect: have/has + past participle.', 'I have finished my homework.', 'finished', 'finish', 'finishing'],
  comp: ['Karşılaştırmada kısa sıfata -er + than gelir.', 'Comparatives: short adjective + -er + than.', 'My bag is bigger than yours.', 'bigger', 'biggest', 'more big'],
  sup: ['En üstünlük: the + sıfat-est.', 'Superlatives: the + adjective-est.', 'She is the fastest runner.', 'fastest', 'faster', 'fast'],
  tags: ['Soru eki: olumlu cümleye olumsuz, olumsuza olumlu eki gelir.', 'Question tags: positive sentence → negative tag, negative → positive.', "You are happy, aren't you?", "aren't", 'are', 'do'],
  cond: ['If + geniş zaman, will + fiil: gerçek olabilecek durum.', 'If + present simple, will + verb: a real possibility.', 'If it rains, we will stay at home.', 'rains', 'will rain', 'rained'],
  gerund: ['enjoy gibi fiillerden sonra fiil-ing gelir.', 'After verbs like "enjoy", use verb-ing.', 'She enjoys swimming.', 'swimming', 'swim', 'to swim'],
  describe: ['Görünüşü anlatırken has/have got kullanırız.', 'To describe looks, we use has/have got.', 'He has short brown hair.', 'has', 'have', 'is'],
};

const EN_MAP: Record<string, string[]> = {
  artic: ['a-an', 'this-a-an', 'articles'],
  demo: ['this-that'],
  who: ['who', 'who-family', 'which'],
  where: ['where-in', 'where-is', 'where', 'on', 'prepositions', 'adverbial-phrases'],
  name: ['name'],
  imper: ['imperatives'],
  tobe: ['to-be', 'to-be-time', 'to-be-age', 'age', 'colour'],
  howmany: ['how-many', 'there-how-many', 'countable', 'plural', 'there-food'],
  quant: ['quantifiers', 'some-any', 'some', 'little-few'],
  poss: ['possessive', 'whose', 'possessive-s', 'pronouns', 'object-pronouns', 'reflexive'],
  canper: ['can', 'can-permission', 'can-possibility', 'can-food', 'can-ask', 'could', 'could-polite', 'could-past'],
  havegot: ['have-got', 'has-got', 'have-got-home'],
  there: ['there'],
  likes: ['like', 'like-ing', 'want', 'need', 'ing-nouns'],
  wh: ['wh', 'why-when', 'because', 'when-while', 'time', 'telling-time', 'time-expressions'],
  sp: ['simple-present', 'often', 'frequency', 'how-often'],
  pprog: ['present-progressive'],
  will: ['will', 'will-offer', 'shall', 'sp-future', 'pp-future'],
  goingto: ['going-to'],
  must: ['must', 'mustnt', 'prohibition', 'have-to', 'had-to', 'must-have-to', 'must-vs-have-to'],
  should: ['should'],
  past: ['simple-past', 'past-simple', 'past-irregular', 'was-were', 'past-vs-progressive'],
  usedto: ['used-to'],
  pastprog: ['past-progressive'],
  pperf: ['present-perfect', 'present-perfect-for', 'sp-vs-pp', 'pp-vs-sp'],
  comp: ['comparative', 'comparatives', 'comp-super'],
  sup: ['superlative', 'superlatives', 'superlative-irregular'],
  tags: ['tags', 'tags-past', 'tags-pp', 'tags-future', 'tags-modals', 'tags-was', 'tags-irregular'],
  cond: ['zero-conditional', 'first-conditional', 'wish'],
  gerund: ['gerund-infinitive', 'phrasal-verbs'],
  describe: ['look-like'],
};
const EN_ID_TO_CONCEPT: Record<string, string> = {};
Object.entries(EN_MAP).forEach(([c, ids]) => ids.forEach((id) => (EN_ID_TO_CONCEPT[id] = c)));

function enLesson(topic: { id: string; title: string; structure: string }, seed: number): TourLesson {
  const cid = EN_ID_TO_CONCEPT[topic.id];
  const c = EN_CONCEPTS[cid];
  if (!c) return { title: topic.title, titleEn: topic.structure, ex: topic.structure, rule: 'Yapıyı incele ve örneği yüksek sesle oku.', ruleEn: 'Study the structure and read the example aloud.' };
  const [rule, ruleEn, ex, ans, w1, w2] = c;
  return { title: topic.title, titleEn: topic.structure, rule, ruleEn, ex, q: mkQ([ex, ans, w1, w2], seed), cid: `e:${cid}` };
}

// ─────────────── CEFR iskeleti (diğer 12 dil) ───────────────
interface Concept {
  tr: string;
  en: string;
  glossEn: string;
  gloss: string;
}
const C = (tr: string, en: string, glossEn: string, gloss: string): Concept => ({ tr, en, glossEn, gloss });
const CONCEPTS: Concept[] = [
  C('Selamlaşma', 'Greetings', 'Hello, I am Ali.', 'Merhaba, ben Ali.'),
  C('Adın ne?', 'Your name', 'What is your name?', 'Adın ne?'),
  C('Yaş', 'Age', 'I am seven years old.', 'Ben yedi yaşındayım.'),
  C('Benim, senin', 'My, your', 'This is my mother.', 'Bu benim annem.'),
  C('Sahip olmak', 'Having', 'I have a brother.', 'Benim bir erkek kardeşim var.'),
  C('Özellik anlatma', 'Describing', 'She is tall.', 'O uzun boylu.'),
  C('Severim', 'I like', 'I like apples.', 'Elmayı severim.'),
  C('Sevmem', "I don't like", "I don't like fish.", 'Balığı sevmem.'),
  C('Rica etme', 'Asking politely', 'Can I have water, please?', 'Su alabilir miyim, lütfen?'),
  C('Yer bildirme', 'Place', 'She lives in Turkey.', "O Türkiye'de yaşıyor."),
  C('Var / yok', 'There is', 'There is a cat in the garden.', 'Bahçede bir kedi var.'),
  C('Sayılar ve çoğul', 'Numbers and plurals', 'I have three pens.', 'Üç kalemim var.'),
  C('Günlük alışkanlık', 'Daily habits', 'I get up at seven.', 'Yedide kalkarım.'),
  C('O ne yapar?', 'He / she does', 'She goes to school by bus.', 'O okula otobüsle gider.'),
  C('Her zaman, bazen', 'Always, sometimes', 'I always eat breakfast.', 'Her zaman kahvaltı ederim.'),
  C('Şimdi olanlar', 'Right now', 'He is reading a book now.', 'O şimdi kitap okuyor.'),
  C('Planlar', 'Plans', 'I am going to visit my aunt.', 'Teyzemi ziyaret edeceğim.'),
  C('Söz verme', 'Promises', 'I will help you.', 'Sana yardım edeceğim.'),
  C('Dün ne yaptın?', 'Yesterday', 'Yesterday I played football.', 'Dün futbol oynadım.'),
  C('Vardı / idi', 'Was / were', 'We were at the park.', 'Parktaydık.'),
  C('Geçmiş soru', 'Past questions', 'Did you eat lunch?', 'Öğle yemeği yedin mi?'),
  C('Karşılaştırma', 'Comparing', 'My bag is bigger than yours.', 'Çantam seninkinden büyük.'),
  C('En …', 'The most', 'She is the fastest.', 'O en hızlı.'),
  C('Çok, az', 'Very', 'It is very cold.', 'Hava çok soğuk.'),
  C('Deneyimler', 'Experiences', 'I have visited Istanbul.', "İstanbul'u ziyaret ettim."),
  C('Hiç … görmedim', 'Never', 'I have never seen snow.', 'Hiç kar görmedim.'),
  C('Ne zamandır?', 'For how long', 'She has lived here for two years.', 'O iki yıldır burada yaşıyor.'),
  C('Zorunluluk', 'Must', 'You must wear a helmet.', 'Kask takmalısın.'),
  C('Öğüt', 'Advice', 'You should sleep early.', 'Erken uyumalısın.'),
  C('Gerek yok', "Don't have to", "You don't have to come.", 'Gelmek zorunda değilsin.'),
  C('Eğer …', 'If', 'If it rains, we will stay home.', 'Yağmur yağarsa evde kalırız.'),
  C('Nazik istek', 'Would like', 'I would like some tea.', 'Biraz çay istiyorum.'),
  C('Dilek', 'Wishes', 'I wish I could fly.', 'Keşke uçabilseydim.'),
  C('Çünkü', 'Because', 'I stayed home because I was sick.', 'Hastaydım, o yüzden evde kaldım.'),
  C('Kim ki …', 'Who / which', 'The man who lives next door is a doctor.', 'Yan komşuda yaşayan adam doktor.'),
  C('… iken', 'While', 'While I was walking, it started to rain.', 'Yürürken yağmur başladı.'),
];
const CEFR_THEMES: [string, string][] = [
  ['Hello!', 'Merhaba!'],
  ['My Family', 'Ailem'],
  ['Food & Drink', 'Yiyecek ve İçecek'],
  ['Places & Things', 'Yerler ve Şeyler'],
  ['My Day', 'Günüm'],
  ['Now & Soon', 'Şimdi ve Yakında'],
  ['Yesterday', 'Dün'],
  ['Describing', 'Anlatıyorum'],
  ['Experiences', 'Deneyimler'],
  ['Rules & Advice', 'Kurallar ve Öğütler'],
  ['Wishes', 'Dilekler'],
  ['Connecting Ideas', 'Fikirleri Bağlama'],
];
CONCEPTS.push(...CONCEPTS_HI.map(([tr, en, glossEn, gloss]) => C(tr, en, glossEn, gloss)));
CEFR_THEMES.push(...CEFR_THEMES_HI);
const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

function cefrTour(lang: string, baseRows: TourRow[]): Tour {
  // 36 satır = A1–B1; Hi dosyasındaki 36 satır daha = B2–C2 (12 satır = 1 seviye).
  const rows = [...baseRows, ...(TOUR_LANG_ROWS_HI[lang] ?? TOUR_ROWS_HI_EXTRA[lang] ?? [])];
  const levels: TourLevel[] = CEFR_LEVELS.slice(0, rows.length / 12).map((id, li) => ({
    id,
    label: id,
    themes: [0, 1, 2, 3].map((k) => {
      const ti = li * 4 + k;
      const [en, tr] = CEFR_THEMES[ti];
      return {
        id: `${lang}-t${ti + 1}`,
        en,
        tr,
        topics: [0, 1, 2].map((j) => {
          const ci = ti * 3 + j;
          const c = CONCEPTS[ci];
          const r = rows[ci];
          return {
            key: `${lang}-c${ci + 1}`,
            lesson: { title: c.tr, titleEn: c.en, ex: r[0], gloss: c.gloss, glossEn: c.glossEn, q: mkQ(r, ci), cid: `c:${ci}` },
          };
        }),
      };
    }),
  }));
  return { lang, source: 'cefr', levels };
}

function enTour(): Tour {
  const levels: TourLevel[] = KIDS_GRAMMAR_GRADES.map((g) => ({
    id: String(g),
    label: String(g),
    themes: (KIDS_GRAMMAR[g] ?? []).map((th) => ({
      id: `en-${g}-${th.mebUnit}`,
      en: th.en,
      tr: th.tr,
      topics: th.topics.map((tp, i) => ({ key: `en-${g}-${th.mebUnit}-${tp.id}`, lesson: enLesson(tp, i + th.mebUnit) })),
    })),
  }));
  // İngilizce: MEB 2–8. sınıflardan sonra CEFR A1–C2 seviyeleri de açılır.
  return { lang: 'en', source: 'meb', levels: [...levels, ...cefrTour('en', EN_BASE_ROWS).levels] };
}

const cache: Record<string, Tour> = {};
export function getTour(lang: string): Tour | null {
  if (cache[lang]) return cache[lang];
  let tour: Tour | null = null;
  if (lang === 'en') tour = enTour();
  else if (TOUR_LANG_ROWS[lang] && TOUR_LANG_ROWS[lang].length === 36) tour = cefrTour(lang, TOUR_LANG_ROWS[lang]);
  if (tour) cache[lang] = tour;
  return tour;
}

export function tourTopicKeys(level: TourLevel): string[] {
  return level.themes.flatMap((th) => th.topics.map((tp) => tp.key));
}
