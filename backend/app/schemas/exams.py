"""
backend/app/schemas/exams.py

Sınav Hazırlık Alanı (V2 §1.1) pydantic şemaları. games.py/schemas/games.py
ile aynı desen: Enum tipleri + Create/Response modelleri.
"""

from datetime import datetime
from enum import Enum

from pydantic import BaseModel, Field


class ExamType(str, Enum):
    yds = "yds"
    yokdil = "yokdil"
    ielts = "ielts"
    toefl = "toefl"
    placement = "placement"  # 18 Eylul 2026 -- coklu dil seviye tespit sinavi (bkz. seed_placement_exam_questions.py)
    # 30 Kasim 2026 (Gorev 4, bkz. 131_multilang_exam_prep_schema.sql): diger dillerin ana sinavlari
    goethe = "goethe"
    testdaf = "testdaf"
    dele = "dele"
    siele = "siele"
    delf = "delf"
    tcf = "tcf"
    cils = "cils"
    celi = "celi"
    caple = "caple"
    celpe_bras = "celpe_bras"
    torfl = "torfl"
    arabic_prof = "arabic_prof"
    jlpt = "jlpt"
    topik = "topik"
    hsk = "hsk"
    nt2 = "nt2"


class ExamSessionMode(str, Enum):
    practice = "practice"
    timed_mock = "timed_mock"


class ExamTypeInfo(BaseModel):
    exam_type: ExamType
    question_count: int
    available: bool  # question_count > 0 (soru bankası henüz boşsa istemci "Yakında" gösterir)


class ExamSessionCreate(BaseModel):
    exam_type: ExamType
    session_mode: ExamSessionMode = ExamSessionMode.practice
    total_questions: int | None = Field(default=None, ge=1, le=50)  # sadece practice modunda kullanılır


class ExamSessionResponse(BaseModel):
    id: str
    exam_type: str
    session_mode: str
    total_questions: int
    time_limit_seconds: int | None = None
    score: int
    xp_earned: int
    started_at: datetime
    ended_at: datetime | None = None
    # 24 Eylul 2026 -- seviye tespit sinavi devam (resume) destegi.
    # remaining_seconds: sureli oturumda kalan sure (istemci geri sayimi
    # bununla baslatmali; eski istemciler time_limit_seconds kullanmaya
    # devam eder, bu da sadece sayacin fazla gosterilmesi demek).
    # resumed: True ise bu yeni degil, yarim kalan oturumun kendisidir.
    remaining_seconds: int | None = None
    resumed: bool = False
    answered_count: int = 0


class ExamQuestionOption(BaseModel):
    id: str
    text: str


class NextQuestionResponse(BaseModel):
    finished: bool = False
    question_id: str | None = None
    question_text: str | None = None
    options: list[ExamQuestionOption] | None = None
    question_index: int | None = None  # 1-tabanlı, kaçıncı soru
    total_questions: int | None = None


class ExamAttemptCreate(BaseModel):
    question_id: str
    selected_option: str
    time_taken_ms: int | None = None


class ExamRelatedWord(BaseModel):
    word: str
    meaning: str
    example: str | None = None


class RelatedGrammarTopic(BaseModel):
    """exam_questions.topic_tag, grammar_topics.slug ile eşleştiğinde
    (ve o konu status='published' ise) döner — bkz. 027_grammar_reference.sql
    yorumu. Eşleşme yoksa (henüz gramer rehberinde karşılığı olmayan bir
    kelime/konu etiketiyse) related_grammar_topic alanı null kalır."""

    slug: str
    title_tr: str
    category_name_tr: str


class ExamAttemptResponse(BaseModel):
    id: str
    is_correct: bool
    correct_option: str
    explanation: str
    related_words: list[ExamRelatedWord] | None = None
    xp_awarded: int
    session_score: int
    leveled_up: bool
    new_level: int | None = None
    # Madde #3a/#3b: yanlış cevapta ilgili gramer konusuna yönlendirme +
    # aynı konudan ekstra pratik önerisi için gereken bilgi.
    topic_tag: str | None = None
    related_grammar_topic: RelatedGrammarTopic | None = None


