// ============================================================
// types/index.ts — Backend ile uyumlu tip tanımları
// ============================================================

// ── Auth ─────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  username: string;
  display_name?: string;
  is_admin: boolean;
  role?: 'user' | 'admin' | 'admin_readonly';
  daily_goal: number;
  native_lang?: string;
  learning_lang?: string;
  learning_langs?: string[];
  created_at: string;
  is_premium?: boolean;
  premium_tier?: 'bronze' | 'silver' | 'gold' | null;
  premium_until?: string;
  // Referans/Davet Programı (V2 öncelik #8) — trigger'da otomatik atanır,
  // bkz. supabase/migrations/069_referral_program.sql.
  referral_code?: string;
  avatar_url?: string | null;
}

// ── Referans/Davet Programı (V2 öncelik #8) ─────────────────────
// bkz. backend/app/api/routes/referrals.py GET /me
export interface ReferralItem {
  display_name: string;
  username: string;
  status: 'pending' | 'rewarded';
  created_at: string;
  rewarded_at: string | null;
}

export interface ReferralsSummary {
  referral_code: string | null;
  total_invited: number;
  total_rewarded: number;
  items: ReferralItem[];
}

export interface PricingPlan {
  id: string;
  code: 'monthly' | 'yearly';
  name: string;
  price: number;
  currency: string;
  interval_label: string;
  iyzico_pricing_plan_ref: string;
}

export interface CheckoutResponse {
  checkout_form_content?: string;
  payment_page_url?: string;
  token?: string;
}

export interface SubscriptionStatus {
  is_premium: boolean;
  premium_until?: string;
  plan_code?: string;
  status?: string;
  // 'ios' | 'android' | null — null demek en son abonelik web/iyzico kaynaklı
  // (ya da hiç abonelik yok). 4 Eylül 2026 kararı: premium satışı artık
  // yalnızca mobilden; web profili bunu "İptal Et" butonu mu yoksa "bu
  // abonelik mobil uygulamadan yönetiliyor" mesajı mı göstereceğine karar
  // vermek için kullanıyor.
  store?: string | null;
}

// Not: Oyun (game) tipleri artık burada değil, lib/api.ts içinde tanımlı
// (GameSession, GameWordOption, NextWordResult, GameAttemptResult,
// GuessLetterResult, GameFinishResult — bkz. Games API bölümü). Eski
// GameWordItem/GameHistoryItem/PlanInfo tipleri, branch merge'i ile birlikte
// gelen yeni oyun/abonelik altyapısı tarafından karşılığı olmadığı için
// kaldırıldı.

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: {
    id: string;
    email: string;
    display_name: string;
  };
}

export interface OtpPendingResponse {
  pending: true;
  email: string;
  purpose: 'login' | 'register';
  message?: string;
}

export interface RegisterResponse {
  pending: true;
  email: string;
  purpose: 'register';
  message?: string;
}

export interface Language {
  code: string;
  name_native: string;
  name_en: string;
  flag_emoji?: string;
  is_active: boolean;
}

// Kullanıcının öğrendiği bir dile ait satır (user_learning_languages tablosu,
// Kullanıcı Madde 2 — çoklu dil öğrenme). GET/POST/PATCH /me/languages
// endpoint'lerinden dönen ham satır şekli.
export interface UserLanguage {
  id: string;
  user_id: string;
  learning_lang: string;
  is_active: boolean;
  daily_goal?: number | null;
  added_at: string;
}

export interface Word {
  id: string;
  user_id: string;
  word: string;
  meaning: string;
  meaning_native?: string;
  meaning_target?: string;
  example?: string;
  word_type?: string;
  word_type_native?: string;
  list_type: 'active' | 'passive';
  status: 'learning' | 'learned' | 'archived';
  repetition_count: number;
  last_reviewed_at?: string;
  next_review_at?: string;
  ease_factor: number;
  interval_days: number;
  created_at: string;
}

export interface WordCreate {
  word: string;
  meaning: string;
  meaning_native?: string;
  meaning_target?: string;
  example?: string;
  word_type?: string;
  word_type_native?: string;
  list_type: 'active' | 'passive';
}

export interface WordUpdate {
  meaning?: string;
  meaning_native?: string;
  meaning_target?: string;
  example?: string;
  word_type?: string;
  word_type_native?: string;
  list_type?: 'active' | 'passive';
  status?: 'learning' | 'learned' | 'archived';
}

export interface WordReview {
  success: boolean;
}

export interface DictionaryMeaning {
  word_type: string;
  word_type_native: string;
  meaning_target: string;
  meaning_native: string;
  examples: string[];
}

export interface DictionaryResult {
  meanings: DictionaryMeaning[];
  error: string | null;
}

export interface DailyProgress {
  date: string;
  words_added: number;
  words_reviewed: number;
  streak_day: number;
}

export interface Stats {
  total_words: number;
  learned: number;
  learning: number;
  active_list: number;
  passive_list: number;
  current_streak: number;
  today_added: number;
  daily_goal: number;
  daily_history: DailyProgress[];
}

// Madde 3a — görev bazında hatırlatma tercihi. undefined/null = kapalı.
export type ReminderLead = '15min' | '1hour' | 'day_start';

export interface RelatedTopic {
  slug: string;
  title: string;
  link_url: string;
  // 16 Ekim 2026 -- Gramer Rehberi'ndeki GLOBAL konu numarası (1..91),
  // bkz. backend grammar.py::_topic_number_map.
  topic_number?: number | null;
}

// Kullanıcı isteği (3 Kasım 2026): "çalışma programımın ilerleme yüzde
// grafiğini görmeliyim" -- GET /schedule'ın döndürdüğü progress bloğu
// (bkz. backend schedule.py::get_schedule). RoadmapProgress ile AYNI şekil,
// sadece alan adları farklı (done_days vs completed_days).
export interface ScheduleProgress {
  total_days: number;
  done_days: number;
  percent: number;
}

export interface ScheduleItem {
  id: string;
  user_id: string;
  day_of_week: number;
  time_slot: string;
  activity: string;
  duration_min: number;
  link_url?: string;
  activity_key?: string;
  resolved_link_url?: string;
  resolved_resource_title?: string;
  is_active: boolean;
  reminder_lead?: ReminderLead | null;
  // 15 Ekim 2026 -- Liste görünümünde "+N konu daha" yer tutucusu yerine
  // gerçek konu adı + linki (bkz. backend _resolve_roadmap_slot).
  related_topics?: RelatedTopic[];
  // 16 Ekim 2026 -- bu maddenin bağlı olduğu Gramer Rehberi konusunun GLOBAL
  // numarası + bu haftaya bağlı TOPLAM konu sayısı (ana + ilgili).
  topic_number?: number | null;
  week_topic_count?: number;
  // Liste görünümünde "bugünden önceki günler boş olsun" mantığı için --
  // study_roadmap_weeks'teki en erken start_date (programın gerçek başlangıcı).
  program_start_date?: string | null;
}

export interface ScheduleCreate {
  day_of_week: number;
  time_slot: string;
  activity: string;
  duration_min: number;
  link_url?: string;
  activity_key?: string;
  reminder_lead?: ReminderLead | null;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  schedule_item_id?: string | null;
  is_read: boolean;
  created_at: string;
}

export interface ScheduleTemplateItem {
  day_of_week: number;
  time_slot: string;
  activity: string;
  duration_min: number;
  link_url?: string;
  // 15 Ekim 2026 -- Program Haritası gün/tarih karışıklığı düzeltmesi: her
  // maddeye artık GERÇEK bir takvim tarihi (YYYY-MM-DD) ekleniyor (backend'de
  // study_roadmap_weeks.schedule_items üretilirken hesaplanıyor). Frontend
  // artık day_of_week'ten kendi tarih hesabını yapmıyor, bu alanı doğrudan
  // okuyor.
  date?: string;
  activity_key?: string;
  reminder_lead?: ReminderLead | null;
  related_topics?: RelatedTopic[];
  topic_number?: number | null;
  week_topic_count?: number;
  // 31 Aralık 2026 — çoklu aktif program (YDS + YÖKDİL), bkz. backend GET /schedule/roadmap.
  program_key?: string;
  program_name?: string;
  program_color?: string;
}

