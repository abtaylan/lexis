// src/api/types.ts — Backend ile uyumlu tip tanımları (web/src/types/index.ts'ten
// mobil Faz 1 kapsamına taşındı; Faz 2/3 sosyal tipleri de forward-compat için
// eklendi, ama Faz 1 ekranları bunları kullanmıyor).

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
  premium_until?: string;
  premium_tier?: 'bronze' | 'silver' | 'gold' | null;
  // Referans/Davet Programı (V2 öncelik #8) — trigger'da otomatik atanır,
  // bkz. supabase/migrations/069_referral_program.sql.
  referral_code?: string;
  avatar_url?: string | null;
}

// ── Referans/Davet Programı (V2 öncelik #8) ─────────────────────
// bkz. backend/app/api/routes/referrals.py GET /me (web ile aynı şekil,
// web/src/types/index.ts ReferralItem/ReferralsSummary ile birebir aynı).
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

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: { id: string; email: string; display_name: string };
}

export interface OtpPendingResponse {
  pending: true;
  email: string;
  purpose: 'login' | 'register';
  message?: string;
}

export interface Language {
  code: string;
  name_native: string;
  name_en: string;
  flag_emoji?: string;
  is_active: boolean;
}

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

export type ReminderLead = '15min' | '1hour' | 'day_start';

export interface RelatedTopic {
  slug: string;
  title: string;
  link_url: string;
  topic_number?: number | null;
}

// Kullanıcı isteği (3 Kasım 2026): web/src/types/index.ts::ScheduleProgress
// ile AYNI şekil.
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
  related_topics?: RelatedTopic[];
  topic_number?: number | null;
  week_topic_count?: number;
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

export interface ScheduleTemplateItem {
  day_of_week: number;
  time_slot: string;
  activity: string;
  duration_min: number;
  link_url?: string;
  // 15 Ekim 2026 -- Program Haritası gün/tarih karışıklığı düzeltmesi: her
  // maddeye artık GERÇEK bir takvim tarihi (YYYY-MM-DD) ekleniyor.
  date?: string;
  activity_key?: string;
  reminder_lead?: ReminderLead | null;
  related_topics?: RelatedTopic[];
  topic_number?: number | null;
  week_topic_count?: number;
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

// Kaçırılan gün/etkinlik takibi (15 Ekim 2026 kullanıcı isteği) — web
// ile birebir aynı şekil, bkz. web/src/types/index.ts ScheduleMiss.
export interface ScheduleMiss {
  id: string;
  user_id: string;
  schedule_item_id: string | null;
  activity_snapshot: string;
  week_start: string; // YYYY-MM-DD (o haftanın Pazar günü)
  created_at: string;
  resolved_at: string | null;
}

// Canlı "Program Haritası" — 20 haftalık yol haritası (15 Ekim 2026 kullanıcı
// isteği). bkz. backend study_roadmap_weeks tablosu + GET /schedule/roadmap.
export interface RoadmapWeek {
  id: string;
  user_id: string;
  week_number: number; // 1-20
  start_date: string; // YYYY-MM-DD (Pazartesi)
  end_date: string; // YYYY-MM-DD (Pazar)
  phase_label: string; // "Faz 1" | "Faz 2" | "Faz 3"
  topic_slug: string | null;
  topic_title_tr: string | null;
  topic_slugs?: string[] | null;
  level: 'a2' | 'b1' | 'b2' | 'c1' | null;
  focus_note: string | null;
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
  progress: RoadmapProgress;
}

// 16 Ekim 2026 -- "Çalışma Notlarım" sayfası (mobil): bir gün Takvimde
// "Yapıldı" olarak işaretlenince, o gün için Gemini/NotebookLM'den alınan
// özetlerin/görsellerin kullanıcı tarafından saklandığı notlar (bkz. backend
// study_notes tablosu + /study-notes route'ları; web'deki types/index.ts ile
// birebir aynı).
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
}