class ExamFinishResponse(BaseModel):
    id: str
    exam_type: str
    session_mode: str
    score: int
    total_questions: int
    xp_earned: int
    started_at: datetime
    ended_at: datetime
    mock_bonus_xp: int = 0
    # 18 Eylul 2026 -- seviye tespit sinavi (exam_type='placement') bittiginde
    # hesaplanan CEFR seviyesi (bkz. exams.py::_compute_placement_level).
    # Diger sinav turlerinde None kalir.
    placement_level: str | None = None


class PlacementStatusResponse(BaseModel):
    # 18 Eylul 2026 -- kullanicinin aktif learning_lang'i icin seviye tespit
    # sinavi durumu (bkz. exams.py::get_placement_status). Uygulama girisinde
    # (mobil/web) "needs_placement=True" ise kullanici sinava yonlendirilir.
    learning_lang: str
    needs_placement: bool
    current_level: str | None = None
    completed_at: datetime | None = None
    # 24 Eylul 2026 -- devam ettirilebilir yarim bir placement oturumu var mi
    # (istemci "Kaldigin yerden devam et" metni gosterebilir).
    has_resumable_session: bool = False
    # 24 Eylul 2026 -- Adaptif Ogrenme Motoru Madde 3: periyodik yeniden
    # seviye tespiti onerisi (ZORUNLU DEGIL, needs_placement'in aksine).
    needs_recheck: bool = False
    # 3 Aralik 2026 -- seviye tespiti artik atlanabilir (3 gun sure).
    # can_skip: istemci 'Simdilik atla' secenegini gostersin mi.
    # skipped/grace_days_left: atlamis ve sure icinde (A1 kabul, sinava kalan gun).
    can_skip: bool = False
    skipped: bool = False
    grace_days_left: int | None = None


class AddWordFromQuestionResponse(BaseModel):
    added_count: int
    already_had_count: int


# ── Sınav Hazırlık İstatistik & İçerik Motoru — Faz 2: soru havuzu
#    büyütme (kullanıcı katkısı + moderasyon kuyruğu) ──────────────────


class ExamQuestionSuggestionCreate(BaseModel):
    """Kullanıcının kendi önerdiği soru — onay bekleyen (pending) kayıt
    olarak exam_questions'a düşer, admin onaylayana kadar next-question
    havuzunda görünmez."""

    exam_type: ExamType
    question_text: str = Field(min_length=10, max_length=2000)
    options: list[ExamQuestionOption] = Field(min_length=2, max_length=6)
    correct_option: str
    explanation: str | None = Field(default=None, max_length=2000)
    topic_tag: str | None = Field(default=None, max_length=100)


class ExamQuestionSuggestionResponse(BaseModel):
    id: str
    status: str
    xp_awarded: int = 0


class PendingExamQuestion(BaseModel):
    """Admin moderasyon kuyruğunda listelenen soru — kaynağı user veya ai,
    durumu pending olan tüm exam_questions kayıtları."""

    id: str
    exam_type: str
    learning_lang: str
    question_text: str
    options: list[ExamQuestionOption]
    correct_option: str
    explanation: str | None = None
    topic_tag: str | None = None
    source_type: str
    submitted_by: str | None = None
    submitted_by_email: str | None = None
    ai_verdict: str | None = None
    ai_verdict_note: str | None = None
    created_at: datetime


class ExamQuestionModerationResponse(BaseModel):
    id: str
    status: str



# ── "Hata bildirimi" butonu — kullanıcı soruyu hatalı bulduğunu bildirir,
# admin inceleyip düzeltir ve exam_questions satırını YERİNDE güncelleyerek
# (aynı id, status=approved kalır) yeniden yayınlar. 16 Ekim 2026 — kullanıcı
# talebi: "biz çözüldü diyoruz ama başka biri sorun devam ediyor diyor...
# Hata bildirimi butonu işini de yap... bildirim yapılan soruları inceleyip
# doğru halini yeniden yayınla." social.py::report_user (reports tablosu,
# 018_reports.sql) ile aynı reporter/reason/details/status deseni, ama
# hedef bir kullanıcı değil bir exam_questions satırı (question_reports
# tablosu, bkz. supabase/migrations/089_question_reports.sql).


class QuestionReportReason(str, Enum):
    wrong_answer = "wrong_answer"
    typo_unclear = "typo_unclear"
    other = "other"


