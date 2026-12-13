// mobile/src/lib/kidsGrammar.ts — Çocuk modu "Öğrenme Yolu" gramer haritası (13 Aralık 2026).
// Kaynak: MEB Türkiye Yüzyılı Maarif Modeli İngilizce Dersi Öğretim Programı (tymm.meb.gov.tr),
// 2–8. sınıf tema sayfalarındaki İçerik Çerçevesi / "Target Grammatical Structures" listeleri.
// Her tema = yolda bir "ada", her gramer konusu = adada bir "taş". Konu başlıkları çocuk dostu
// Türkçe; `structure` MEB'deki İngilizce yapıdır. Alıştırma/soru içeriği ayrıca üretilecek.
// `mebUnit`: tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/<mebUnit> sayfa numarası.

export interface KidsGrammarTopic {
  id: string;
  title: string; // çocuk dostu Türkçe başlık
  structure: string; // MEB'deki yapı (İngilizce)
}

export interface KidsGrammarTheme {
  mebUnit: number;
  en: string;
  tr: string;
  topics: KidsGrammarTopic[];
}

const t = (id: string, title: string, structure: string): KidsGrammarTopic => ({ id, title, structure });
const h = (mebUnit: number, en: string, tr: string, topics: KidsGrammarTopic[]): KidsGrammarTheme => ({ mebUnit, en, tr, topics });