// 16 Ekim 2026, İKİNCİ kullanıcı isteği (aynı gün, mobil karşılığı): gün
// detayı artık tek bir "topic_title" + yan not listesi değil, o günün TÜM
// konularını (ana + ilgili, her biri kendi Gemini/NotebookLM/manuel
// notlarıyla) bir dizi olarak dönüyor (bkz. web/src/types/index.ts).
export interface StudyDayTopic {
  slug: string;
  title: string | null;
  topic_number: number | null;
  link_url: string | null;
  is_main: boolean;
  notes: StudyNote[];
}

export interface StudyDayDetail {
  date: string; // YYYY-MM-DD
  activities: string[];
  week_topic_count?: number;
  topics: StudyDayTopic[];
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
    total: number;
    learned: number;
    learning: number;
    archived: number;
    active: number;
    passive: number;
  };
  type_breakdown: TypeBreakdown[];
  daily_added: DailyAdded[];
  daily_progress: DailyProgressRow[];
}

// ── Sosyal (arkadaşlar/takip/mesajlaşma/herkese açık profil) — web'in
// types/index.ts'inden birebir. Meydan okuma (challenge) tipleri de
// forward-compat için eklendi ama Faz 3 mobil ekranları henüz kullanmıyor
// (bkz. backlog — Challenges sekmesi bilinçli olarak sonraki bir faza
// bırakıldı, web'deki friends sayfasının ~%40'ını oluşturan ayrı bir
// oyun-entegrasyonu alt özelliği). ──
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

// ── Abonelik (Premium) ──────────────────────────────────────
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
}

// ── Mobil Apple/Google IAP — kullanıcı kararı: web'de iyzico kalıyor,
// mobilde store kuralları gereği native IAP kullanılıyor (bkz.
// mobile/src/app/(app)/premium.tsx ve backend app/api/routes/subscription.py
// içindeki aynı gerekçe notu). PricingPlan/CheckoutResponse yukarıda hâlâ
// mobil types.ts'te duruyor (forward-compat / web ile tip paylaşımı için)
// ama premium.tsx artık bunları KULLANMIYOR.
export interface VerifyPurchaseRequest {
  platform: 'ios' | 'android';
  product_id: string;
  transaction_id: string;
  purchase_token: string;
}

export interface VerifyPurchaseResponse {
  is_premium: boolean;
  premium_until?: string;
  plan_code?: string;
  status?: string;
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

export interface XpSummary {
  total_xp: number;
  level: number;
  current_level_xp_floor: number;
  next_level_xp_target: number;
  xp_into_level: number;
  xp_to_next_level: number;
}

export type LeaderboardPeriod = 'all' | 'weekly' | 'monthly';

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  username: string;
  display_name: string | null;
  level: number;
  xp: number;
}

export interface LeaderboardResponse {
  period: LeaderboardPeriod;
  top: LeaderboardEntry[];
  me: LeaderboardEntry & { in_top: boolean };
}

// Rozetler — bkz. backend/app/services/badge_service.py::get_user_badges /
// web'deki lib/api.ts::UserBadge ile birebir aynı şekil.
export interface UserBadge {
  badge_code: string;
  period_key: string | null;
  earned_at: string;
  meta: Record<string, unknown>;
  badges: {
    name_tr: string;
    name_en: string;
    description_tr: string;
    description_en: string;
    icon_emoji: string;
  } | null;
}

// Rozetler ve Ödüller — TAM katalog (V2 öncelik #2). Backend:
// GET /stats/badges/catalog. web'deki lib/api.ts::BadgeCatalogItem ile
// birebir aynı şekil.
export interface BadgeCatalogItem {
  code: string;
  kind: 'achievement' | 'title';
  category: string;
  icon_emoji: string;
  name_tr: string; name_en: string; name_de: string; name_fr: string; name_es: string;
  name_it: string; name_ar: string; name_ru: string; name_ja: string; name_pt: string;
  description_tr: string; description_en: string; description_de: string; description_fr: string; description_es: string;
  description_it: string; description_ar: string; description_ru: string; description_ja: string; description_pt: string;
  requirement_tr: string | null;
  requirement_en: string | null;
  earned: boolean;
  earned_at: string | null;
  period_key: string | null;
}