export interface ScheduleTemplate {
  id: string;
  user_id: string;
  name: string;
  items: ScheduleTemplateItem[];
  created_at: string;
}

// Kullanıcı isteği (8 Eylül 2026) — tüm yabancı dil sınavları için sınav
// hatırlatıcısı (YDS, YÖKDİL, e-YDS, TOEFL, IELTS vb.).
export interface ExamReminder {
  id: string;
  user_id: string;
  exam_name: string;
  exam_date: string; // YYYY-MM-DD
  note: string | null;
  created_at: string;
}

export interface ExamReminderCreate {
  exam_name: string;
  exam_date: string; // YYYY-MM-DD
  note?: string;
}

export interface ScheduleTemplateCreate {
  name: string;
  items: ScheduleTemplateItem[];
}

// ── Kaçırılan gün/etkinlik takibi (15 Ekim 2026) — bkz. backend
// schedule_misses tablosu + /schedule/missed route'ları. ──
export interface ScheduleMiss {
  id: string;
  user_id: string;
  schedule_item_id: string | null;
  activity_snapshot: string;
  week_start: string; // YYYY-MM-DD (o haftanın Pazar günü)
  created_at: string;
  resolved_at: string | null;
}

// ── Canlı "Program Haritası" — 20 haftalık yol haritası (15 Ekim 2026) ──
// bkz. backend study_roadmap_weeks tablosu + GET /schedule/roadmap route'u.
export interface RoadmapWeek {
  id: string;
  user_id: string;
  week_number: number; // 1-20
  start_date: string; // YYYY-MM-DD (Pazartesi)
  end_date: string; // YYYY-MM-DD (Pazar)
  phase_label: string; // "Faz 1" | "Faz 2" | "Faz 3"
  topic_slug: string | null; // Faz 3 tekrar haftalarında null
  topic_title_tr: string | null;
  // 16 Ekim 2026 -- ham slug listesi (ana + bu haftaya bağlı ek konular),
  // "X konu" rozetini göstermek için (bkz. kullanıcı sorusu).
  topic_slugs?: string[] | null;
  level: 'a2' | 'b1' | 'b2' | 'c1' | null;
  focus_note: string | null; // Faz 3 haftalarında konu başlığı yerine açıklama
  schedule_items: ScheduleTemplateItem[];
  created_at: string;
  // Kullanıcı isteği (3 Kasım 2026) -- bkz. backend GET /schedule/roadmap.
  total_days?: number;
  completed_days?: number;
}

// 15 Ekim 2026 -- Takvim gün tamamlama takibi (bkz. backend
// schedule_day_completions tablosu + /schedule/day-completion(s) route'ları).
export interface DayCompletion {
  date: string; // YYYY-MM-DD
  is_done: boolean;
}

export interface RoadmapProgress {
  total_days: number;
  completed_days: number;
  percent: number;
}

export interface RoadmapResponse {
  today: string; // YYYY-MM-DD
  current_week_number: number | null;
  weeks: RoadmapWeek[];
  programs?: RoadmapProgramMeta[];
  progress: RoadmapProgress;
}

export interface RoadmapProgramMeta {
  key: string;
  name: string;
  color: string;
  end_date: string;
}

// 15 Ekim 2026 -- "Çalışma Notlarım" sayfası: bir gün Takvimde Yapıldı
// olarak işaretlenince (DayCompletion), o gün için Gemini/NotebookLM'den
// alınan özetlerin kullanıcı tarafından yapıştırılıp saklandığı notlar
// (bkz. backend study_notes tablosu + /study-notes route'ları).
export type StudyNoteSource = 'gemini' | 'notebooklm' | 'manual';

export interface StudyNote {
  id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  source: StudyNoteSource;
  // 16 Ekim 2026, İKİNCİ kullanıcı isteği -- artık gün başına değil, KONU
  // başına bir not satırı (bkz. backend migration 090_study_notes_topic_slug.sql).
  topic_slug: string;
  topic_title: string | null;
  content: string;
  image_urls: string[];
  created_at: string;
  updated_at: string;
}

export interface StudyDaySummary {
  date: string; // YYYY-MM-DD
  topic_title: string | null;
  activities: string[];
  note_sources: StudyNoteSource[];
  topic_number?: number | null;
  related_topics?: RelatedTopic[];
  week_topic_count?: number;
  programs?: { key: string; name: string; color: string; topic_count: number }[];
}

// 16 Ekim 2026, İKİNCİ kullanıcı isteği (aynı gün): "ayrı ayrı her biri için
// link olmalı, bu kutu içinde 1-2-3-4-5 şeklinde her birinin ayrı başlığı
// olmalı. Sonra bu başlıklara tıklayınca her biri için gemini ve notebooklm
// özet ekleme ekranı çıkacak" -- gün detayı artık tek bir "topic_title" +
// yan not listesi değil, o günün TÜM konularını (ana + ilgili, her biri
// kendi Gemini/NotebookLM/manuel notlarıyla) bir dizi olarak dönüyor.
export interface StudyDayTopic {
  slug: string;
  title: string | null;
  topic_number: number | null;
  link_url: string | null;
  is_main: boolean;
  notes: StudyNote[];
}

// 21 Ekim 2026 kullanici istegi -- "Bugunun Ozet Videosu" karti: gunun TUM
// konularini (yukaridaki StudyDayTopic dizisi) tek bir videoda ozetleyen,
// NotebookLM Video Ozeti araciyla uretilip yuklenen video (KONU bazli degil
// GUN bazli -- bkz. backend study_day_videos tablosu / migration
// 091_study_day_videos.sql).
export interface StudyDayVideo {
  video_url: string;
  updated_at: string;
}

export interface StudyDayDetail {
  date: string; // YYYY-MM-DD
  activities: string[];
  week_topic_count?: number;
  topics: StudyDayTopic[];
  day_video?: StudyDayVideo | null;
}

// V2 Yol Haritası §1.1 (9 Eylül 2026) — Sınav Hazırlık Alanı (YDS/YÖKDİL/
// IELTS/TOEFL). mobile/src/api/types.ts'teki aynı adlı arayüzlerle birebir
// alan eşleşmesi (backend/app/schemas/exams.py karşılığı).
// 18 Eylul 2026 -- 'placement' EXAM_TYPE_ORDER (exam-prep/page.tsx) gibi
// browsable listelere BILEREK eklenmedi -- sadece /exams/placement/status
// yonlendirmesiyle erisilir (bkz. backend exams.py SUPPORTED_EXAM_TYPES yorumu).
export type ExamType =
  | 'yds' | 'yokdil' | 'ielts' | 'toefl' | 'placement'
  // 30 Kasim 2026 (Gorev 4): diger dillerin ana sinavlari (backend schemas/exams.py ExamType ile ayni)
  | 'goethe' | 'testdaf' | 'dele' | 'siele' | 'delf' | 'tcf' | 'cils' | 'celi'
  | 'caple' | 'celpe_bras' | 'torfl' | 'arabic_prof' | 'jlpt' | 'topik' | 'hsk' | 'nt2';
export type ExamSessionMode = 'practice' | 'timed_mock';

export interface ExamTypeInfo {
  exam_type: ExamType;
  question_count: number;
  available: boolean;
}

export interface ExamSession {
  id: string;
  user_id: string;
  exam_type: ExamType;
  session_mode: ExamSessionMode;
  total_questions: number;
  time_limit_seconds: number | null;
  // 24 Eylul 2026 -- placement devam (resume): kalan sure ve devam bayragi
  remaining_seconds?: number | null;
  resumed?: boolean;
  answered_count?: number;
  score: number;
  xp_earned: number;
  started_at: string;
  ended_at: string | null;
}

export interface ExamQuestionOption {
  id: string;
  text: string;
}

export interface NextQuestionResult {
  finished: boolean;
  question_id?: string;
  question_text?: string;
  options?: ExamQuestionOption[];
  question_index?: number;
  total_questions?: number;
}

export interface ExamRelatedWord {
  word: string;
  meaning: string;
  example?: string;
}