export const KIDS_GRAMMAR: Record<number, KidsGrammarTheme[]> = {
  2: [
    h(629, 'School Life', 'Okul Hayatı', [
      t('this-a-an', "Bu ne? (What's this?)", "What's this? It's a/an…"),
      t('who', "O kim? (Who's she/he?)", "Who's she/he? She's/He's…"),
      t('where-in', 'O nerede? (in)', 'Where is she? She is in the garden.'),
      t('name', "Adın ne? (What's your name?)", "What's your name? I'm… / My name is…"),
      t('imperatives', 'Gel, otur! (Emir cümleleri)', 'Imperatives: Come here, please.'),
    ]),
    h(634, 'Classroom Life', 'Sınıf Hayatı', [
      t('colour', 'Ne renk? (What colour is it?)', "To be: What colour is it? It's blue."),
      t('how-many', 'Kaç tane? (How many?)', 'How many chairs? Five chairs.'),
      t('possessive', 'Benim, senin (my, your…)', 'Possessive adjectives: my, his, her, its, our, your, their'),
      t('can-permission', 'Çıkabilir miyim? (Can I…?)', 'Can for permission: Can I go outside?'),
    ]),
    h(756, 'Personal Life', 'Kişisel Hayat', [
      t('age', 'Kaç yaşındasın? (How old…?)', "To be: How old are you? I'm 7."),
      t('have-got', 'Bende var (have got)', "Have got / Has got (+, -, ?): I've got a nose."),
      t('a-an', 'a / an', 'Articles a/an'),
      t('on', 'Üstünde (on)', 'Preposition: on'),
    ]),
    h(763, 'Family Life', 'Aile Hayatı', [
      t('who-family', 'O kim? (aile)', "Who is he? He's my father."),
      t('has-got', 'Gözleri mavi (has got)', "Have/has got: She's got blue eyes."),
    ]),
    h(766, 'Homes & Houses & Neighbourhoods', 'Evler ve Mahalle', [
      t('have-got-home', 'Evimde var (have got)', 'Have got / has got'),
      t('where-is', 'Nerede? (to be)', 'To be for location'),
      t('there', 'Var! (there is / there are)', 'There is / There are'),
    ]),
    h(776, 'Life in the City & the World', 'Şehir ve Dünya', [
      t('like', 'Sever misin? (Do you like…?)', 'Simple Present: Do you like bread? Yes, I do.'),
      t('there-food', 'Mutfakta var mı?', 'There is / There are (countable nouns)'),
      t('can-food', 'Alabilir miyim? (Can I…?)', 'Can for requests: Can I have bread?'),
      t('some', 'Biraz (some)', 'Quantifier: some'),
    ]),
  ],
  3: [
    h(765, 'School Life', 'Okul Hayatı', [
      t('to-be', 'Ben, sen, o (to be)', 'To be present (+, -, ?)'),
      t('there', 'Okulda var mı? (there is / are)', 'There is / There are (countable nouns, numbers)'),
      t('must', "Yapmalıyım (must / mustn't)", "Must / mustn't"),
      t('prepositions', 'in, on, at', 'Prepositions: in, on, at'),
      t('wh', 'Ne? Nerede? Kim? Ne zaman?', 'WH-questions: what, where, who, when, how'),
      t('this-that', 'this / that', 'Demonstratives: this, that'),
    ]),
    h(773, 'Classroom Life', 'Sınıf Hayatı', [
      t('to-be-time', 'Saat kaç? (to be)', 'To be: What time is it?'),
      t('plural', 'Tek ve çoğul', 'Countable nouns: What are they? They are rulers.'),
      t('there-how-many', 'Kaç tane var?', 'There is / are; How many…?'),
      t('have-got', 'Bende var (have got)', 'Have got / has got'),
      t('possessive', 'my, his, her…', 'Possessive adjectives'),
    ]),
    h(779, 'Personal Life', 'Kişisel Hayat', [
      t('look-like', 'Neye benziyor?', "What does she look like? She's tall."),
      t('have-got', 'Burnum küçük (have got)', 'Have got / has got (+, -, ?)'),
      t('like', 'Severim, nefret ederim', 'Like / dislike / love / hate'),
      t('possessive-s', "Jasmine'in elbisesi ('s)", "Possessive 's"),
      t('present-progressive', 'Bugün ne giyiyorsun? (-ing)', 'Present progressive: What are you wearing today?'),
      t('some-any', 'some, any, much, many', 'Countable / uncountable nouns'),
    ]),
    h(780, 'Family Life', 'Aile Hayatı', [
      t('to-be-age', 'Annen kaç yaşında?', 'To be: How old is your mother?'),
      t('simple-present', 'Her sabah ne yapar?', 'Simple Present: What does she do every morning?'),
      t('can', "Yapabilir (can / can't)", "Can / can't"),
      t('could', 'Rica (could)', 'Could for requests'),
      t('often', 'Ne sıklıkla? (always, never…)', 'How often? Adverbs of time'),
    ]),
    h(781, 'Homes & Houses & The Neighbourhood', 'Evler ve Mahalle', [
      t('there', 'Çiftlikte ne var?', 'There is / There are'),
      t('simple-present', 'Her gün ne yaparsın?', 'Simple Present (habits, routines)'),
      t('present-progressive', 'Şimdi ne yapıyor? (-ing)', 'Present Progressive; now, today'),
    ]),
    h(782, 'Life in the City & The World', 'Şehir ve Dünya', [
      t('want', 'Ne istiyorsun? (I want…)', 'Simple Present: What do you want?'),
      t('will', 'Ben alayım (will)', 'Will for spontaneous decisions'),
      t('can-ask', 'Alabilir miyim? (Can I…?)', 'Can for permission / requests'),
      t('have-got', 'Zeytinin var mı?', 'Have got / has got (some, any)'),
    ]),
  ],
  4: [
    h(632, 'School Life', 'Okul Hayatı', [
      t('to-be', 'to be (am, is, are)', 'To be present'),
      t('simple-present', 'Okuldaki günüm', 'Simple Present: daily routines at school'),
      t('present-progressive', 'Şu an ne yapıyor? (-ing)', 'Present Progressive'),
      t('sp-vs-pp', 'Her zaman mı, şimdi mi?', 'Simple Present vs Present Progressive'),
      t('superlative', 'En… (en büyük, en hızlı)', 'Superlative of regular adjectives'),
      t('because', 'Çünkü (because)', 'Linking word: because'),
    ]),
    h(639, 'Classroom Life', 'Sınıf Hayatı', [
      t('was-were', 'Dün neredeydin? (was / were)', 'To be past; there was / there were'),
      t('like-ing', 'Okumayı severim (like + -ing)', 'Like + gerunds'),
      t('telling-time', 'Saat kaç? (half past…)', 'Telling time: half past, quarter to, quarter past'),
      t('time-expressions', 'dün, önce, geçen', 'yesterday, ago, last'),
      t('whose', 'Kimin? (whose)', 'Whose; possessive adjectives'),
    ]),
    h(648, 'Personal Life', 'Kişisel Hayat', [
      t('simple-past', 'Dün ne yaptın? (Past Simple)', 'Simple Past (regular verbs)'),
      t('was-were', '6 yaşında kaç yaşındaydın?', 'To be in Simple Past (was / were)'),
      t('could', 'Eskiden yapabilirdim (could)', 'Could for past ability'),
      t('comparative', 'Daha uzun, daha hızlı', 'Comparative adjectives (regular, irregular)'),
    ]),
    h(725, 'Family Life', 'Aile Hayatı', [
      t('past-irregular', 'Dün gece ne okudun? (düzensiz fiiller)', 'Simple Past with irregular verbs'),
      t('comp-super', 'Daha… ve en…', 'Comparatives and superlatives'),
      t('like-ing', 'Yapmayı severim (like / love + -ing)', 'Like / love + V-ing'),
      t('how-often', 'Ne sıklıkla?', 'Present Simple: How often…?'),
    ]),
    h(735, 'Homes & Houses & The Neighbourhood', 'Evler ve Mahalle', [
      t('will', 'Olacak! (will)', 'Will for predictions and decisions'),
      t('superlative-irregular', 'En iyi, en kötü', 'Irregular superlatives: the best, the worst'),
      t('should', 'Öneri (should)', 'Should for advice'),
      t('mustnt', "Yasak (mustn't)", "Mustn't for prohibition"),
      t('quantifiers', 'çok, az, hiç', 'many, much, a lot of, no'),
    ]),
    h(737, 'Life in the City & The World', 'Şehir ve Dünya', [
      t('going-to', 'Tatilde gideceğim (be going to)', 'Be going to future (+, -, ?)'),
      t('little-few', 'az, biraz, birkaç', 'little, few, a little, a few'),
    ]),
  ],
  5: [
    h(716, 'School Life', 'Okul Hayatı', [
      t('like-ing', 'Sever misin? (do you like + -ing)', 'Simple Present: do you like + -ing'),
      t('prohibition', "Yasak (mustn't / can't)", "Modals mustn't & can't (prohibition)"),
      t('to-be', 'to be', 'To be present'),
      t('wh', 'Kim? Ne?', 'Wh- questions (who, what)'),
      t('articles', 'a / an / the', 'Articles'),
      t('imperatives', 'Emir cümleleri', 'Imperatives'),
      t('pronouns', 'I, you, he, she…', 'Personal pronouns'),
    ]),
    h(718, 'Classroom Life', 'Sınıf Hayatı', [
      t('simple-present', 'Ders programım', 'Simple Present'),
      t('there', 'Sınıfta ne var?', 'There is / are'),
      t('object-pronouns', 'me, you, him, her…', 'Object pronouns'),
      t('time', 'Saat kaç?', 'To be for time; What time…?'),
    ]),
    h(724, 'Personal Life', 'Kişisel Hayat', [
      t('simple-present', 'Günlük rutinim', 'Simple Present'),
      t('tags', '…, değil mi? (soru eki)', 'Question tags for Simple Present'),
      t('frequency', 'Ne sıklıkla?', 'Adverbs of frequency (how often)'),
      t('possessive', 'my, your, his…', 'Possessive adjectives'),
    ]),
    h(729, 'Family Life', 'Aile Hayatı', [
      t('present-progressive', 'Şimdi ne yapıyor? (-ing)', 'Present Progressive'),
      t('pp-vs-sp', 'Şimdi mi, her zaman mı?', 'Present Progressive vs Simple Present'),
      t('tags-pp', '…, değil mi? (-ing)', 'Question tags for Present Progressive'),
    ]),
    h(736, 'Life in the Neighbourhood & City', 'Mahalle ve Şehir', [
      t('comparatives', 'Daha büyük, daha güzel', 'Comparatives (regular, irregular)'),
      t('possessive-s', "Ali'nin evi ('s)", "Possessive 's"),
      t('simple-present', 'Mahallemde her gün', 'Simple Present'),
      t('there', 'Şehirde ne var?', 'There is / are'),
    ]),
    h(740, 'Life in the World', 'Dünya', [
      t('can', 'Ödeyebilir miyim? (can)', 'Can for permission'),
      t('have-got', 'Tarifi var (have got)', 'Have got / has got'),
      t('countable', 'Sayılabilir, sayılamaz', 'Countable and uncountable nouns'),
    ]),
    h(747, 'Life in Nature', 'Doğa', [
      t('can', 'Yapabilir (can)', 'Can for ability'),
      t('must', 'Zorunluluk (must)', 'Must for external obligation'),
      t('where', 'Nerede yaşar?', 'Wh- questions (where)'),
      t('comp-super', 'Daha… ve en…', 'Comparative and superlative adjectives'),
    ]),
    h(750, 'Life in the Universe & Future', 'Evren ve Gelecek', [
      t('going-to', 'Gideceğim (be going to)', 'Be going to future'),
    ]),
  ],
  6: [
    h(752, 'School Life', 'Okul Hayatı', [
      t('simple-present', 'Okulda her gün', 'Simple Present'),
      t('frequency', 'Ne sıklıkla?', 'Adverbs of frequency'),
      t('object-pronouns', 'me, him, us…', 'Object pronouns'),
    ]),
    h(753, 'Classroom Life', 'Sınıf Hayatı', [
      t('present-progressive', 'Şimdi ne yapıyorum? (-ing)', 'Present Progressive'),
      t('pp-vs-sp', 'Şimdi mi, her zaman mı?', 'Present Progressive vs Simple Present'),
      t('tags', '…, değil mi?', 'Question tags (PP and SP)'),
      t('possessive', 'my, your…', 'Possessive adjectives'),
      t('how-often', 'Ne sıklıkla?', 'How often questions; word order with adverbs'),
    ]),
    h(757, 'Personal Life', 'Kişisel Hayat', [
      t('have-got', 'Var (have got)', 'Have / has got'),
      t('whose', 'Kimin? (whose)', 'Wh- questions with whose'),
      t('comp-super', 'Daha ve en', 'Comparative and superlative adjectives'),
    ]),
    h(759, 'Family Life', 'Aile Hayatı', [
      t('pp-future', 'Yarın ne yapacağım? (-ing)', 'Present Progressive for future plans'),
      t('sp-future', 'Tarifeler (sefer saatleri)', 'Simple Present for scheduled events'),
      t('when-while', 'when / while', 'Conjunctions: when, while'),
      t('which', 'Hangisi?', 'Wh- questions with which'),
      t('reflexive', 'kendim, kendin (myself…)', 'Reflexive pronouns'),
    ]),
    h(762, 'Life in the Neighbourhood & City', 'Mahalle ve Şehir', [
      t('was-were', 'Dün neredeydin?', 'Simple Past with was / were'),
      t('why-when', 'Neden? Ne zaman?', 'Wh- questions with why and when'),
      t('gerund-infinitive', '-ing mi, to mu?', 'Gerunds and infinitives'),
      t('tags-was', '…, değil mi? (was / were)', 'Question tags: past of to be'),
      t('prepositions', 'on foot, by car', 'Prepositions of place, time and phrases'),
    ]),
    h(767, 'Life in the World & Culture', 'Dünya ve Kültür', [
      t('simple-past', 'Dün ne yaptık?', 'Simple Past'),
      t('tags-past', "…, değil mi? (didn't)", 'Question tags: Simple Past (regular)'),
    ]),
    h(775, 'Life in Nature & Global Problems', 'Doğa ve Küresel Sorunlar', [
      t('simple-past', 'Geçmişte', 'Simple Past'),
      t('tags-irregular', '…, değil mi? (düzensiz)', 'Question tags: Simple Past (irregular)'),
      t('must-have-to', 'must / have to', 'Must and have to for obligation'),
    ]),
    h(777, 'Life in the Universe & Future', 'Evren ve Gelecek', [
      t('going-to', 'Gideceğim (be going to)', 'Be going to future'),
      t('will', 'Olacak (will)', 'Simple future (predictions)'),
      t('tags-future', '…, değil mi? (gelecek)', 'Question tags for future tenses'),
    ]),
  ],
  7: [
    h(717, 'School Life & Education', 'Okul Hayatı ve Eğitim', [
      t('simple-present', 'Her gün', 'Simple Present'),
      t('present-progressive', 'Şu an (-ing)', 'Present Progressive (now, at present, today)'),
      t('frequency', 'Ne sıklıkla?', 'Adverbs of frequency'),
      t('prohibition', "Yasak (must / can't)", "Modals must and can't (prohibition)"),
    ]),
    h(722, 'Classroom Life & Learning', 'Sınıf Hayatı ve Öğrenme', [
      t('sp-vs-pp', 'Her zaman mı, şimdi mi?', 'Simple Present vs Present Progressive'),
      t('tags', '…, değil mi?', 'Question tags (SP and PP)'),
      t('will-offer', 'Yardım edeyim (will)', 'Will for offering help'),
    ]),
    h(730, 'Personal Life & Well-Being', 'Kişisel Hayat ve İyi Oluş', [
      t('was-were', 'Geçmişte nasıldı?', 'Simple Past with was / were'),
      t('simple-past', 'Dün ne yaptın?', 'Simple Past with regular verbs'),
      t('tags-past', '…, değil mi? (geçmiş)', 'Question tags: was / were and Simple Past'),
    ]),
    h(745, 'Family Life & Home', 'Aile Hayatı ve Ev', [
      t('past-irregular', 'Düzensiz fiiller', 'Simple Past (irregular verbs)'),
      t('tags-past', '…, değil mi?', 'Question tags for the Simple Past'),
      t('shall', 'Yapalım mı? (shall)', 'Shall for suggestions'),
    ]),
    h(749, 'Life in the Neighbourhood & City & Social Life', 'Mahalle, Şehir ve Sosyal Hayat', [
      t('past-progressive', 'O sırada ne yapıyordun?', 'Past Progressive'),
      t('tags-pp', '…, değil mi? (was / were + -ing)', 'Question tags for Past Progressive'),
    ]),
    h(754, 'Life in the World & Culture', 'Dünya ve Kültür', [
      t('present-perfect-for', 'Yıllardır (for)', 'Present Perfect with for'),
      t('tags-pp', '…, değil mi? (have / has)', 'Question tags for Present Perfect'),
    ]),
    h(761, 'Life in Nature', 'Doğa', [
      t('zero-conditional', 'Her zaman doğru olanlar (if…)', 'Zero conditional'),
      t('comparatives', 'Daha az, daha çok', 'Comparatives (regular, irregular)'),
      t('superlatives', 'En iyi, en kötü', 'Superlatives (regular, irregular)'),
    ]),
    h(778, 'Life in the Universe & Future', 'Evren ve Gelecek', [
      t('going-to', 'Planım var (be going to)', 'Be going to future'),
      t('will', 'Tahmin (will)', 'Simple future with will'),
      t('tags-future', '…, değil mi? (gelecek)', 'Question tags for be going to and will'),
    ]),
  ],
  8: [
    h(714, 'School Life & Education', 'Okul Hayatı ve Eğitim', [
      t('sp-vs-pp', 'Her zaman mı, şimdi mi?', 'Simple Present vs Present Progressive'),
      t('must', 'Zorunluluk (must)', 'Obligation with must'),
      t('mustnt', "Yasak (mustn't)", "Prohibition with mustn't"),
      t('must-vs-have-to', 'must mı, have to mu?', 'Must vs have to'),
      t('can-permission', 'İzin (can)', 'Can to ask for permission'),
      t('can-possibility', 'Olabilir (can)', 'Can for possibility'),
      t('tags-modals', '…, değil mi? (modallar)', 'Question tags for modals'),
    ]),
    h(715, 'Classroom Life & Learning', 'Sınıf Hayatı ve Öğrenme', [
      t('sp-future', 'Tarifeli gelecek (Simple Present)', 'Simple Present for the future'),
      t('pp-future', 'Planlı gelecek (-ing)', 'Present Progressive for the future'),
      t('can', 'Yapabilirim (can)', "Can / can't for ability"),
      t('have-to', 'Yapmak zorundayım (have to)', 'Have to for obligation in present'),
      t('had-to', 'Yapmak zorundaydım (had to)', 'Had to for obligation in the past'),
      t('need', "İhtiyacım var (need / needn't)", "Necessity with need; needn't"),
      t('tags-modals', '…, değil mi? (modallar)', 'Question tags for modals'),
    ]),
    h(734, 'Personal Life & Well-Being', 'Kişisel Hayat ve İyi Oluş', [
      t('past-simple', 'Dün ne yaptım? (Past Simple)', 'Past Simple'),
      t('tags-past', '…, değil mi? (geçmiş)', 'Question tags for Simple Past'),
      t('used-to', 'Eskiden… (used to)', 'Used to'),
      t('could-past', 'Eskiden yapabilirdim', "Past simple of can / can't for ability"),
      t('could-polite', 'Rica (could)', "Polite request with could / couldn't"),
      t('shall', 'Yapalım mı? (shall)', 'Shall for suggestions'),
      t('should', 'Tavsiye (should)', 'Should for giving advice'),
    ]),
    h(739, 'Family Life & Home', 'Aile Hayatı ve Ev', [
      t('past-progressive', 'O sırada ne yapıyordum?', 'Past Progressive'),
      t('tags', '…, değil mi?', 'Question tags'),
      t('used-to', 'Eskiden… (used to)', 'Used to'),
      t('adverbial-phrases', 'Ne zaman, nerede, ne sıklıkla?', 'Adverbial phrases of time, place and frequency'),
    ]),
    h(746, 'Life in the Neighbourhood & City & Social Life', 'Mahalle, Şehir ve Sosyal Hayat', [
      t('present-perfect', 'Hiç yaptın mı? (Present Perfect)', 'Present Perfect'),
      t('tags', '…, değil mi?', 'Question tags'),
      t('ing-nouns', 'Yüzmek, koşmak (-ing isim)', 'Forming nouns from verbs using -ing'),
    ]),
    h(751, 'Life in the World & Culture', 'Dünya ve Kültür', [
      t('present-perfect', 'Present Perfect', 'Present Perfect'),
      t('simple-past', 'Past Simple', 'Simple Past'),
      t('past-vs-progressive', 'Past Simple mı, Past Continuous mu?', 'Simple Past vs Past Progressive'),
      t('tags', '…, değil mi?', 'Question tags'),
      t('phrasal-verbs', 'Birleşik fiiller (turn on…)', 'Phrasal verbs'),
    ]),
    h(755, 'Life in Nature & Global Problems', 'Doğa ve Küresel Sorunlar', [
      t('first-conditional', 'Eğer… olursa (First Conditional)', 'First conditional'),
      t('wish', 'Keşke… (wish)', 'Wish clauses'),
    ]),
    h(758, 'Life in the Universe & Future', 'Evren ve Gelecek', [
      t('going-to', 'Planım var (be going to)', 'Be going to future'),
      t('will', 'Tahmin (will)', 'Simple future with will'),
      t('tags-future', '…, değil mi? (gelecek)', 'Question tags for the future'),
    ]),
  ],
};

export const KIDS_GRAMMAR_GRADES = [2, 3, 4, 5, 6, 7, 8] as const;

/** Bir sınıftaki tüm konuların düz listesi (yolda sırayla açılma sırası). */
export function flattenKidsGrammar(grade: number): { theme: KidsGrammarTheme; topic: KidsGrammarTopic; index: number }[] {
  const out: { theme: KidsGrammarTheme; topic: KidsGrammarTopic; index: number }[] = [];
  for (const theme of KIDS_GRAMMAR[grade] ?? []) for (const topic of theme.topics) out.push({ theme, topic, index: out.length });
  return out;
}