// GET /stats/report?period=week|month. web'deki lib/api.ts::UserReport ile
// birebir aynı şekil.
export interface UserReportTopicAccuracy {
  topic_tag: string;
  attempts: number;
  accuracy: number;
}

export interface UserReportLeagueHistoryEntry {
  week_start: string | null;
  tier_slug: string | null;
  outcome: string | null;
  final_rank: number | null;
  final_xp: number | null;
}

export interface UserReport {
  period: 'week' | 'month';
  learning_lang: string;
  range: { current_start: string; previous_start: string; now: string };
  study: {
    minutes_current: number; minutes_previous: number; minutes_change_pct: number | null;
    sessions_current: number; sessions_previous: number; sessions_change_pct: number | null;
  };
  streak: { current: number; longest: number };
  vocabulary: {
    total_words: number; learned_words: number; learned_pct: number;
    new_words_current: number; new_words_previous: number; new_words_change_pct: number | null;
  };
  games: {
    sessions_current: number; sessions_previous: number; sessions_change_pct: number | null;
    avg_score_current: number; avg_score_previous: number;
  };
  exam: {
    accuracy_current: number | null; accuracy_previous: number | null;
    weak_topics: UserReportTopicAccuracy[]; strong_topics: UserReportTopicAccuracy[];
  };
  quests: {
    completed_total: number; completed_current: number; completed_previous: number;
    total_active_nodes: number; progress_pct: number;
  };
  badges: { total_earned: number; earned_current: number };
  league: { current_tier: string | null; history: UserReportLeagueHistoryEntry[] };
  subscription: { is_premium: boolean; premium_until: string | null };
  platform: {
    cohort_size: number;
    active_peers_current: number;
    avg_minutes_current: number | null;
    avg_new_words_current: number | null;
    avg_accuracy_current: number | null;
    xp_percentile: number | null;
    same_country_cohort: boolean;
  };
}

// ── Games ────────────────────────────────────────────────────
export type GameMode =
  | 'wordle'
  | 'multiple_choice'
  | 'typing'
  | 'matching'
  | 'listening'
  | 'sprint'
  | 'sentence_building'
  // Boşluk Doldurma / Doğru mu Yanlış mı / Kelime Zinciri (28 Eylül 2026,
  // kullanıcı isteği: "yeni oyun önerisi bekliyorum senden" -- üç yeni mod).
  | 'fill_blank'
  | 'true_false'
  | 'word_chain'
  // Gramer Pratiği (23 Ekim 2026): Cümle Kurma modunun yanına eklenen,
  // 91 gramer konusundan rastgele seçilen serbest metin çeviri havuzu.
  | 'grammar_sentence'
  // Lingo (26 Kasım 2026, Behçet'in kullanıcı isteği) -- TRT1 "Lingo
  // Türkiye" uyarlaması: tam kelime tahmini + Wordle tarzı geri bildirim
  // + kilitli harf mekaniği (bkz. backend games.py docstring'i).
  | 'lingo'
  // Telaffuz (Aralık 2026) -- cihaz içi konuşma tanıma; bkz. docs/telaffuz-plani.md.
  | 'speaking'
  | 'speak_recall';
export type PoolSource = 'own' | 'general';
export type Direction = 'word_to_meaning' | 'meaning_to_word' | 'definition_to_word';

export interface GameSession {
  id: string;
  mode: GameMode;
  pool_source: PoolSource;
  direction: Direction;
  score: number;
  xp_earned: number;
  started_at: string;
  ended_at: string | null;
}