export interface RelatedGrammarTopic {
  slug: string;
  title_tr: string;
  category_name_tr: string;
}

export interface ExamAttemptResult {
  id: string;
  is_correct: boolean;
  correct_option: string;
  explanation: string;
  related_words: ExamRelatedWord[] | null;
  xp_awarded: number;
  session_score: number;
  leveled_up: boolean;
  new_level: number | null;
  // Madde #3a/#3b: yanlış cevapta ilgili gramer konusuna yönlendirme +
  // aynı konudan ekstra pratik önerisi.
  topic_tag?: string | null;
  related_grammar_topic?: RelatedGrammarTopic | null;
}

// 24 Kasım 2026, Behçet'in kullanıcı isteği: "soru pratiği yaparken,
// soruların üzerinde hiç bilgi yok, hangi tense kullanılmış, cümle grammer
// yapısı ne olmalı, boşluğa gelecek cevap türü ne olmalı, neden o tür
// seçilmeli gibi, bu bilgileri pratik yapılan sorularda görmeliyim, bunlar
// antrenman soruları olacak bizim için." Soru cevaplanmadan ÖNCE gösterilir --
// doğru şıkkı DOĞRUDAN söylemez (bkz. backend schemas/exams.py::GrammarHintItem).
export interface GrammarHintItem {
  tense_tr: string;
  structure_tr: string;
  blank_type_tr: string;
  reasoning_tr: string;
}

export interface ExamPracticeQuestionItem {
  id: string;
  exam_type: ExamType;
  question_text: string;
  options: ExamQuestionOption[];
  correct_option: string;
  explanation: string;
  // 24 Eylül 2026 — hafta sonu quizinde her sorunun kendi konusu
  topic_tag?: string | null;
  // 24 Kasım 2026 -- bkz. GrammarHintItem docstring'i. Eski sorularda
  // (backfill tamamlanana kadar) null/undefined olabilir, istemci o durumda
  // kutuyu hiç göstermez.
  grammar_hint?: GrammarHintItem | null;
}

// 23 Ekim 2026, Behçet'in kullanıcı isteği — "Pratik yap" ekranındaki test
// sorularına EK olarak, çalışılan konuyu kendi cümlemizi yazarak çevirme
// pratiği (bkz. backend TopicTranslationQuestionItem, exams.py). model_number
// 1 = gramer notu gösterilir, 2 = gösterilmez; question_type'a göre
// prompt_sentence/correct_sentence backend'de hesaplanmış geliyor.
export interface TopicTranslationWordHint {
  phrase: string;
  translation: string;
}

export interface TopicTranslationQuestionItem {
  id: string;
  model_number: number;
  level: string;
  question_type: 'tr_en' | 'en_tr';
  grammar_note: string | null;
  prompt_sentence: string;
  correct_sentence: string;
  acceptable_answers: string[];
  word_hints: TopicTranslationWordHint[];
  topic_tag: string;
}

// 23 Kasım 2026 -- "Sınav Taktikleri": mobile/src/api/types.ts ile birebir
// aynı alan eşleşmesi (bkz. backend ExamTacticItem, exam_tactics tablosu).
// 24 Kasim 2026 (4. tur) -- Behcet'in paylastigi tam HTML mockup'ina birebir
// uyan yapilandirilmis taktik icerigi. Bkz. backend migration
// 106_exam_tactics_breakdown.sql ve ExamTacticCard'daki MarkupText/markup
// etiket sozlugu ([[q]]/[[dark]]/[[ok]]/[[bad]]/[[amber]]/[[b]]/[[pair]]/
// [[right]]/[[wrong]]). Null/undefined ise eski tactic_tr/examples_tr
// duz-metin gorunumune dusulur.
export interface TacticSubRule {
  condition: string; // markup metni
  from: string;
  to: string;
}

export interface TacticBodyTextBlock {
  type: 'text';
  text: string; // markup metni
}

export interface TacticBodyExampleCheckBlock {
  type: 'example_check';
  correct: string;
  wrong_note: string;
}

export type TacticBodyBlock = TacticBodyTextBlock | TacticBodyExampleCheckBlock;

export interface TacticMeaningPairEntry {
  word: string;
  meaning: string;
  variant?: 'wrong';
}

export interface TacticItem {
  heading: string;
  badge?: string;
  sub_rules?: TacticSubRule[];
  body?: TacticBodyBlock[];
  // Her iç dizi TAM OLARAK 2 eleman içerir: [doğru, yanlış/alternatif].
  meaning_pairs?: TacticMeaningPairEntry[][];
  is_warning?: boolean;
  warning_label?: string;
  warning_text?: string; // markup metni
}

export interface TacticExampleItem {
  sentence: string;
  answer_word: string; // sentence içinde birebir geçen, vurgulanacak kelime/öbek
  reasoning: string; // markup metni
}

export interface TacticBreakdown {
  intro: string; // markup metni
  items: TacticItem[];
  examples: TacticExampleItem[];
}

export interface ExamTacticItem {
  id: string;
  topic_tag: string | null;
  title_tr: string;
  tactic_tr: string;
  // 23 Kasim 2026 kullanici isteği ("ornekler cok olmali"): tek bir
  // worked_example_tr yerine BIRDEN FAZLA ornek (bkz. backend migration 099).
  examples_tr: string[];
  related_grammar_topic?: RelatedGrammarTopic | null;
  breakdown?: TacticBreakdown | null;
}

export interface ExamPracticeQuestionsResult {
  topic_tag: string;
  related_grammar_topic?: RelatedGrammarTopic | null;
  questions: ExamPracticeQuestionItem[];
  translation_questions: TopicTranslationQuestionItem[];
  tactic?: ExamTacticItem | null;
  // 24 Kasım 2026 -- haftalık/aylık taktik sınavlarında birden fazla konunun
  // taktiği birlikte gösterilir (bkz. backend _tactics_list()).
  tactics?: ExamTacticItem[];
}

export interface WeakTopicItem {
  topic_tag: string;
  total_count: number;
  wrong_count: number;
  accuracy_ratio: number;
  related_grammar_topic?: RelatedGrammarTopic | null;
}

export interface WeakTopicsResult {
  period_days: number;
  items: WeakTopicItem[];
}

// V2 madde #6 (Faz 2) -- kelime tarafi zayif alan istatistigi.
export interface WeakWordTypeItem {
  word_type: string;
  word_count: number;
  avg_ease_factor: number;
}

export interface WeakWordTypesResult {
  period_days: number;
  items: WeakWordTypeItem[];
}

// Madde 5 (24 Eylul 2026) -- dashboard "Gunun Kelimesi" karti. Backend
// GET /words/word-of-the-day cevabinin karsiligi (bkz. backend/app/schemas/
// words.py::WordOfTheDayResponse). found=false iken diger alanlar yoktur --
// widget bu durumda sessizce hic render edilmez.
export interface WordOfTheDayResult {
  found: boolean;
  word?: string;
  meaning_target?: string;
  meaning_native?: string;
  example_1_target?: string;
  example_1_native?: string;
  grammar_note_native?: string;
  level?: string;
  target_lang?: string;
  native_lang?: string;
}

// V2 madde #6 (Faz 2) -- oyun tarafi zayif alan istatistigi.
export interface WeakDifficultyItem {
  difficulty_level: string;
  total_count: number;
  wrong_count: number;
  accuracy_ratio: number;
}

export interface WeakDifficultyResult {
  period_days: number;
  items: WeakDifficultyItem[];
}

export interface ExamFinishResult {
  id: string;
  exam_type: ExamType;
  session_mode: ExamSessionMode;
  score: number;
  total_questions: number;
  xp_earned: number;
  started_at: string;
  ended_at: string;
  mock_bonus_xp: number;
  // exam_type='placement' oturumlari icin hesaplanan CEFR seviyesi (a1..c2),
  // diger sinav turlerinde null (bkz. backend exams.py::finish_session).
  placement_level: string | null;
}