class QuestionReportCreate(BaseModel):
    reason: QuestionReportReason
    details: str | None = Field(default=None, max_length=1000)


class QuestionReportCreateResponse(BaseModel):
    id: str
    status: str


class QuestionReportItem(BaseModel):
    """Admin inceleme kuyruğunda listelenen bildirim — bildirilen sorunun
    GÜNCEL (canlı) içeriğiyle birlikte döner, admin burada düzenler."""

    id: str
    question_id: str
    reason: str
    details: str | None = None
    status: str
    admin_note: str | None = None
    reporter_email: str | None = None
    created_at: datetime
    # Aynı soruya birden fazla bekleyen bildirim gelmiş olabilir — "bir
    # kullanıcı çözüldü dedi, başka biri hâlâ sorun var dedi" senaryosu
    # tam olarak bu; admin'in bunu görmesi önemli.
    report_count: int = 1
    exam_type: str
    question_text: str
    options: list[ExamQuestionOption]
    correct_option: str
    explanation: str | None = None
    topic_tag: str | None = None


class QuestionReportResolveRequest(BaseModel):
    action: str  # "fix" | "reject"
    admin_note: str | None = Field(default=None, max_length=1000)
    question_text: str | None = Field(default=None, max_length=2000)
    options: list[ExamQuestionOption] | None = Field(default=None, min_length=2, max_length=6)
    correct_option: str | None = None
    explanation: str | None = Field(default=None, max_length=2000)
    topic_tag: str | None = Field(default=None, max_length=100)


class QuestionReportResolveResponse(BaseModel):
    id: str
    status: str


# ── İstatistik & İçerik Motoru Faz 2b: AI ile soru üretimi (admin) ─────


class AIQuestionGenerateRequest(BaseModel):
    """Admin panelinden tetiklenir — belirtilen sınav türü için AI'a soru
    ürettirir. Üretilen sorular status='pending' olarak kaydedilir, kullanıcı
    havuzuna girmeden önce admin GET/POST /admin/questions/... ile onaylar."""

    exam_type: ExamType
    count: int = Field(default=5, ge=1, le=20)
    topic_tag: str | None = Field(default=None, max_length=100)


class AIQuestionGenerateResult(BaseModel):
    requested: int
    created: int
    question_ids: list[str]


# ── İstatistik & İçerik Motoru #3: cevap sonrası kişisel öneri ─────────
# (a) yanlış cevapta ilgili Gramer Rehberi konusuna yönlendirme
# (b) aynı konudan ekstra pratik soru önerisi
# (c) haftalık/günlük zayıf konu özeti


class GrammarHintItem(BaseModel):
    """24 Kasım 2026, Behçet'in kullanıcı isteği ("soru pratiği yaparken,
    hangi tense kullanılmış, cümle grammer yapısı ne olmalı, boşluğa
    gelecek cevap türü ne olmalı, neden o tür seçilmeli -- bunları
    antrenman sorularında görmeliyim"). Soruyu cevaplamadan ÖNCE, soru
    kartının üstünde gösterilir -- doğru şıkkı DOĞRUDAN söylemez, sadece
    hangi gramer yapısını/zamanı aradığını ve neden öğretir; explanation
    (reveal sonrası) ile KARIŞTIRILMAMALI."""

    tense_tr: str  # hangi zaman/kip kullanılmış, kısa (ör. "Present Perfect Continuous")
    structure_tr: str  # cümlenin/kalıbın gramer yapısı, kısa (ör. "özne + has/have been + V-ing")
    blank_type_tr: str  # boşluğa gelecek kelime/yapı türü (ör. "zarf (adverb)")
    reasoning_tr: str  # bu türün neden aranması gerektiği, 1 kısa cümle


class ExamPracticeQuestionItem(BaseModel):
    id: str
    exam_type: str
    question_text: str
    options: list[ExamQuestionOption]
    correct_option: str
    explanation: str
    # 24 Eylul 2026 -- hafta sonu quizinde (study_program.py) sorular farkli
    # konulardan gelir; istemci cevabi bu etiketle loglar.
    topic_tag: str | None = None
    # 24 Kasım 2026 -- bkz. GrammarHintItem docstring'i. Eski sorularda
    # (backfill tamamlanana kadar) None olabilir, istemci o durumda kutuyu
    # hiç göstermez.
    grammar_hint: GrammarHintItem | None = None