export interface GameWordOption {
  id: string;
  text: string;
}

export interface NextWordResult {
  finished: boolean;
  word_id?: string | null;
  general_word_id?: string | null;
  word?: string | null;
  meaning?: string | null;
  example?: string | null;
  options?: GameWordOption[] | null;
  direction?: Direction | null;
  word_length?: number | null;
  revealed?: string | null;
  max_wrong_guesses?: number | null;
  // ── lingo moduna özel alanlar (26 Kasım 2026) ──
  lingo_word_length?: number | null;
  lingo_locked?: (string | null)[] | null;
  lingo_max_guesses?: number | null;
  lingo_guesses_used?: number | null;
  lingo_pot?: number | null;
  // 27 Kasım 2026 -- bu kelime 12 adımlık LINGO_LENGTH_SEQUENCE'ın bir
  // "bonus" basamağında mı (3x4 -> bonus -> 3x5 -> bonus -> final 4-5-6-7).
  lingo_is_bonus?: boolean | null;
  // 27 Kasım 2026 -- süre/final sistemi (TRT1 "Lingo Türkiye" formatı).
  // lingo_attempt_ends_at: final DIŞI kelimelerde her denemenin kendi 10
  // saniyelik sayacı. lingo_is_final: bu kelime dizinin son 4 basamağından
  // biri mi (4/5/6/7 harfli final). lingo_final_pot: final boyunca
  // BİRİKEN ortak kasa. lingo_final_clock_ends_at: finalin TEK, ORTAK,
  // sıfırlanmayan 120 saniyelik saati. lingo_awaiting_final_choice: 6
  // harfli bilindi, 7 harfliye (büyük ödül) geçmeden önce risk/bank
  // seçimi bekleniyor.
  lingo_attempt_ends_at?: string | null;
  lingo_is_final?: boolean;
  lingo_final_pot?: number | null;
  lingo_final_clock_ends_at?: string | null;
  lingo_awaiting_final_choice?: boolean;
  // ── sentence_building (cümle kurma) moduna özel alan ──
  sentence_tokens?: string[] | null;
  // ── grammar_sentence (Gramer Pratiği) moduna özel alanlar ──
  grammar_sentence_id?: string | null;
  question_type?: 'tr_en' | 'en_tr' | null;
  prompt_sentence?: string | null;
  correct_sentence?: string | null;
  acceptable_answers?: string[] | null;
  word_hints?: { phrase: string; translation: string }[] | null;
  topic_tag?: string | null;
  level?: string | null;
}

export interface GameAttemptResult {
  id: string;
  is_correct: boolean;
  xp_awarded: number;
  session_score: number;
  leveled_up: boolean;
  new_level: number | null;
}

export interface GuessLetterResult {
  letter: string;
  correct: boolean;
  revealed: string;
  guessed_letters: string[];
  wrong_guesses: number;
  max_wrong_guesses: number;
  is_complete: boolean;
  is_game_over: boolean;
  word?: string | null;
  xp_awarded: number;
  leveled_up: boolean;
  new_level: number | null;
}

// 26 Kasım 2026 -- POST /games/sessions/{id}/lingo/guess yanıtı.
// GuessLetterResult ile AYNI ilke, farkı tam-kelime tahmini + pozisyon
// bazlı geri bildirim + kilitli harfler.
export interface LingoGuessResult {
  guess: string;
  feedback: string[];
  locked: (string | null)[];
  guesses_used: number;
  max_guesses: number;
  pot: number;
  is_complete: boolean;
  is_game_over: boolean;
  word?: string | null;
  xp_awarded: number;
  leveled_up: boolean;
  new_level: number | null;
  lingo_is_bonus?: boolean;
  // 27 Kasım 2026 -- /lingo/guess, /lingo/timeout, /lingo/final/choice
  // ÜÇÜNÜN DE DÖNDÜĞÜ AYNI şekil (bkz. NextWordResult'taki eşdeğer alanlar).
  lingo_attempt_ends_at?: string | null;
  lingo_is_final?: boolean;
  lingo_final_pot?: number | null;
  lingo_final_clock_ends_at?: string | null;
  lingo_awaiting_final_choice?: boolean;
  // "stage_won" | "grand_prize_won" | "grand_prize_lost" | "final_timeout"
  // | "banked" | "risked"
  lingo_final_result?: string | null;
}