// 18 Eylul 2026 -- GET /exams/placement/status yaniti (bkz. dashboard/page.tsx'teki
// zorunlu yonlendirme kontrolu).
export interface PlacementStatusResult {
  learning_lang: string;
  needs_placement: boolean;
  current_level: string | null;
  completed_at: string | null;
  has_resumable_session?: boolean;
  needs_recheck?: boolean;
  // 3 Aralik 2026 -- seviye tespiti atlanabilir (3 gun sure)
  can_skip?: boolean;
  skipped?: boolean;
  grace_days_left?: number | null;
}

export interface AddWordFromQuestionResult {
  added_count: number;
  already_had_count: number;
}

export interface ExamQuestionSuggestionInput {
  exam_type: ExamType;
  question_text: string;
  options: ExamQuestionOption[];
  correct_option: string;
  explanation?: string;
  topic_tag?: string;
}

export interface ExamQuestionSuggestionResult {
  id: string;
  status: string;
  xp_awarded: number;
}

export interface PendingExamQuestion {
  id: string;
  exam_type: ExamType;
  learning_lang: string;
  question_text: string;
  options: ExamQuestionOption[];
  correct_option: string;
  explanation?: string;
  topic_tag?: string;
  source_type: string;
  submitted_by?: string;
  submitted_by_email?: string;
  ai_verdict?: 'likely_correct' | 'likely_incorrect' | 'uncertain' | null;
  ai_verdict_note?: string | null;
  created_at: string;
}

// "Hata bildirimi" butonu -- 16 Ekim 2026 (bkz. backend exams.py::list_question_reports)
export type QuestionReportReason = 'wrong_answer' | 'typo_unclear' | 'other';

export interface QuestionReportItem {
  id: string;
  question_id: string;
  reason: QuestionReportReason;
  details?: string | null;
  status: string;
  admin_note?: string | null;
  reporter_email?: string | null;
  created_at: string;
  report_count: number;
  exam_type: ExamType;
  question_text: string;
  options: ExamQuestionOption[];
  correct_option: string;
  explanation?: string | null;
  topic_tag?: string | null;
}

export interface QuestionReportResolveInput {
  action: 'fix' | 'reject';
  admin_note?: string;
  question_text?: string;
  options?: ExamQuestionOption[];
  correct_option?: string;
  explanation?: string;
  topic_tag?: string;
}

export interface QuestionReportResolveResult {
  id: string;
  status: string;
}

export interface ExamQuestionModerationResult {
  id: string;
  status: string;
}

export interface AIQuestionGenerateInput {
  exam_type: ExamType;
  count: number;
  topic_tag?: string;
}

export interface AIQuestionGenerateResult {
  requested: number;
  created: number;
  question_ids: string[];
}

export interface GrammarExampleSentence {
  en: string;
  tr?: string | null;
}

export interface GrammarCommonMistake {
  wrong: string;
  correct: string;
  note: string;
}

export interface GrammarCategory {
  id: string;
  slug: string;
  name_tr: string;
  name_en: string;
  sort_order: number;
}

export interface GrammarTopicSummary {
  id: string;
  slug: string;
  category_id: string;
  title_tr: string;
  summary_tr: string;
  level: string;
  exam_relevance: string[];
  sort_order: number;
  has_practice_questions: boolean;
  // 16 Ekim 2026 -- bkz. RelatedTopic.topic_number üstündeki not.
  topic_number?: number | null;
}

export interface GrammarTopicDetail extends GrammarTopicSummary {
  rule_content_md: string;
  example_sentences: GrammarExampleSentence[];
  common_mistakes: GrammarCommonMistake[];
  total_topics?: number | null;
  // 24 Kasim 2026 (5. tur) -- "Sinav Taktikleri" ile AYNI yapilandirilmis
  // icerik semasi (bkz. TacticBreakdown ustundeki not, backend migration
  // 120_grammar_topics_breakdown_column.sql). Null/undefined ise eski
  // rule_content_md/example_sentences/common_mistakes duz-metin gorunumune
  // dusulur.
  breakdown?: TacticBreakdown | null;
}

// ── Günün Okuma Parçası (14-15 Ekim 2026) — bkz. backend
// services/study_passage_generator.py modül docstring'i. ──
export interface StudyPassageVocabItem {
  word: string;
  meaning_tr: string;
  part_of_speech?: string | null;
}

export interface StudyPassagePhrasalVerb {
  phrase: string;
  meaning_tr: string;
  example_sentence: string;
}

// 15 Ekim 2026, kullanıcı isteği: Türkçe çeviri + 4-5 YÖKDİL tarzı soru.
export interface StudyPassageQuestion {
  question_tr: string;
  options: string[];
  correct_index: number;
  explanation_tr: string;
}

export interface StudyPassageResponse {
  topic_slug: string;
  title_tr: string;
  passage_en: string;
  passage_tr: string;
  comprehension_note_tr: string;
  vocabulary: StudyPassageVocabItem[];
  phrasal_verb: StudyPassagePhrasalVerb | null;
  questions: StudyPassageQuestion[];
}

export interface AdminUser {
  id: string;
  email: string;
  display_name?: string;
  username?: string;
  role: 'user' | 'admin' | 'admin_readonly';
  is_active: boolean;
  native_lang?: string;
  learning_lang?: string;
  daily_goal?: number;
  password_masked?: string;
  created_at: string;
  last_seen_at?: string;
  // Kayit sirasinda X-Client-Platform header'indan yazilir (migration 075).
  // Eski kullanicilarda null (bilinmiyor).
  signup_platform?: 'web' | 'ios' | 'android' | null;
}

export interface UserPlatformUsage {
  total_logins: number;
  web_logins: number;
  ios_logins: number;
  android_logins: number;
}

export interface AdminUserDetail extends AdminUser {
  total_words: number;
  learned: number;
  learning: number;
  words_today: number;
  active_words: number;
  passive_words: number;
  platform_usage: UserPlatformUsage;
}

export interface PlatformUsageSummary {
  signup_platform_distribution: { web: number; ios: number; android: number; bilinmiyor: number };
  login_platform_distribution: { web: number; ios: number; android: number };
  total_logins: number;
  most_used_platform: 'web' | 'ios' | 'android' | null;
}

export interface PlatformUsageUserRow {
  user_id: string;
  display_name: string;
  username: string;
  signup_platform: 'web' | 'ios' | 'android' | null;
  total_logins: number;
  web_logins: number;
  ios_logins: number;
  android_logins: number;
}

export interface AdminStats {
  total_users: number;
  active_users: number;
  total_words: number;
  words_today: number;
}