class TopicTranslationQuestionItem(BaseModel):
    """"Konu Bazli Ceviri Pratigi" (23 Ekim 2026, Behcet'in kullanici
    istegi, bkz. supabase/migrations/092_topic_translation_practice.sql)
    -- ExamPracticeQuestionsResult.translation_questions'in her ogesi.
    prompt_sentence/correct_sentence, saklanan native_sentence/
    target_sentence'dan question_type'a gore SUNUCUDA hesaplanir
    (istemci yone gore dallanmaz, games.py::grammar_sentence modundaki
    AYNI hesaplama -- bkz. NextWordResponse). Bu alan adlari games.py
    tarafindaki agent ile paylasilan sozlesme -- DEGISTIRILMEMELI."""

    id: str
    model_number: int
    level: str
    question_type: str  # "tr_en" | "en_tr"
    grammar_note: str | None
    prompt_sentence: str
    correct_sentence: str
    acceptable_answers: list[str]
    word_hints: list[dict]
    topic_tag: str


class TopicTranslationAttemptCreate(BaseModel):
    """POST /exams/topics/{topic_tag}/translation-attempt govdesi (23 Ekim
    2026) -- log_topic_practice_attempt (bkz. yukarisi, TopicPracticeAttemptCreate)
    ile AYNI hafif desen: XP verilmez, exam_sessions/exam_attempts'e
    DOKUNULMAZ, sadece topic_translation_attempts'e bir satir yazilir."""

    question_id: str
    submitted_text: str | None = None
    is_correct: bool


class ExamTacticItem(BaseModel):
    """"Sınav Taktikleri" (23 Kasım 2026, Behçet'in kullanıcı isteği --
    "YDS ve YÖKDİL'de sorular ... sınav taktikleri ile çözülebiliyor,
    bu taktikleri çalıştığımız konuların bölümlerine eklememiz lazım").
    exam_tactics tablosundan gelir (bkz. 097_exam_tactics.sql). topic_tag
    DOLU ise bir GERÇEK gramer konusuna (grammar_topics.slug) bağlıdır ve
    o konunun pratik ekranında (ExamPracticeQuestionsResult.tactic) banner
    olarak gösterilir; topic_tag BOŞ ise bir SORU TİPİNE (çeviri, cümle
    tamamlama, paragraf tamamlama...) ait genel bir stratejidir, "Sınav
    Taktikleri" listesinde ayrı bir grupta salt okunur gösterilir."""

    id: str
    topic_tag: str | None
    title_tr: str
    tactic_tr: str
    # 23 Kasim 2026 kullanici isteği ("ornekler cok olmali"): tek bir
    # worked_example_tr yerine BIRDEN FAZLA ornek (bkz. migration 099) --
    # her biri ayni "tirnak icinde cumle + aciklama" formatinda.
    examples_tr: list[str] = []
    related_grammar_topic: RelatedGrammarTopic | None = None
    # 24 Kasim 2026 (4. tur) -- Behcet'in paylastigi tam HTML mockup'ina
    # birebir uyan yapilandirilmis icerik (genel kural + numarali madde
    # kartlari + anlam-cifti karsilastirmalari + uyari banner'i + cevap
    # kelimesi vurgulu ornekler). Bkz. migration 106_exam_tactics_breakdown.sql
    # ve frontend MarkupText/TacticItemCard/markup etiket sozlugu. Null ise
    # istemci eski tactic_tr/examples_tr duz-metin gorunumune duser.
    breakdown: dict | None = None