export interface GameFinishResult {
  id: string;
  mode: GameMode;
  pool_source: PoolSource;
  score: number;
  xp_earned: number;
  started_at: string;
  ended_at: string;
  word_count: number;
  correct_count: number;
}

// ── Sınav Hazırlık Alanı (Exam Prep — YDS/YÖKDİL/IELTS/TOEFL) ──────────────
// 18 Eylul 2026 -- 'placement' EXAM_TYPE_ORDER (exam-prep.tsx) gibi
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
  question_id?: string | null;
  question_text?: string | null;
  options?: ExamQuestionOption[] | null;
  question_index?: number | null;
  total_questions?: number | null;
}

export interface ExamRelatedWord {
  word: string;
  meaning: string;
  example?: string | null;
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
  related_words?: ExamRelatedWord[] | null;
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

// "Konu Bazlı Çeviri Pratiği" (23 Ekim 2026, Behçet'in kullanıcı isteği) --
// web/src/types/index.ts::TopicTranslationQuestionItem ile birebir aynı.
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

// "Sınav Taktikleri" (23 Kasım 2026, Behçet'in kullanıcı isteği) --
// backend ExamTacticItem ile birebir aynı. topic_tag dolu ise gerçek bir
// gramer konusuna bağlıdır (pratik ekranına yönlendirilir); boş ise bir
// soru TİPİNE (çeviri/cümle tamamlama/paragraf tamamlama) ait genel bir
// stratejidir, salt okunur gösterilir.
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
// words.py::WordOfTheDayResponse, web/src/types/index.ts::WordOfTheDayResult
// ile ayni sekil). found=false iken diger alanlar yoktur -- widget bu
// durumda sessizce hic render edilmez.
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

// 18 Eylul 2026 -- GET /exams/placement/status yaniti (bkz. dashboard.tsx'teki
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
  explanation?: string | null;
  topic_tag?: string | null;
}

export interface ExamQuestionSuggestionResult {
  id: string;
  status: string;
  xp_awarded: number;
}

// "Hata bildirimi" butonu — 16 Ekim 2026 (bkz. backend exams.py::report_question)
export type QuestionReportReason = 'wrong_answer' | 'typo_unclear' | 'other';

export interface QuestionReportInput {
  reason: QuestionReportReason;
  details?: string;
}