export interface PaginatedWords {
  items: Word[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}

export interface TypeBreakdown {
  word_type: string;
  total: number;
  learned: number;
  avg_repetition: number;
  learn_rate: number;
}

export interface DailyAdded {
  date: string;
  added: number;
}

export interface DailyProgressRow {
  date: string;
  words_added: number;
  words_reviewed: number;
  streak_day: number;
  goal: number;
}

export interface AnalyticsData {
  totals: {
    total: number; learned: number; learning: number;
    archived: number; active: number; passive: number;
  };
  type_breakdown: TypeBreakdown[];
  daily_added: DailyAdded[];
  daily_progress: DailyProgressRow[];
}

// ============================================================
// Madde 1d — Admin panel: kapsamlı yönetim platformu tipleri
// ============================================================

export interface CronJobStatus {
  job_name: string;
  last_run: {
    id: string;
    job_name: string;
    status: 'running' | 'success' | 'failed';
    started_at: string;
    finished_at?: string | null;
    detail?: Record<string, unknown> | null;
    error?: string | null;
  } | null;
  scheduled: boolean;
}

export interface SystemHealth {
  backend: { status: string; uptime_seconds: number; version: string };
  database: { status: string; latency_ms: number | null };
  integrations: {
    iyzico_configured: boolean;
    otp_mode: string;
    smtp_configured: boolean;
    social_post_mode: string;
    telegram_configured: boolean;
    slack_configured: boolean;
  };
  cron_jobs: CronJobStatus[];
  mobile_app: { status: string; note: string };
}

export interface MobileReleasePlatformStatus {
  platform: 'ios' | 'android';
  latest_build_id: string | null;
  latest_build_status: string | null;
  latest_build_app_version: string | null;
  latest_build_number: string | null;
  latest_build_channel: string | null;
  latest_build_created_at: string | null;
  latest_build_completed_at: string | null;
  latest_build_commit_message: string | null;
  latest_build_error: string | null;
  latest_finished_build_id: string | null;
  latest_finished_app_version: string | null;
  latest_finished_build_number: string | null;
  latest_finished_completed_at: string | null;
  checked_at: string | null;
}

export interface MobileReleaseStatus {
  // Index 0 = ios, index 1 = android; henüz hiç build kaydı yoksa null.
  platforms: (MobileReleasePlatformStatus | null)[];
}

export interface MobilePushStatus {
  tokens: { total: number; ios: number; android: number; fresh_14d: number };
  last_7_days: { category: string; status: string; count: number }[];
  all_time: { category: string; status: string; count: number }[];
}

export interface MobileFeedFetchStatus {
  platform: 'ios' | 'android';
  feed: 'crashes' | 'reviews';
  last_attempt_at: string | null;
  ok: boolean;
  error: string | null;
}

export interface MobileCrashReport {
  platform: 'ios' | 'android';
  crash_id: string;
  occurred_at: string | null;
  os_version: string | null;
  device_model: string | null;
  comment: string | null;
  reporter_email: string | null;
}

export interface MobileCrashReportsResponse {
  reports: MobileCrashReport[];
  fetch_status: Partial<Record<'ios' | 'android', MobileFeedFetchStatus>>;
}

export interface MobileReview {
  platform: 'ios' | 'android';
  review_id: string;
  rating: number | null;
  review_date: string | null;
  territory: string | null;
  reviewer_name: string | null;
  title: string | null;
  body: string | null;
}

export interface MobileReviewsResponse {
  reviews: MobileReview[];
  fetch_status: Partial<Record<'ios' | 'android', MobileFeedFetchStatus>>;
}

export interface DetailedStats {
  language_distribution: {
    learning_lang: Record<string, number>;
    native_lang: Record<string, number>;
  };
  growth: { date: string; new_users: number }[];
  retention: {
    eligible_users: number;
    active_last_7_days: number;
    retention_rate_percent: number;
    definition: string;
  };
}

export interface UserLevelRow {
  user_id: string;
  display_name: string | null;
  username: string | null;
  total_xp: number;
  learning_lang: string;
  current_level: string | null;
  placement_level: string | null;
  target_level: string | null;
  level_last_assessed_at: string | null;
  placement_completed_at: string | null;
  placement_skipped: boolean;
}

export interface UserLevelsResponse {
  distribution: Record<string, number>;
  unassessed: number;
  rows: UserLevelRow[];
}

export interface Payment {
  id: string;
  user_id: string;
  plan_code: string;
  status: string;
  iyzico_subscription_ref?: string | null;
  current_period_end?: string | null;
  cancelled_at?: string | null;
  created_at: string;
  display_name?: string | null;
  username?: string | null;
  email?: string | null;
}

export interface PaymentsSummary {
  total_subscriptions: number;
  by_status: Record<string, number>;
  active_by_plan: Record<string, number>;
  mrr_estimate: number;
  currency: string;
}

export interface WordPoolEntry {
  id: string;
  source_lang: string;
  target_lang: string;
  word: string;
  meaning: string;
  example?: string | null;
  difficulty_level?: string | null;
  is_active: boolean;
  created_at: string;
}

export interface WordPoolCreate {
  source_lang: string;
  target_lang: string;
  word: string;
  meaning: string;
  example?: string;
  difficulty_level?: string;
}

export interface SocialPost {
  id: string;
  post_date: string;
  content_type: 'word' | 'quiz';
  general_word_id?: string | null;
  question_text?: string | null;
  options?: string[] | null;
  correct_answer?: string | null;
  telegram_sent: boolean;
  slack_sent: boolean;
  created_at: string;
}

export interface NotificationLogEntry {
  id: string;
  channel: 'email' | 'telegram' | 'slack';
  category: string;
  recipient?: string | null;
  status: 'sent' | 'skipped' | 'failed';
  detail?: Record<string, unknown> | null;
  created_at: string;
}

export interface GameModeSummary {
  mode: string;
  sessions: number;
  completed_sessions: number;
  avg_score: number;
  total_xp_earned: number;
}

export interface GameAnalytics {
  total_sessions: number;
  by_mode: GameModeSummary[];
  by_learning_lang: Record<string, number>;
  total_attempts: number;
  accuracy_percent: number;
  harf?: {
    runs: number; finished: number; correct: number; wrong: number; total_xp: number;
    by_source: Record<string, number>; by_exam: Record<string, number>;
  };
  exam_list_sessions?: Record<string, number>;
}

// "Genel Bakış" sayfası — anlık aktif kullanıcı + bölüm bazlı kullanım
// (4 Eylül 2026, bkz. backend admin_platform.py::live_activity)
export interface FeatureUsage {
  feature: string;
  users: number;
}

export interface LiveActivity {
  online_now: number;
  online_last_hour: number;
  active_today: number;
  total_users: number;
  feature_usage_30d: FeatureUsage[];
}

// ============================================================
// Madde 6, Faz 1 — Arkadaşlık + Takip + Profil görüntüleme
// ============================================================

export type RelationshipStatus = 'self' | 'none' | 'pending_sent' | 'pending_received' | 'friends';

export interface UserCard {
  id: string;
  username?: string;
  display_name?: string;
  avatar_url?: string;
  level: number;
  relationship_status?: RelationshipStatus;
  is_following?: boolean;
}

export interface FriendshipItem {
  id: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
  responded_at?: string | null;
  user: UserCard;
}

export interface PendingRequests {
  incoming: FriendshipItem[];
  outgoing: FriendshipItem[];
}

export interface PublicProfileStats {
  learning_lang: string;
  total_words: number;
  learned: number;
  learning: number;
  current_streak: number;
}

export interface PublicScheduleItem {
  day_of_week: number;
  time_slot: string;
  activity: string;
  duration_min: number;
}

export interface PublicProfile {
  id: string;
  username?: string;
  display_name?: string;
  avatar_url?: string;
  level: number;
  total_xp: number;
  created_at: string;
  friend_count: number;
  follower_count: number;
  following_count: number;
  relationship_status: RelationshipStatus;
  friendship_id?: string | null;
  is_following: boolean;
  stats: PublicProfileStats;
  schedule: PublicScheduleItem[];
}

// ============================================================
// Madde 6, Faz 2 — Engelleme + Mesajlaşma
// ============================================================

export interface MessageItem {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
  read_at?: string | null;
}

export interface ConversationItem {
  id: string;
  other_user: UserCard;
  last_message_preview?: string | null;
  last_message_sender_id?: string | null;
  last_message_at: string;
  unread_count: number;
}

export interface ConversationThread {
  conversation_id: string;
  other_user: UserCard;
  messages: MessageItem[];
}

// ============================================================
// Madde 6, Faz 3 — Meydan okuma (challenge)
// ============================================================

export type ChallengeStatus = 'pending' | 'accepted' | 'declined' | 'completed' | 'cancelled';

export interface ChallengeItem {
  id: string;
  mode: string;
  status: ChallengeStatus;
  is_challenger: boolean;
  other_user?: UserCard | null;
  your_session_id?: string | null;
  opponent_session_id?: string | null;
  winner_id?: string | null;
  you_won?: boolean | null;
  created_at: string;
  responded_at?: string | null;
  completed_at?: string | null;
}

export interface ChallengesList {
  incoming: ChallengeItem[];
  outgoing: ChallengeItem[];
  active: ChallengeItem[];
  completed: ChallengeItem[];
}

export interface AuditLogEntry {
  id: string;
  actor_id?: string | null;
  actor_email?: string | null;
  action: string;
  target_type?: string | null;
  target_id?: string | null;
  detail?: Record<string, unknown> | null;
  created_at: string;
}

// ============================================================
// V2 §6.3 Faz 3 — Gerçek Zamanlı Düello / Lig / Görev Haritası
// ============================================================

export type DuelStatus = 'waiting' | 'active' | 'finished' | 'cancelled';

export interface DuelResponse {
  id: string;
  mode: string;
  status: DuelStatus;
  learning_lang: string;
  created_by: string;
  max_players: number;
  round_count: number;
  created_at: string;
  started_at?: string | null;
  ended_at?: string | null;
  participant_count: number;
  // Olta Düellosu yol haritası maçı (yoksa null/undefined)
  roadmap_stage?: number | null;
  roadmap_node?: number | null;
}

export interface DuelListResponse {
  items: DuelResponse[];
}

export interface DuelParticipantItem {
  user_id: string;
  username?: string | null;
  avatar_url?: string | null;
  score: number;
  joined_at: string;
  left_at?: string | null;
}

export interface DuelStatusResponse extends DuelResponse {
  participants: DuelParticipantItem[];
}

export type DuelMode = 'multiple_choice' | 'wordle' | 'lingo' | 'fishing';

export interface DuelRoundPublic {
  round_index: number;
  mode: DuelMode;
  // multiple_choice alanlari:
  definition?: string | null;
  options?: string[] | null;
  // wordle alanlari (18 Eylul 2026) -- bu kullanicinin BU turdaki kendi
  // ilerlemesi (bkz. backend duels.py::_round_public_response).
  revealed?: string | null;
  guessed_letters?: string[] | null;
  wrong_guesses?: number | null;
  max_wrong_guesses?: number | null;
  // lingo alanlari (26 Kasim 2026 -- "sistemdeki kullanicilarla da
  // oynanacak" kullanici istegi uzerine duello fazi). lingo_guesses, bu
  // kullanicinin BU turda simdiye kadar gonderdigi tam-kelime
  // tahminlerinin TAM gecmisidir ({word, feedback}[]) -- wordle'daki tek
  // "revealed" string'inden farkli olarak, istemci sayfayi yeniden
  // actiginda/katildiginda TUM Wordle-tarzi tahmin tahtasini buradan
  // yeniden olusturabilsin diye.
  lingo_word_length?: number | null;
  lingo_locked?: (string | null)[] | null;
  lingo_guesses?: { word: string; feedback: string[] }[] | null;
  lingo_pot?: number | null;
  lingo_guesses_used?: number | null;
  lingo_max_guesses?: number | null;
  // 27 Kasım 2026 (Behçet'in format düzeltmesi) -- bu round 12 adımlık
  // LINGO_LENGTH_SEQUENCE'ın bir "bonus" basamağında mı -- true ise
  // tamamlama ödülü 2 katı.
  lingo_is_bonus?: boolean | null;
  // 27 Kasım 2026, kullanıcı isteği -- SADECE lingo modunda doldurulur
  // (diğer modlar bilerek anlamı hiç göndermez). Bu kullanıcının KENDİ
  // native_lang'ine göre -- o dil için çeviri yoksa null.
  meaning?: string | null;
  // 27 Kasım 2026 -- deneme başına 10 sn sayaç (round'un eski düz 60 sn'lik
  // ortak ends_at'i yerine; bkz. backend duels.py submit_round_guess_word
  // yorumu). Bu kullanıcıya özel.
  lingo_attempt_ends_at?: string | null;
  // Olta Düellosu (mode='fishing', 15 Aralık 2026) -- definition/options
  // multiple_choice ile aynı. correct_option SADECE tur bittiyse dolu.
  fish_kind?: FishKind | null;
  fish_points?: number | null;
  winner_id?: string | null;
  won_at?: string | null;
  lock_until?: string | null;
  server_now?: string | null;
  correct_option?: string | null;
  fish_caught?: number | null;
  fish_target?: number | null;
  match_ends_at?: string | null;
  scores?: Record<string, number> | null;
  started_at?: string | null;
  ends_at?: string | null;
}

export type FishKind = 'small' | 'medium' | 'big' | 'golden';

export interface DuelFishResponse {
  is_correct: boolean;
  caught: boolean;
  locked: boolean;
  lock_until?: string | null;
  round_over: boolean;
  winner_id?: string | null;
  fish_kind?: FishKind | null;
  fish_points: number;
  correct_option?: string | null;
  score: number;
}

export interface FishingNode {
  node: number;
  status: 'done' | 'current' | 'locked';
  best_score?: number | null;
}

export interface FishingStage {
  stage: number;
  key: 'pond' | 'river' | 'lake' | 'deep' | 'ocean';
  bot: 'kolay' | 'orta' | 'zor' | 'usta';
  nodes: FishingNode[];
  completed: number;
  total: number;
  unlocked: boolean;
}

export interface FishingRoadmap {
  stages: FishingStage[];
  current_stage?: number | null;
  current_node?: number | null;
  all_done: boolean;
  next_section_soon: boolean;
  quota_limit?: number | null; // null = sınırsız
  quota_used: number;
}

export interface DuelAnswerResponse {
  is_correct: boolean;
  correct_option: string;
  score: number;
}

// 18 Eylul 2026 -- POST /duels/{id}/rounds/guess-letter yaniti (wordle
// modu). mobile/src/api/types.ts ile birebir ayni alanlar.
export interface DuelGuessLetterResponse {
  letter: string;
  correct: boolean;
  revealed: string;
  guessed_letters: string[];
  wrong_guesses: number;
  max_wrong_guesses: number;
  is_complete: boolean;
  is_round_over: boolean;
  word: string | null;
  score: number;
  first_to_finish: boolean;
}

// 26 Kasim 2026 -- POST /duels/{id}/rounds/guess-word yaniti (lingo
// modu). DuelGuessLetterResponse ile AYNI ilke (is_round_over,
// first_to_finish), farki tam-kelime tahmini + pozisyon bazli geri
// bildirim + kilitli harfler (games.py::LingoGuessResponse ile AYNI
// alanlar).
export interface DuelLingoGuessResponse {
  guess: string;
  feedback: string[];
  locked: (string | null)[];
  guesses_used: number;
  max_guesses: number;
  pot: number;
  is_complete: boolean;
  is_round_over: boolean;
  word: string | null;
  score: number;
  first_to_finish: boolean;
  lingo_is_bonus?: boolean;
  lingo_attempt_ends_at?: string | null;
}

export interface DuelInviteItem {
  id: string;
  duel_id: string;
  status: 'pending' | 'accepted' | 'declined' | 'cancelled';
  is_inviter: boolean;
  other_user: UserCard | null;
  created_at: string;
  responded_at?: string | null;
}

export interface DuelInvitesListResponse {
  items: DuelInviteItem[];
}

export interface LeagueMemberItem {
  user_id: string;
  username?: string | null;
  avatar_url?: string | null;
  xp: number;
  is_me: boolean;
  // Faz 3 devami (10 Eylul 2026 -- "kazanilan oyun, kazanilan duello gibi
  // sayisal degerler eklenmeli, ayni puanda olanlar bunlara gore
  // siralanacak"): bu hafta xp_events'ten sayilan sayaclar -- backend
  // esitlikte siralamayi ONCE duels_won SONRA games_won SONRA
  // flashcards_reviewed'a gore kirar. flashcards_reviewed: ucuncu geri
  // bildirim (10 Eylul 2026 -- "quizlet ve flashcards basarilari da
  // eklensin") -- "quizlet" tarzi oyunlar zaten games_won icinde.
  games_won: number;
  duels_won: number;
  flashcards_reviewed: number;
}

export interface LeagueStatusResponse {
  league_id: string;
  tier_slug: string;
  tier_index: number;
  group_name: string;
  week_start: string;
  week_end: string;
  members: LeagueMemberItem[];
}

export interface LeagueOverviewGroup {
  league_id: string;
  tier_slug: string;
  tier_index: number;
  tier_name_tr: string;
  tier_name_en: string;
  group_name: string;
  member_count: number;
  top_members: LeagueMemberItem[];
  is_mine: boolean;
}

export interface LeagueOverviewResponse {
  groups: LeagueOverviewGroup[];
}

export interface QuestNodeItem {
  id: string;
  slug: string;
  title_tr: string;
  title_en: string;
  description_tr?: string | null;
  description_en?: string | null;
  requirement_type: string;
  requirement_count: number;
  reward_xp: number;
  reward_badge_code?: string | null;
  order_index: number;
  current_value: number;
  is_completed: boolean;
  is_unlocked: boolean;
  completed_at?: string | null;
  // ── v2 alanlari (10 Eylul 2026 -- gorev haritasi "harita" yeniden
  // tasarimi, bkz. backend/app/schemas/quests.py ayni yorum) ──
  world_slug?: string | null;
  world_title_tr?: string | null;
  world_title_en?: string | null;
  part_index?: number | null;
  part_title_tr?: string | null;
  part_title_en?: string | null;
  content_type: string;
  content_ref?: Record<string, unknown> | null;
  difficulty_index: number;
}

export interface QuestListResponse {
  items: QuestNodeItem[];
}

// ============================================================
// V2 Faz 3 devami (10 Eylul 2026 kullanici istegi) -- Ozel Lig
// (arkadaslardan + sistemdeki diger kullanicilardan olusan, kademe
// (tier) liglerinden BAGIMSIZ, haftalik donguye TABI OLMAYAN kucuk
// lig). Backend: backend/app/schemas/custom_leagues.py ile BIREBIR
// ayni alanlar.
// ============================================================

export interface CustomLeagueMemberItem {
  user_id: string;
  username?: string | null;
  display_name?: string | null;
  avatar_url?: string | null;
  xp: number;
  games_won: number;
  duels_won: number;
  flashcards_reviewed: number;
  is_me: boolean;
  is_creator: boolean;
  joined_at: string;
}

export interface CustomLeagueItem {
  id: string;
  name: string;
  created_by: string;
  max_members: number;
  member_count: number;
  created_at: string;
  is_creator: boolean;
}

export interface CustomLeagueListResponse {
  items: CustomLeagueItem[];
}

export interface CustomLeagueDetailResponse {
  id: string;
  name: string;
  created_by: string;
  max_members: number;
  created_at: string;
  members: CustomLeagueMemberItem[];
}

export interface CustomLeagueInviteItem {
  id: string;
  league_id: string;
  league_name: string;
  inviter_id: string;
  inviter_username?: string | null;
  inviter_display_name?: string | null;
  invitee_id: string;
  invitee_username?: string | null;
  invitee_display_name?: string | null;
  status: 'pending' | 'accepted' | 'declined' | 'cancelled';
  created_at: string;
  is_received: boolean;
}

export interface CustomLeagueInvitesListResponse {
  items: CustomLeagueInviteItem[];
}

// ── İstatistik & Raporlama Faz 2 — içerik doğruluk analitiği (11 Eylül 2026) ──
// Backend: admin_platform.py /content-accuracy/{summary,questions,words}
// (bkz. migration 062 + exam_question_stats view'i). "3'lü segmentasyon":
// sistem soruları, sistem kelimeleri (general_word_pool), kullanıcı
// kelimeleri (words).
export interface ContentAccuracyAgg {
  items_with_attempts: number;
  total_attempts: number;
  accuracy_percent: number | null;
}

export interface ContentAccuracySummary {
  system_questions: ContentAccuracyAgg;
  system_words: ContentAccuracyAgg;
  user_words: ContentAccuracyAgg;
  // Faz 3 madde C — veri kapsamı gözlem noktası (topic_practice_attempts
  // tablosu tüm kullanıcılarda boş olabilir, bkz. devir notları).
  topic_practice_attempts_total: number;
}

export interface QuestionAccuracyItem {
  question_id: string;
  exam_type: ExamType;
  learning_lang: string;
  topic_tag?: string | null;
  difficulty_level?: string | null;
  total_attempts: number;
  correct_count: number;
  wrong_count: number;
  accuracy_ratio: number | null;
  option_counts: Record<string, number> | null;
  question_text?: string | null;
  correct_option?: string | null;
}

export interface QuestionAccuracyResponse {
  items: QuestionAccuracyItem[];
  total_returned: number;
}

export interface WordAccuracyItem {
  // source=system → general_word_id; source=user → word_id + user_id
  general_word_id?: string;
  word_id?: string;
  user_id?: string;
  word: string;
  source_lang: string;
  target_lang: string;
  difficulty_level?: string | null;
  status?: string | null;
  list_type?: string | null;
  total_attempts: number;
  correct_count: number;
  wrong_count: number;
  accuracy_ratio: number | null;
}

export interface WordAccuracyResponse {
  items: WordAccuracyItem[];
  total_returned: number;
  source: 'system' | 'user';
}

// ── İstatistik & Raporlama Faz 3 madde C — Veri doğruluğu/güvenilirlik
// paneli (11 Eylül 2026). Faz 1/2'nin doğruluk sıralamasına ek olarak
// otomatik anomali tespiti: option_counts'ta baskın yanlış şık varsa
// (cevap anahtarı hatalı olabilir) veya doğruluk aşırı düşükse içerik
// işaretlenir; admin panelden 'düzeltildi'/'göz ardı et' olarak
// kapatılabilir. Backend: admin_platform.py /content-accuracy/flags/*
// (bkz. migration 065_content_flags.sql, content_flag_service.py).
export type ContentFlagType = 'exam_question' | 'system_word' | 'user_word';
export type ContentFlagReason = 'dominant_wrong_option' | 'low_accuracy';
export type ContentFlagStatus = 'open' | 'fixed' | 'dismissed';

export interface ContentFlagContent {
  // exam_question
  question_text?: string | null;
  exam_type?: string | null;
  topic_tag?: string | null;
  correct_option?: string | null;
  // system_word / user_word
  word?: string | null;
  source_lang?: string | null;
  target_lang?: string | null;
  user_id?: string | null;
}

export interface ContentFlagItem {
  id: string;
  content_type: ContentFlagType;
  content_id: string;
  reason: ContentFlagReason;
  metric_snapshot: {
    total_attempts?: number;
    accuracy_ratio?: number | null;
    option_counts?: Record<string, number> | null;
    correct_option?: string | null;
    dominant_wrong_option?: string | null;
  };
  status: ContentFlagStatus;
  detected_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  admin_note: string | null;
  content: ContentFlagContent | null;
}

export interface ContentFlagsResponse {
  items: ContentFlagItem[];
  total_returned: number;
}

export interface ContentFlagScanResult {
  by_type: Record<ContentFlagType, { created: number; updated: number; skipped: number }>;
  total: { created: number; updated: number; skipped: number };
  scanned_at: string;
}

// İstatistik & Raporlama V2 öncelik #3, Faz 3 madde E — "Zaman bazlı
// periyodik snapshot+cron". Backend: admin_platform.py /platform-stats/
// snapshots/* (bkz. migration 066_platform_daily_snapshots.sql,
// platform_snapshot_service.py). Üretimde günlük bir Claude scheduled
// task tarafından doldurulur; bu tipler admin panelde geçmiş trend
// görünümü + manuel yeniden tetikleme için.
export interface PlatformDailySnapshot {
  id: string;
  snapshot_date: string;
  new_signups_count: number;
  active_users_count: number;
  total_study_minutes: number;
  total_new_words: number;
  avg_topic_accuracy: number | null;
  total_xp_awarded: number;
  premium_users_count: number;
  total_active_profiles: number;
  captured_at: string;
}

export interface PlatformSnapshotsResponse {
  items: PlatformDailySnapshot[];
  total_returned: number;
}

// İstatistik & Raporlama V2 öncelik #3, Faz 3 madde H — "Abonelik-segment
// korelasyonu". Backend: admin_platform.py /admin/subscription-segments
// (bkz. subscription_segment_service.py). study_sessions VE
// topic_practice_attempts tabloları üretimde BOŞ olduğu için (bkz. o
// servisin docstring'i) aktiflik/tekrar metrikleri daily_progress'ten
// geliyor — avg_topic_accuracy_percent şu an her zaman null dönebilir,
// bu BEKLENEN bir durum, hata değil.
export interface SubscriptionSegmentMetrics {
  total_users: number;
  active_users: number;
  active_rate_percent: number;
  avg_words_reviewed_per_active_user: number;
  avg_new_words_per_active_user: number;
  avg_topic_accuracy_percent: number | null;
  avg_xp_per_active_user: number;
  avg_current_streak: number;
  insufficient_data: boolean;
}

export interface SubscriptionSegmentPlan {
  plan_code: string;
  active_count: number;
}

export interface SubscriptionSegmentsResponse {
  period_days: number;
  premium: SubscriptionSegmentMetrics;
  free: SubscriptionSegmentMetrics;
  by_plan: SubscriptionSegmentPlan[];
}

// İstatistik & Raporlama V2 öncelik #3, Faz 3 madde I — "Admin filtreleme/
// benchmark/takvim". Backend: admin_platform.py /admin/platform-stats/
// benchmark (bkz. platform_snapshot_service.py::get_snapshot_benchmark).
// "Takvim" (ısı haritası) ve "filtreleme" (gün aralığı) tarafı saf
// frontend — PlatformDailySnapshot listesiyle (getPlatformSnapshots)
// besleniyor, ayrı bir tip gerektirmiyor.
export interface PlatformSnapshotBenchmarkMetrics {
  days_with_data: number;
  total_new_signups: number;
  avg_active_users: number;
  total_study_minutes: number;
  total_new_words: number;
  avg_topic_accuracy: number | null;
  total_xp_awarded: number;
  avg_premium_users: number;
  avg_total_active_profiles: number;
}

export interface PlatformSnapshotBenchmark {
  period_days: number;
  current: PlatformSnapshotBenchmarkMetrics;
  previous: PlatformSnapshotBenchmarkMetrics;
  pct_change: Record<string, number | null>;
  insufficient_data: boolean;
}

// ── Adaptif Öğrenme Motoru Madde 2 (24 Eylül 2026) — haftalık çalışma programı ──
export interface StudyProgramTopic {
  topic_tag: string;
  reason: 'weak' | 'next' | string;
  title: string;
  grammar_slug?: string | null;
  wrong_count: number;
  total_count: number;
  practiced_count: number;
  practiced_correct: number;
  target_count: number;
  done: boolean;
  // 24 Kasım 2026 -- o günkü/haftaki konuyla eşleşen Sınav Taktiği (varsa).
  tactic?: ExamTacticItem | null;
}

// 24 Kasım 2026 -- ay sonu taktik sınavı (bkz. backend StudyProgramMonthlyExam)
export interface StudyProgramMonthlyExam {
  available: boolean;
  month_start: string;
  topic_count: number;
  answered_count: number;
  target_count: number;
  done: boolean;
}

export interface StudyProgram {
  available: boolean;
  learning_lang: string;
  week_start?: string | null;
  level?: string | null;
  focus_topics: StudyProgramTopic[];
  today?: { new_words_today: number; new_word_goal: number; reviews_due: number } | null;
  weekend_quiz?: { available: boolean; answered_count: number; target_count: number; done: boolean } | null;
  // 23 Kasım 2026 -- "Haftalık Toplu Pratik": mobile/src/api/types.ts ile
  // birebir aynı alan (bkz. backend StudyProgramBulkPractice).
  bulk_practice?: { available: boolean; topic_count: number; all_topics_done: boolean } | null;
  // 24 Kasım 2026 -- "Ayın Taktik Sınavı" (bkz. backend StudyProgramMonthlyExam)
  monthly_exam?: StudyProgramMonthlyExam | null;
  completed_topics: number;
}

// ── Görsel Tara — premium özellik (10 Kasım 2026 kullanıcı isteği) ──
// Bir görseldeki metni okuyup çevirir + öğrenilmeye değer kelimeleri
// çıkarır (bkz. backend image_scan.py / image_scan_service.py).
export interface ScannedWord {
  word: string;
  meaning: string;
  word_type?: string | null;
  example?: string | null;
}

export interface ImageScanResult {
  detected_text: string;
  detected_lang?: string | null;
  translation: string;
  target_lang: string;
  words: ScannedWord[];
}

// ── Çengel Bulmaca (crossword) — 18 Kasım 2026 kullanıcı isteği ──
// bkz. backend/app/services/crossword_service.py + api/routes/crossword.py.
// Mobile'daki (mobile/src/api/types.ts) AYNI tipler — web/mobile arasında
// birebir tutarlılık için.
// 23 Kasım 2026 kullanıcı isteği: üç mod -- standard (eskisi gibi), reverse
// (öğrenilen dil ipucu -> ana dil cevap), own_pool (kullanıcının kendi
// 'Kelimelerim' listesinden, kullanıcıya özel).
export type CrosswordMode = 'standard' | 'reverse' | 'own_pool';

export interface CrosswordTierSummary {
  name: string;
  band: string;
  level_from: number;
  level_to: number;
  completion_xp: number;
}

export interface CrosswordLevelsResponse {
  mode: CrosswordMode;
  current_level: number;
  max_level: number;
  tiers: CrosswordTierSummary[];
}

export interface CrosswordWord {
  word_id: string;
  clue_text: string;
  row_start: number;
  col_start: number;
  direction: 'across' | 'down';
  answer_length: number;
  // 27 Kasim 2026 -- kelime carki: cevabin harf kumesi (SIRASI KARISTIRILMIS),
  // HENUZ COZULMEMIS kelimeler dahil HER ZAMAN dolu gelir (bkz. backend
  // crossword.py _public_words) -- dogru sirayi vermez, sadece carkta hangi
  // harflerin bulundugunu bildirir.
  letters: string[];
  // Sadece bu kelime zaten cozulmusse dolu gelir (bkz. backend crossword.py
  // _public_words) -- yarim birakilan bir seviyeye geri donuldugunde
  // cozulmus kelimeleri BOS degil DOLU gostermek icin.
  answer?: string;
  // 27 Kasim 2026 -- kelime carki tasarimi: dogru cevaplaninca gosterilen
  // sonuc panelinde ornek cumle + tanim (answer ile AYNI gating: sadece
  // cozulmus kelimede dolu gelir). own_pool (Kelimelerim) kaynakli
  // kelimelerde definition hic yok, example olabilir.
  example?: string;
  definition?: string;
}

export interface CrosswordLevelResponse {
  level: number;
  mode: CrosswordMode;
  tier_name: string;
  puzzle_id: string;
  grid_width: number;
  grid_height: number;
  words: CrosswordWord[];
  solved_word_ids: string[];
  completed: boolean;
}

export interface CrosswordHintResult {
  position: number;
  letter: string;
  xp_spent: number;
}

export interface CrosswordAttemptResult {
  correct: boolean;
  already_solved: boolean;
  solved_word_ids: string[];
  puzzle_complete: boolean;
  word_xp_awarded: number;
  completion_xp_awarded: number;
  next_level: number | null;
  // 27 Kasim 2026 -- kelime carki sonuc paneli icin: SADECE correct=true
  // iken dolu gelir (bkz. backend crossword.py attempt_word).
  answer?: string;
  example?: string;
  definition?: string;
}


// ── ÖSYM sınav takvimi + sınav planları (27 Aralık 2026, migration 174) ──
export interface ExamCalendarItem {
  id: string;
  code: 'yds' | 'yokdil' | 'e-yds' | 'e-yokdil' | 'e-tep' | string;
  name: string;
  language: string | null;
  exam_at: string; // ISO, Europe/Istanbul
  time_approx: boolean;
  apply_start: string | null;
  apply_end: string | null;
  late_apply: string | null;
  result_date: string | null;
  source_name: string;
  source_url: string;
  verified: boolean;
}

export interface ExamPlanItem {
  day_of_week: number;
  time_slot: string;
  activity: string;
  duration_min: number;
  link_url?: string;
}

export interface ExamPlan {
  id: string;
  exam_calendar_id: string | null;
  exam_name: string;
  exam_at: string;
  start_date: string; // YYYY-MM-DD
  template_kind: 'ready' | 'custom';
  template_name: string;
  items: ExamPlanItem[];
  created_at: string;
}

export interface ExamPlanCreate {
  exam_calendar_id?: string | null;
  // Takvimde olmayan sınav (IELTS, TOEFL, Goethe...) için kullanıcının kendi tarihi
  custom_exam_name?: string;
  custom_exam_code?: string;
  custom_exam_date?: string; // YYYY-MM-DD
  start_date: string;
  template_kind: 'ready' | 'custom';
  template_name: string;
  items: ExamPlanItem[];
}