class ExamPracticeQuestionsResult(BaseModel):
    """GET /exams/topics/{topic_tag}/practice-questions cevabı — madde #3b.
    Bağımsız, oturumsuz mini pratik seti: XP verilmez, exam_sessions/
    exam_attempts'e YAZILMAZ, sadece aynı konuyu tekrar pekiştirmek
    içindir (bu tasarım DEĞİŞMEDİ). 10 Eylül 2026 (Görev Haritası v2)
    itibariyle istemci her cevaptan sonra AYRI, hafif bir uca
    (POST /exams/topics/{topic_tag}/practice-attempt, bkz.
    TopicPracticeAttemptCreate) log atar — bu SADECE Görev Haritası'nın
    'grammar_topic' düğümlerini ölçebilmesi için, XP/session akışına
    hiçbir etkisi yok.

    23 Ekim 2026 (Behçet'in kullanıcı isteği) -- translation_questions:
    aynı topic_tag için topic_translation_questions'tan gelen TR<->EN
    çeviri soruları (bkz. TopicTranslationQuestionItem). AYRI bir uca
    (POST /exams/topics/{topic_tag}/translation-attempt, bkz.
    TopicTranslationAttemptCreate) loglanır -- questions/practice-attempt
    akışına DOKUNMAZ, aynı _exam_area_enabled kapısını paylaşır (ikinci
    bir kapı eklenmedi)."""

    topic_tag: str
    related_grammar_topic: RelatedGrammarTopic | None = None
    questions: list[ExamPracticeQuestionItem]
    translation_questions: list[TopicTranslationQuestionItem] = []
    # 23 Kasım 2026 -- bu topic_tag icin exam_tactics'te bir satir varsa
    # (bkz. ExamTacticItem), pratik ekraninda soru havuzunun USTUNDE
    # taktik banner'i olarak gosterilir.
    tactic: ExamTacticItem | None = None
    # 24 Kasim 2026 -- Behcet'in kullanici istegi ("bu testlerdeki sorular
    # sinav taktik bolumu icin hazirlanan sorulardan olussun, ayni zamanda
    # bu taktige de calisayim"): weekly-quiz / weekly-bulk-practice /
    # monthly-tactic-exam gibi BIRDEN FAZLA konuyu karistiran setlerde tek
    # bir `tactic` alani yetersiz kaliyordu (bkz. eski not: "bu uc tek bir
    # topic_tag'e baglanamadigi icin tactic alani DONDURULMEZ"). Artik bu
    # setler, sorularin kapsadigi HER konunun taktigini (varsa) burada
    # LISTE olarak dondurur; istemci bunlari soru havuzunun ustunde
    # daraltilmis kartlar halinde gosterir.
    tactics: list[ExamTacticItem] = []


class TopicPracticeAttemptCreate(BaseModel):
    """POST /exams/topics/{topic_tag}/practice-attempt gövdesi (10 Eylül
    2026 -- Görev Haritası v2, bkz. ExamPracticeQuestionsResult docstring'i
    ve supabase/migrations/060_topic_practice_attempts.sql)."""

    question_id: str | None = None
    is_correct: bool


class WeakTopicItem(BaseModel):
    topic_tag: str
    total_count: int
    wrong_count: int
    accuracy_ratio: float
    related_grammar_topic: RelatedGrammarTopic | None = None


class WeakTopicsResult(BaseModel):
    """GET /exams/stats/weak-topics cevabı — madde #3c. Sadece en az bir
    yanlışın olduğu konular döner (wrong_count > 0), en çok yanlışa göre
    sıralı."""

    period_days: int
    items: list[WeakTopicItem]


# ================================================================
# Şık (seçenek) hata deseni — 18 Eylül 2026 (İstatistik & Analitik
# Kataloğu §7, Faz 1). NOT: soru bazında sistem geneli şık dağılımı
# (option_counts) admin tarafında zaten `exam_question_stats` view'ı +
# GET /admin/content-accuracy/questions ile mevcuttu — burada sadece
# kullanıcıya özel "hangi yanlışı tekrarlıyor" görünümü ekleniyor.
# ================================================================


class MyMistakePatternItem(BaseModel):
    question_id: str
    question_text: str
    topic_tag: str | None = None
    wrong_count: int
    total_attempts: int
    most_picked_wrong_option_id: str | None = None
    most_picked_wrong_option_text: str | None = None
    repeated_same_mistake: bool  # her yanlış denemede hep aynı şık mı işaretlendi


class MyMistakePatternsResult(BaseModel):
    """GET /exams/stats/my-mistake-patterns cevabı — kullanıcının en az bir
    kez yanlış yaptığı sorularda hangi çeldiriciye yöneldiğini gösterir."""

    items: list[MyMistakePatternItem]