export interface QuestionReportResult {
  id: string;
  status: string;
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

// ── Günün Okuma Parçası (14 Ekim 2026) — bkz. backend/app/schemas/grammar.py'deki
// aynı adlı Pydantic şemaları (StudyPassage*) ──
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

// ── V2 §6.3 Faz 3 — Düello, Lig, Görev Haritası ──
// web/src/types/index.ts'teki aynı adlı tiplerle birebir (backend Pydantic
// şemalarına karşılık gelir, bkz. backend/app/schemas/duels.py|leagues.py|quests.py).

export type DuelStatus = 'waiting' | 'active' | 'finished' | 'cancelled';

export interface DuelParticipantItem {
  user_id: string;
  username?: string | null;
  avatar_url?: string | null;
  score: number;
  joined_at: string;
  left_at?: string | null;
}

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
  // lingo alanlari (26 Kasim 2026) -- lingo_guesses, bu kullanicinin BU
  // turda simdiye kadar gonderdigi tam-kelime tahminlerinin TAM gecmisi.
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
  // 27 Kasım 2026 -- deneme başına 10 sn sayaç (round'un eski düz 60
  // sn'lik ortak ends_at'i yerine). Bu kullanıcıya özel.
  lingo_attempt_ends_at?: string | null;
  started_at: string | null;
  ends_at: string | null;
  // Olta Düellosu (mode='fishing') -- correct_option SADECE tur bittiyse dolu.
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
// modu). games.py::GuessLetterResult ile ayni alan adlari, farki:
// is_round_over (bu KULLANICI icin bu tur bitti mi) ve first_to_finish
// (yaris bonusu kazandi mi).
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
// modu). DuelGuessLetterResponse ile AYNI ilke, farki tam-kelime
// tahmini + pozisyon bazli geri bildirim + kilitli harfler.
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
// web/src/types/index.ts'teki aynı adlı tiplerle birebir (bkz.
// backend/app/schemas/custom_leagues.py).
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
  // 23 Kasım 2026 -- "Haftalık Toplu Pratik" (bkz. backend StudyProgramBulkPractice)
  bulk_practice?: { available: boolean; topic_count: number; all_topics_done: boolean } | null;
  // 24 Kasım 2026 -- "Ayın Taktik Sınavı" (bkz. backend StudyProgramMonthlyExam)
  monthly_exam?: StudyProgramMonthlyExam | null;
  completed_topics: number;
}

// ── "Günlük Kelime Avı" (24 Eylül 2026, Madde 2 seçimi) ────────────────
// backend/app/api/routes/daily_challenge.py ile birebir aynı alan eşleşmesi
// (web/src/lib/api.ts ile de aynı).
export interface DailyChallengeState {
  puzzle_date: string;
  learning_lang: string;
  revealed: string;
  guessed_letters: string[];
  wrong_guesses: number;
  max_wrong_guesses: number;
  is_complete: boolean;
  is_failed: boolean;
  word: string | null;
  meaning: string | null;
  example: string | null;
  streak: number;
}

export interface DailyChallengeGuessResult {
  letter: string;
  correct: boolean;
  revealed: string;
  guessed_letters: string[];
  wrong_guesses: number;
  max_wrong_guesses: number;
  is_complete: boolean;
  is_failed: boolean;
  word: string | null;
  meaning: string | null;
  example: string | null;
  streak: number;
}

// ── "Roleplay/diyalog botu" (24 Eylül 2026, Madde 2 — ikinci seçim) ────
// backend/app/api/routes/roleplay.py ile birebir aynı alan eşleşmesi (web
// ile de aynı).
export interface RoleplayScenarioSummary {
  slug: string;
  title_tr: string;
  title_en: string;
}

export interface RoleplayCategory {
  slug: string;
  title_tr: string;
  title_en: string;
  icon: string;
  scenarios: RoleplayScenarioSummary[];
}

export interface RoleplayOption {
  id: string;
  text: string;
}

export interface RoleplaySessionResponse {
  id: string;
  scenario_slug: string;
  category_slug: string;
  learning_lang: string;
  status: string;
  bot_line: string;
  options: RoleplayOption[];
}

export interface RoleplayChoiceResponse {
  reaction: string;
  quality: 'good' | 'ok' | 'poor';
  next_bot_line: string | null;
  options: RoleplayOption[] | null;
  status: string;
  xp_awarded: number;
}

export interface RoleplayFinishResponse {
  status: string;
  xp_awarded: number;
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
// 200 sabit seviye, (learning_lang, native_lang) başına paylaşılan katalog;
// ilerleme kullanıcının genel kelime seviyesinden bağımsız, her zaman 1'den
// başlar (user_crossword_progress).
// 23 Kasim 2026 kullanici istegi: cengel bulmaca uc modda oynanabilir --
// standard (eskisi gibi: ana dil ipucu -> ogrenilen dil cevap), reverse
// (ogrenilen dil ipucu -> ana dil cevap), own_pool ('Kelimelerim'
// listesinden, kullaniciya ozel). bkz. backend crossword_service.py.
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
