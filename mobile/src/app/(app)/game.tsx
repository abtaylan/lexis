import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import { Volume2, CheckSquare, Puzzle, Type, Timer, Shuffle, AlignLeft, PencilLine, Scale, Link2, Gamepad2, Grid3x3, AudioLines, Music2, CircleDot, Fish } from 'lucide-react-native';
import { useScreenBack } from '@/lib/navBack';
import Svg, { Rect } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useQueryClient } from '@tanstack/react-query';
import { useLocale, upperT } from '@/i18n';
import { HARF_STRINGS } from '@/i18n/harfStrings';
import { fishStrings } from '@/i18n/fishingStrings';
import { MODE_SECTION_TITLE } from '@/i18n/gameSections';
import { EXAM_POOL_STR, EXAM_UNSUPPORTED_MODES } from '@/i18n/examPoolStrings';
import { examDisplayName } from '@/constants/examLabels';
import { getFillBlankStrings } from '@/i18n/fillBlankStrings';
import { useAuth } from '@/store/auth';
import { gamesApi } from '@/api/games';
import type { Direction, GameFinishResult, GameMode, LingoGuessResult, NextWordResult, PoolSource } from '@/api/types';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { AdBanner } from '@/components/ads/AdBanner';
import { RewardedAdButton } from '@/components/ads/RewardedAdButton';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { onRoundCompleted } from '@/lib/adsManager';
import { ARABIC_KEYBOARD_ROWS, getKeyboardRowsForLanguage, isLetterGuessSupported } from '@/constants/keyboards';
import { bluffT } from '@/i18n/bluffStrings';
import { VenetianMask } from 'lucide-react-native';
import { matchT } from '@/i18n/matchStrings';
import { useIsKidMode } from '@/store/kidMode';
import { arenaT } from '@/i18n/arenaStrings';
import { babelT } from '@/i18n/babelStrings';
import { phoneT } from '@/i18n/phoneStrings';
import { goldT } from '@/i18n/goldStrings';
import { teamliveT } from '@/i18n/teamliveStrings';
import { lavaT } from '@/i18n/lavaStrings';
import { escapeT } from '@/i18n/escapeStrings';
import { Languages, Swords } from 'lucide-react-native';

type Stage = 'mode' | 'direction' | 'fillvariant' | 'setup' | 'loading' | 'playing' | 'error' | 'done';

// KULLANICI GERİ BİLDİRİMİ (7 Eylül 2026 — eşin ekran görüntüsü): "burada
// arapça harfler olması gerekiyor klavye seçeneği eksik" — kelime tahmin
// (wordle) modundaki ekran-üstü klavye öğrenilen dil ne olursa olsun sabit
// Latin QWERTY gösteriyordu; Arapça öğrenirken bu klavyeyle Arapça harf
// tahmin etmek mümkün değildi. Öğrenilen dil Arapça ise bu satırlar
// kullanılır (bkz. aşağıdaki keyboardRows). Klavye satırları ve dil->alfabe
// eşlemesi artık `@/constants/keyboards`'ta TEK bir yerden tanımlanıyor
// (26 Eylül 2026 — Rusça/Kiril desteği ve "Günlük Kelime Avı" ekranıyla
// paylaşım için, bkz. o dosyadaki kök neden notu).

// ── Eşleştirme (matching) — web'deki app/(app)/game/page.tsx'teki aynı mantık
// mobile'a taşındı: tek seferde MATCHING_BATCH_SIZE kadar kelime çekilip iki
// sütun halinde gösterilir, kelime + anlam çifti tıklanarak eşleştirilir. ──
const MATCHING_BATCH_SIZE = 4;

type MatchingItem = {
  uid: string;
  word: string;
  meaning: string;
  word_id?: string;
  general_word_id?: string;
};

// KULLANICI GERİ BİLDİRİMİ (7 Eylül 2026 — Arapça öğrenen kullanıcıdan):
// "buradaki kelimeleri hareketsiz yazdığında kabul etmiyor ama kabul etmesi
// lazım ya da üstte harekelerle yazın demesi lazım" — Arapça klavyelerde
// harekeler (tashkeel/i'rab) çoğunlukla hiç yazılmaz, ama doğru cevaplar DB'de
// harekeli tutuluyor. Karşılaştırma öncesi SADECE Arapça harekeler siliniyor
// (diğer dillerdeki aksan farkları — örn. Fransızca "café" vs "cafe" — hâlâ
// yanlış sayılmaya devam ediyor, kapsam bilerek dar tutuldu).
const ARABIC_DIACRITICS_RE = /[\u064B-\u065F\u0670\u06D6-\u06ED\u08D4-\u08E1\u08E3-\u08FF]/g;
// KULLANICI GERİ BİLDİRİMİ (3 Ekim 2026 — eşin ekran görüntüsü, "devlet"
// kelimesi): "arapça klavyede yuvarlak t (ة, taa marbuta) yok, onu
// kullanamadığım için normal t (ت) yazdım ama doğru kabul etmedi" — bazı
// mobil Arapça klavye düzenlerinde ة tuşu gizli/erişimi zor olduğundan (uzun
// basma gerektirebiliyor) veya kullanıcı alışkanlıkla ت yazdığından, DB'deki
// doğru cevap ة ile bitiyorsa kullanıcının ت ile yazdığı doğru cevap yanlış
// sayılıyordu. Bu çok yaygın bir klavye/yazım karışıklığı olduğundan
// karşılaştırma öncesi ikisi TEK bir harfe indirgeniyor (sadece
// typed/correct karşılaştırmasında — DB'deki/ekrandaki asıl yazım
// değişmiyor, kullanıcı hâlâ doğru haliyle ة görür).
const ARABIC_TEH_VARIANTS_RE = /[ةت]/g;
function normalizeTypedAnswer(s: string): string {
  return s
    .trim()
    .toLocaleLowerCase()
    .replace(ARABIC_DIACRITICS_RE, '')
    .replace(ARABIC_TEH_VARIANTS_RE, 'ت');
}

// ── Gramer Pratiği (grammar_sentence) cevap kontrolü — serbest metin
// girişi olduğu için typing modundaki tek-kelime normalizasyonundan farklı:
// büyük/küçük harf, noktalama ve fazladan boşluk farkları tolere edilir
// (bkz. web/game/page.tsx'teki aynı isimli fonksiyon). ──
function normalizeSentenceAnswer(s: string): string {
  return s
    .trim()
    .toLocaleLowerCase()
    .replace(/[-–—]/g, ' ')
    // 23 Kasım 2026 -- Behçet'in isteği: sadece nokta/virgül değil, tırnak,
    // parantez, köşeli/süslü parantez, üç nokta ve eğik çizgi gibi diğer
    // noktalama farkları da doğru cevabı yanlış saymasın.
    .replace(/[.,!?;:"'’‘“”()[\]{}…/\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// 23 Kasım 2026 -- word_hints içinde kopya/tekrar ifadeleri filtreler
// (bkz. exam-topic-practice.tsx'teki aynı isimli yardımcı).
function dedupeWordHints<T extends { phrase: string }>(hints: T[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const hint of hints) {
    const key = hint.phrase.trim().toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(hint);
  }
  return result;
}

// Boşluk Doldurma (28 Eylül 2026) -- örnek cümledeki hedef kelimeyi boşluğa
// çevirir (büyük/küçük harf duyarsız, tam kelime sınırıyla). Eşleşme
// bulunamazsa (ör. çekimli/farklı biçim) cümle olduğu gibi döner.
function buildClozeText(example: string, word: string): string {
  if (!example || !word) return example;
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`\\b${escaped}\\b`, 'i');
  if (re.test(example)) return example.replace(re, '_____');
  // \b sadece ASCII "kelime" karakterleriyle çalışır; Arapça/Japonca/Kiril
  // gibi yazılarda düz (büyük/küçük harf duyarsız) alt dize aranır.
  const plain = new RegExp(escaped, 'i');
  return plain.test(example) ? example.replace(plain, '_____') : example;
}

// KULLANICI GERİ BİLDİRİMİ (7 Eylül 2026): "kelimeyi okumuyor ki bu" —
// Speech.speak() dil parametresi hiç verilmiyordu, cihazın varsayılan
// (genelde Türkçe/İngilizce) sesi kullanılıyordu; bu ses motoru Arapça metni
// çoğu cihazda ya hiç okumuyor ya da sessizce hata veriyordu (bkz. aşağıdaki
// speakWord — artık öğrenilen dile göre BCP-47 kodu geçiliyor). Desteklenen
// öğrenme dilleri (supabase/seeds/001_languages.sql) ile birebir.
// "Müzikle Öğren" (Lexis Clip, Aralık 2026) kart etiketi -- web/src/app/(app)/game/page.tsx'teki CLIP_LABEL ile AYNI.
const CLIP_LABEL: Record<string, string> = {
  tr: 'Müzikle Öğren', en: 'Learn with Music', es: 'Aprende con música', fr: 'Apprendre en musique', de: 'Mit Musik lernen', it: 'Impara con la musica', pt: 'Aprenda com música', nl: 'Leer met muziek', ru: 'Учись с музыкой', ja: '音楽で学ぶ', ko: '음악으로 배우기', zh: '用音乐学习', ar: 'تعلّم بالموسيقى',
};
// Telaffuz kartı etiketi (Aralık 2026) -- 13 dillik gameStrings'e dokunmadan tek yerde tutulur.
const TELAFFUZ_LABEL: Record<string, string> = {
  tr: "Haydi Konuşalım", en: "Let's Talk", es: "Hablemos", fr: "Parlons !", de: "Lass uns sprechen", it: "Parliamo!", pt: "Vamos falar", nl: "Laten we praten", ru: "Давай поговорим", ja: "話してみよう", ko: "같이 말해요", zh: "开口说", ar: "هيا نتحدث",
};

const SPEECH_LANG_MAP: Record<string, string> = {
  en: 'en-US',
  tr: 'tr-TR',
  de: 'de-DE',
  fr: 'fr-FR',
  es: 'es-ES',
  it: 'it-IT',
  ja: 'ja-JP',
  ar: 'ar-SA',
  ru: 'ru-RU',
  pt: 'pt-PT',
  nl: 'nl-NL',
  ko: 'ko-KR',
  zh: 'zh-CN',
};


function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function GameScreen() {
  const isKid = useIsKidMode();
  const { gt, locale } = useLocale();
  const fb = getFillBlankStrings(locale);
  const c = useThemeColors();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  // Görev Haritası v2 (10 Eylül 2026) — quests.tsx'ten
  // { pathname: '/(app)/game', params: { mode } } ile derin bağlantı; web'deki
  // game/page.tsx'in ?mode= parametresinin mobil karşılığı (challengeId YOK —
  // görev haritasından değil, sadece mod seçimini atlamak için kullanılıyor).
  const { mode: modeParam } = useLocalSearchParams<{ mode?: string }>();

  const [stage, setStage] = useState<Stage>('mode');
  useEffect(() => {
    if (stage === 'done') onRoundCompleted(!!user?.is_premium);
  }, [stage]); // eslint-disable-line react-hooks/exhaustive-deps
  const [gameMode, setGameMode] = useState<GameMode>('multiple_choice');
  const [direction, setDirection] = useState<Direction>('word_to_meaning');
  const [poolSource, setPoolSource] = useState<PoolSource>('general');
  const [examCounts, setExamCounts] = useState<Record<string, number> | null>(null);
  useEffect(() => { gamesApi.examPool().then((r) => setExamCounts(r.counts)).catch(() => setExamCounts({})); }, []);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [current, setCurrent] = useState<NextWordResult | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<boolean | null>(null);

  const [revealed, setRevealed] = useState('');
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [maxWrongGuesses, setMaxWrongGuesses] = useState(6);
  const [roundResult, setRoundResult] = useState<'won' | 'lost' | null>(null);
  const [revealedWord, setRevealedWord] = useState<string | null>(null);
  const [letterBusy, setLetterBusy] = useState(false);

  // ── Lingo state (26 Kasım 2026, Behçet'in kullanıcı isteği) -- TRT1
  // "Lingo Türkiye" uyarlaması, web/game/page.tsx'teki AYNI state deseni. ──
  const [lingoWordLength, setLingoWordLength] = useState(5);
  const [lingoLocked, setLingoLocked] = useState<(string | null)[]>([]);
  const [lingoGuesses, setLingoGuesses] = useState<{ word: string; feedback: string[] }[]>([]);
  const [lingoPot, setLingoPot] = useState(10);
  const [lingoMaxGuesses, setLingoMaxGuesses] = useState(5);
  const [lingoInput, setLingoInput] = useState('');
  const [lingoBusy, setLingoBusy] = useState(false);
  const [lingoInputError, setLingoInputError] = useState('');
  const [lingoIsBonus, setLingoIsBonus] = useState(false);
  // 27 Kasım 2026 -- süre/final sistemi (TRT1 "Lingo Türkiye" formatı,
  // web/game/page.tsx'teki AYNI state deseni -- bkz. o dosyadaki uzun
  // açıklama yorumu). lingoSecondsLeft mutlak ISO zaman damgasından her
  // saniye YENİDEN hesaplanır (sprintSecondsLeft gibi kendi başına azalan
  // bir sayaç değil) ki uygulama arka plana alınıp geri gelindiğinde bile
  // doğru kalsın.
  const [lingoAttemptEndsAt, setLingoAttemptEndsAt] = useState<string | null>(null);
  const [lingoIsFinal, setLingoIsFinal] = useState(false);
  const [lingoFinalPot, setLingoFinalPot] = useState<number | null>(null);
  const [lingoFinalClockEndsAt, setLingoFinalClockEndsAt] = useState<string | null>(null);
  const [lingoAwaitingFinalChoice, setLingoAwaitingFinalChoice] = useState(false);
  const [lingoFinalChoiceBusy, setLingoFinalChoiceBusy] = useState(false);
  const [lingoFinalResult, setLingoFinalResult] = useState<string | null>(null);
  const [lingoSecondsLeft, setLingoSecondsLeft] = useState<number | null>(null);
  const lingoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lingoTimeoutFiredRef = useRef(false);

  // ── yazma (typing) state — web'deki gibi dinleme/sprint modları da bunu
  // paylaşacak (bkz. handleTypingSubmit): doğruluk kontrolü current.word ile
  // karşılaştırma. ──
  const [typedAnswer, setTypedAnswer] = useState('');
  const [typingResult, setTypingResult] = useState<'correct' | 'wrong' | null>(null);

  // KULLANICI GERİ BİLDİRİMİ (7 Eylül 2026 — eşin WhatsApp mesajı): "burada
  // arapça harfler olması gerekiyor klavye seçeneği eksik" — cihazda Arapça
  // sistem klavyesi kurulu olmayabiliyor. Öğrenilen dil Arapça ise yazma/
  // dinleme modlarında TextInput'un altında uygulama-içi bir Arapça klavye
  // gösteriliyor (bkz. aşağıdaki render); bu iki fonksiyon o klavyenin
  // tuşlarına bağlanıyor. Sistem klavyesi devre dışı BIRAKILMIYOR — cihazında
  // zaten Arapça klavyesi olan kullanıcı onu da kullanmaya devam edebilir.
  const insertArabicChar = (ch: string) => setTypedAnswer((prev) => prev + ch);
  const backspaceArabic = () => setTypedAnswer((prev) => prev.slice(0, -1));
  const insertArabicCharLingo = (ch: string) => setLingoInput((prev) => prev + ch);
  const backspaceArabicLingo = () => setLingoInput((prev) => prev.slice(0, -1));

  // ── sprint state — tüm oturum için tek bir geri sayım (bkz. web/game/page.tsx
  // içindeki aynı isimli useEffect) ──
  const [sprintSecondsLeft, setSprintSecondsLeft] = useState(60);
  const sprintTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const SPRINT_DURATION_SECS = 60;

  const [matchingItems, setMatchingItems] = useState<MatchingItem[]>([]);
  const [matchingWordSlots, setMatchingWordSlots] = useState<string[]>([]);
  const [matchingMeaningSlots, setMatchingMeaningSlots] = useState<string[]>([]);
  const [matchedUids, setMatchedUids] = useState<string[]>([]);
  const [selectedWordUid, setSelectedWordUid] = useState<string | null>(null);
  const [selectedMeaningUid, setSelectedMeaningUid] = useState<string | null>(null);
  const [wrongPairFlash, setWrongPairFlash] = useState<{ w: string; m: string } | null>(null);

  // ── cümle kurma (sentence_building) state — bkz. web/game/page.tsx'teki
  // aynı isimli state: backend'in verdiği sentence_tokens karıştırılıp
  // fişlere dönüştürülüyor, kullanıcı sırayla tıklayarak cümleyi yeniden
  // kuruyor, doğruluk istemci tarafında belirleniyor. ──
  const [sentenceTiles, setSentenceTiles] = useState<{ uid: string; text: string; originalIndex: number }[]>([]);
  const [sentencePicked, setSentencePicked] = useState<string[]>([]);
  const [sentenceResult, setSentenceResult] = useState<'correct' | 'wrong' | null>(null);

  // ── Gramer Pratiği (grammar_sentence) state — 23 Ekim 2026, Behçet'in
  // kullanıcı isteği: "Cümleleri kurarken kelimeleri ben yazayım. kutu
  // içinden kelimeleri tıklayarak olmasın." Serbest metin girişi, backend
  // current.correct_sentence/acceptable_answers ile istemci tarafında
  // karşılaştırılır (typing moduyla aynı güven modeli). ──
  const [grammarSentenceInput, setGrammarSentenceInput] = useState('');
  const [grammarSentenceResult, setGrammarSentenceResult] = useState<'correct' | 'wrong' | null>(null);

  // ── Boşluk Doldurma varyantları (12 Ekim 2026, kullanıcı isteği —
  // Duolingo tarzı): 'choice' = seçeneklerden kelime seç, 'letters' = karışık
  // harflere sırayla dokunarak kelimeyi kur, 'typing' = klavyeyle yaz (eski
  // davranış). Backend'de mod hepsi için aynı: 'fill_blank'. ──
  const [fillVariant, setFillVariant] = useState<'choice' | 'letters' | 'typing'>('choice');
  const [fillTiles, setFillTiles] = useState<{ uid: string; text: string }[]>([]);
  const [fillPicked, setFillPicked] = useState<string[]>([]);
  const [fillResult, setFillResult] = useState<'correct' | 'wrong' | null>(null);

  // ── Doğru mu Yanlış mı (true_false) state -- loadNext her yeni kelimede
  // current.options'tan rastgele BİR seçeneği "iddia" olarak seçer (bazen
  // doğru anlamı, bazen bir uzaklaştırıcıyı); kullanıcı Doğru/Yanlış der. ──
  const [tfClaimText, setTfClaimText] = useState('');
  const [tfClaimIsTrue, setTfClaimIsTrue] = useState(true);

  // ── Kelime Zinciri (word_chain) state -- bir önceki turda gösterilen
  // kelimeyi SADECE görsel bağlam için ("önceki kelime: ...") hatırlar;
  // zincir kısıtının kendisi backend'de (game_sessions.state.required_letter)
  // uygulanıyor, bkz. games.py next_word. ──
  const [chainPrevWord, setChainPrevWord] = useState<string | null>(null);

  const [score, setScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [questionNum, setQuestionNum] = useState(0);
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [finishResult, setFinishResult] = useState<GameFinishResult | null>(null);

  // Görev Haritası v2 (10 Eylül 2026) — ?mode= ile gelince mod seçim ekranı
  // atlanır. Her mod için tam olarak OptionButton onPress'lerindeki (aşağıda,
  // 'mode' aşamasının render'ında) aynı state geçişleri uygulanır — sprint
  // için sprintSecondsLeft sıfırlama dahil.
  useEffect(() => {
    const mode = modeParam as GameMode | undefined;
    if (!mode) return;
    if (mode === 'multiple_choice') {
      setGameMode('multiple_choice');
      setStage('direction');
    } else if (mode === 'sprint') {
      setGameMode('sprint');
      setDirection('meaning_to_word');
      setSprintSecondsLeft(SPRINT_DURATION_SECS);
      setStage('setup');
    } else if (mode === 'true_false') {
      // Doğru mu Yanlış mı -- multiple_choice'la AYNI options/distractor
      // mantığını paylaştığı için (bkz. backend games.py), direction her
      // zaman 'word_to_meaning' olmalı (kelime gösterilir, iddia edilen
      // anlam doğru/yanlış olarak sorulur).
      setGameMode('true_false');
      setDirection('word_to_meaning');
      setStage('setup');
    } else if (['wordle', 'typing', 'listening', 'matching', 'sentence_building', 'fill_blank', 'word_chain', 'lingo'].includes(mode)) {
      setGameMode(mode);
      setDirection('meaning_to_word');
      setStage('setup');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadNext = async (sid: string, hadAnswered: boolean, pool: PoolSource) => {
    try {
      // Kelime Zinciri -- bir SONRAKİ kelime çekilmeden ÖNCE, ekranda o ana
      // kadar gösterilmiş olan kelimeyi "önceki kelime" bağlamı için sakla
      // (zincir kısıtının kendisi backend'de uygulanıyor, bu sadece görsel).
      if (gameMode === 'word_chain') {
        setChainPrevWord(current?.word ?? null);
      }
      const nw = await gamesApi.nextWord(sid);
      if (nw.finished) {
        if (!hadAnswered) {
          setErrorMsg(pool === 'own' ? gt.ownEmptyError : gt.generalEmptyError);
          setStage('error');
          return;
        }
        try {
          const res = await gamesApi.finishSession(sid);
          setFinishResult(res);
        } catch {
          /* sessiz */
        }
        setStage('done');
        return;
      }
      setCurrent(nw);
      setSelectedId(null);
      setFeedback(null);
      // Doğru mu Yanlış mı -- her yeni kelimede %50 ihtimalle GERÇEK anlam,
      // %50 ihtimalle bir uzaklaştırıcı "iddia" olarak gösterilir (options
      // boşsa ya da uzaklaştırıcı yoksa her zaman gerçek anlam gösterilir).
      if (gameMode === 'true_false') {
        const correctMeaning = nw.meaning ?? '';
        const distractors = (nw.options || []).map((o) => o.text).filter((t) => t !== correctMeaning);
        const showTrue = distractors.length === 0 || Math.random() < 0.5;
        setTfClaimIsTrue(showTrue);
        setTfClaimText(showTrue ? correctMeaning : distractors[Math.floor(Math.random() * distractors.length)]);
      }
      setRevealed(nw.revealed ?? '');
      setGuessedLetters([]);
      setWrongGuesses(0);
      setMaxWrongGuesses(nw.max_wrong_guesses ?? 6);
      setRoundResult(null);
      setRevealedWord(null);
      setLingoWordLength(nw.lingo_word_length ?? 5);
      setLingoLocked(nw.lingo_locked ?? []);
      setLingoGuesses([]);
      setLingoPot(nw.lingo_pot ?? 10);
      setLingoMaxGuesses(nw.lingo_max_guesses ?? 5);
      setLingoIsBonus(!!nw.lingo_is_bonus);
      setLingoInput('');
      setLingoInputError('');
      setLingoAttemptEndsAt(nw.lingo_attempt_ends_at ?? null);
      setLingoIsFinal(!!nw.lingo_is_final);
      setLingoFinalPot(nw.lingo_final_pot ?? null);
      setLingoFinalClockEndsAt(nw.lingo_final_clock_ends_at ?? null);
      setLingoAwaitingFinalChoice(false);
      setLingoFinalResult(null);
      lingoTimeoutFiredRef.current = false;
      setTypedAnswer('');
      setTypingResult(null);
      setSentenceTiles(
        nw.sentence_tokens
          ? shuffleArray(
              nw.sentence_tokens.map((w, i) => ({
                uid: `${i}-${Math.random().toString(36).slice(2)}`,
                text: w,
                originalIndex: i,
              }))
            )
          : []
      );
      setSentencePicked([]);
      setSentenceResult(null);
      // Gramer Pratiği (grammar_sentence) — her yeni cümlede serbest metin
      // girişi ve sonucu sıfırlanır.
      setGrammarSentenceInput('');
      setGrammarSentenceResult(null);
      const fillChars =
        gameMode === 'fill_blank' && fillVariant === 'letters' && nw.word
          ? Array.from(nw.word.replace(/\s+/g, ''))
          : [];
      setFillTiles(
        shuffleArray(
          fillChars.map((ch, i) => ({ uid: `${i}-${Math.random().toString(36).slice(2)}`, text: ch }))
        )
      );
      setFillPicked([]);
      setFillResult(null);
      setQuestionNum((n) => n + 1);
      setStage('playing');
    } catch {
      setErrorMsg(gt.genericError);
      setStage('error');
    }
  };

  // ── eşleştirme (matching) — tek next-word yerine MATCHING_BATCH_SIZE kadar
  // kelimeyi arka arkaya çekip bir "tur" oluşturur (bkz. web/game/page.tsx'teki
  // aynı isimli fonksiyon — backend tarafında ek bir değişiklik gerekmiyor). ──
  const loadMatchingBatch = async (sid: string, hadAnswered: boolean, pool: PoolSource) => {
    setStage('loading');
    try {
      const items: MatchingItem[] = [];
      const seenKeys = new Set<string>();
      const maxTries = MATCHING_BATCH_SIZE * 6;
      let tries = 0;
      while (items.length < MATCHING_BATCH_SIZE && tries < maxTries) {
        tries++;
        const nw = await gamesApi.nextWord(sid);
        if (nw.finished) break;
        const key = nw.word_id ?? nw.general_word_id ?? null;
        if (key && seenKeys.has(key)) continue;
        if (key) seenKeys.add(key);
        items.push({
          uid: `${items.length}-${key ?? 'x'}-${Math.random().toString(36).slice(2)}`,
          word: nw.word ?? '',
          meaning: nw.meaning ?? '',
          word_id: nw.word_id ?? undefined,
          general_word_id: nw.general_word_id ?? undefined,
        });
      }
      if (items.length === 0) {
        if (!hadAnswered) {
          setErrorMsg(pool === 'own' ? gt.ownEmptyError : gt.generalEmptyError);
          setStage('error');
          return;
        }
        try {
          const res = await gamesApi.finishSession(sid);
          setFinishResult(res);
        } catch {
          /* sessiz */
        }
        setStage('done');
        return;
      }
      setMatchingItems(items);
      setMatchedUids([]);
      setSelectedWordUid(null);
      setSelectedMeaningUid(null);
      setWrongPairFlash(null);
      setMatchingWordSlots(shuffleArray(items.map((it) => it.uid)));
      setMatchingMeaningSlots(shuffleArray(items.map((it) => it.uid)));
      setQuestionNum((n) => n + items.length);
      setStage('playing');
    } catch {
      setErrorMsg(gt.genericError);
      setStage('error');
    }
  };

  // ── eşleştirme (matching) — kelime/anlam çifti tıklanınca kontrol ──
  // XP KURALI (4 Eylül 2026 — "İlk Doğru Deneme"): önceden yanlış eşleştirme
  // sunucuya HİÇ bildirilmiyordu, bu da sınırsız/bedelsiz deneme-yanılmayla
  // XP kasılmasına yol açıyordu (bkz. LEXIS_XP_YENI_KURALLAR.md). Artık her
  // yanlış eşleştirmede İKİ tarafın (kelime tarafı + anlam tarafı) da
  // is_correct:false ile /attempt'e bildirilmesi gerekiyor — böylece bu iki
  // kelimeden biri sonradan doğru eşleştirilse bile sunucu bunun "ilk deneme"
  // olmadığını bilip XP vermez. Skor (tur ilerlemesi) etkilenmez, sadece XP.
  const attemptMatch = async (wordUid: string, meaningUid: string, sid: string, pool: PoolSource) => {
    if (wordUid === meaningUid) {
      const newMatched = [...matchedUids, wordUid];
      setMatchedUids(newMatched);
      setSelectedWordUid(null);
      setSelectedMeaningUid(null);
      setScore((s) => s + 1);
      const item = matchingItems.find((it) => it.uid === wordUid);
      if (item) {
        try {
          const res = await gamesApi.submitAttempt(sid, {
            word_id: item.word_id,
            general_word_id: item.general_word_id,
            is_correct: true,
          });
          setXpEarned((x) => x + res.xp_awarded);
      // KULLANICI GERİ BİLDİRİMİ (7 Eylül 2026): "Uygulama içindeyken
      // değişimi görmem lazım" — DashboardHeader'ın kendi ['xp']/
      // ['stats-summary'] sorgularını burada aktif olarak invalidate
      // ediyoruz. Tab navigator ekranları unmount etmediği için (yalnızca
      // odağı değiştiriyor), Dashboard sekmesi arkada halâ "mounted"
      // durumdaysa bu invalidate onu ANINDA, sekme değiştirmeden tazeler;
      // değilse zaten DashboardHeader'daki useFocusEffect devreye girer.
      queryClient.invalidateQueries({ queryKey: ['xp'] });
      queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
          if (res.leveled_up) setLevelUp(res.new_level);
        } catch {
          /* sessiz */
        }
      }
      if (newMatched.length === matchingItems.length) {
        setTimeout(() => loadMatchingBatch(sid, true, pool), 600);
      }
    } else {
      setWrongPairFlash({ w: wordUid, m: meaningUid });
      const wordItem = matchingItems.find((it) => it.uid === wordUid);
      const meaningItem = matchingItems.find((it) => it.uid === meaningUid);
      for (const item of [wordItem, meaningItem]) {
        if (!item) continue;
        try {
          await gamesApi.submitAttempt(sid, {
            word_id: item.word_id,
            general_word_id: item.general_word_id,
            is_correct: false,
          });
        } catch {
          /* sessiz — bu bildirim başarısız olsa bile oyun akışını bozmasın */
        }
      }
      setTimeout(() => {
        setWrongPairFlash(null);
        setSelectedWordUid(null);
        setSelectedMeaningUid(null);
      }, 600);
    }
  };

  const handleMatchWordClick = (uid: string) => {
    if (matchedUids.includes(uid) || wrongPairFlash || !sessionId) return;
    setSelectedWordUid(uid);
    if (selectedMeaningUid) {
      attemptMatch(uid, selectedMeaningUid, sessionId, poolSource);
    }
  };

  const handleMatchMeaningClick = (uid: string) => {
    if (matchedUids.includes(uid) || wrongPairFlash || !sessionId) return;
    setSelectedMeaningUid(uid);
    if (selectedWordUid) {
      attemptMatch(selectedWordUid, uid, sessionId, poolSource);
    }
  };

  const start = async (mode: GameMode, pool: PoolSource, dir: Direction, exam: string | null = null) => {
    setGameMode(mode);
    setPoolSource(pool);
    setStage('loading');
    setErrorMsg('');
    setScore(0);
    setXpEarned(0);
    setQuestionNum(0);
    setLevelUp(null);
    setFinishResult(null);
    if (mode === 'sprint') setSprintSecondsLeft(SPRINT_DURATION_SECS);
    if (mode === 'word_chain') setChainPrevWord(null);
    if (mode === 'matching') {
      setMatchingItems([]);
      setMatchedUids([]);
      setSelectedWordUid(null);
      setSelectedMeaningUid(null);
      setWrongPairFlash(null);
      setMatchingWordSlots([]);
      setMatchingMeaningSlots([]);
    }
    try {
      const session = await gamesApi.createSession(mode, pool, dir, exam);
      setSessionId(session.id);
      if (mode === 'matching') {
        await loadMatchingBatch(session.id, false, pool);
      } else {
        await loadNext(session.id, false, pool);
      }
    } catch {
      setErrorMsg(gt.genericError);
      setStage('error');
    }
  };

  const handleAnswer = async (optionId: string, optionText: string) => {
    if (selectedId || !current || !sessionId) return;
    setSelectedId(optionId);
    const currentDirection = current.direction ?? direction;
    const correctText =
      gameMode === 'fill_blank' ||
      currentDirection === 'meaning_to_word' ||
      currentDirection === 'definition_to_word'
        ? current.word
        : current.meaning;
    const isCorrect = optionText === correctText;
    setFeedback(isCorrect);
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        word_id: current.word_id ?? undefined,
        general_word_id: current.general_word_id ?? undefined,
        is_correct: isCorrect,
      });
      setScore(res.session_score);
      setXpEarned((x) => x + res.xp_awarded);
      // KULLANICI GERİ BİLDİRİMİ (7 Eylül 2026): "Uygulama içindeyken
      // değişimi görmem lazım" — DashboardHeader'ın kendi ['xp']/
      // ['stats-summary'] sorgularını burada aktif olarak invalidate
      // ediyoruz. Tab navigator ekranları unmount etmediği için (yalnızca
      // odağı değiştiriyor), Dashboard sekmesi arkada halâ "mounted"
      // durumdaysa bu invalidate onu ANINDA, sekme değiştirmeden tazeler;
      // değilse zaten DashboardHeader'daki useFocusEffect devreye girer.
      queryClient.invalidateQueries({ queryKey: ['xp'] });
      queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
      if (res.leveled_up) setLevelUp(res.new_level);
    } catch {
      /* sessiz */
    }
    setTimeout(() => loadNext(sessionId, true, poolSource), 900);
  };

  // ── Doğru mu Yanlış mı (true_false) cevap gönderimi -- ground truth
  // tfClaimIsTrue'da: kullanıcının seçimi bununla eşleşiyorsa doğru. ──
  const handleTrueFalseAnswer = async (userSaysTrue: boolean) => {
    if (selectedId || !current || !sessionId) return;
    setSelectedId(userSaysTrue ? 'true' : 'false');
    const isCorrect = userSaysTrue === tfClaimIsTrue;
    setFeedback(isCorrect);
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        word_id: current.word_id ?? undefined,
        general_word_id: current.general_word_id ?? undefined,
        is_correct: isCorrect,
      });
      setScore(res.session_score);
      setXpEarned((x) => x + res.xp_awarded);
      queryClient.invalidateQueries({ queryKey: ['xp'] });
      queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
      if (res.leveled_up) setLevelUp(res.new_level);
    } catch {
      /* sessiz */
    }
    setTimeout(() => loadNext(sessionId, true, poolSource), 900);
  };

  // ── yazma (typing) cevap gönderimi — current.word ile büyük/küçük harf ve
  // baş/son boşluk yok sayılarak karşılaştırılır (bkz. web/game/page.tsx). ──
  const handleTypingSubmit = async () => {
    if (typingResult || !current || !sessionId || !typedAnswer.trim()) return;
    const correctWord = normalizeTypedAnswer(current.word ?? '');
    const isCorrect = normalizeTypedAnswer(typedAnswer) === correctWord;
    setTypingResult(isCorrect ? 'correct' : 'wrong');
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        word_id: current.word_id ?? undefined,
        general_word_id: current.general_word_id ?? undefined,
        is_correct: isCorrect,
      });
      setScore(res.session_score);
      setXpEarned((x) => x + res.xp_awarded);
      // KULLANICI GERİ BİLDİRİMİ (7 Eylül 2026): "Uygulama içindeyken
      // değişimi görmem lazım" — DashboardHeader'ın kendi ['xp']/
      // ['stats-summary'] sorgularını burada aktif olarak invalidate
      // ediyoruz. Tab navigator ekranları unmount etmediği için (yalnızca
      // odağı değiştiriyor), Dashboard sekmesi arkada halâ "mounted"
      // durumdaysa bu invalidate onu ANINDA, sekme değiştirmeden tazeler;
      // değilse zaten DashboardHeader'daki useFocusEffect devreye girer.
      queryClient.invalidateQueries({ queryKey: ['xp'] });
      queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
      if (res.leveled_up) setLevelUp(res.new_level);
    } catch {
      /* sessiz */
    }
    setTimeout(() => loadNext(sessionId, true, poolSource), isCorrect ? 900 : 1600);
  };

  // KULLANICI GERİ BİLDİRİMİ (7 Eylül 2026): "bilmiyorsan direkt bitir demeye
  // hakkın var pas geçme gibi bir şey olması lazım" — "Kontrol Et" butonu
  // boş cevapla devre dışı kaldığı için, kelimeyi bilmeyen kullanıcının tek
  // seçeneği tüm oturumu bitirmekti (aşağıdaki handleFinish). Artık "Pas Geç"
  // ile bu soru yanlış sayılıp (istatistik/spaced-repetition'a öyle işleniyor,
  // bkz. submit_attempt) oturum bitmeden bir sonraki kelimeye geçilebiliyor.
  const handleSkip = async () => {
    if (typingResult || !current || !sessionId) return;
    setTypingResult('wrong');
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        word_id: current.word_id ?? undefined,
        general_word_id: current.general_word_id ?? undefined,
        is_correct: false,
      });
      setScore(res.session_score);
    } catch {
      /* sessiz */
    }
    setTimeout(() => loadNext(sessionId, true, poolSource), 1600);
  };

  // ── cümle kurma (sentence_building) — kullanıcı karışık fişlere sırayla
  // tıklıyor; tüm fişler seçilince istemci tarafında sıra kontrolü yapılıp
  // sonuç otomatik gönderiliyor (bkz. web/game/page.tsx'teki aynı isimli
  // fonksiyon). ──
  const handleSentenceTileClick = (uid: string) => {
    if (sentenceResult || sentencePicked.includes(uid) || !sessionId || !current) return;
    const nextPicked = [...sentencePicked, uid];
    setSentencePicked(nextPicked);
    if (nextPicked.length === sentenceTiles.length) {
      const isCorrect = nextPicked.every(
        (u, i) => sentenceTiles.find((tl) => tl.uid === u)?.originalIndex === i
      );
      setSentenceResult(isCorrect ? 'correct' : 'wrong');
      gamesApi
        .submitAttempt(sessionId, {
          word_id: current.word_id ?? undefined,
          general_word_id: current.general_word_id ?? undefined,
          is_correct: isCorrect,
        })
        .then((res) => {
          setScore(res.session_score);
          setXpEarned((x) => x + res.xp_awarded);
          queryClient.invalidateQueries({ queryKey: ['xp'] });
          queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
          if (res.leveled_up) setLevelUp(res.new_level);
        })
        .catch(() => {
          /* sessiz */
        });
      setTimeout(() => loadNext(sessionId, true, poolSource), isCorrect ? 900 : 1600);
    }
  };

  // ── Boşluk Doldurma / harf dizme — fişlere sırayla dokunulur, hepsi seçilince
  // istemci tarafında kontrol edilip sonuç gönderilir (cümle kurmayla aynı
  // güven modeli). Boşluklar kelimeden çıkarılır (tek fiş = tek harf). ──
  const submitFillResult = (isCorrect: boolean) => {
    if (!sessionId || !current) return;
    gamesApi
      .submitAttempt(sessionId, {
        word_id: current.word_id ?? undefined,
        general_word_id: current.general_word_id ?? undefined,
        is_correct: isCorrect,
      })
      .then((res) => {
        setScore(res.session_score);
        setXpEarned((x) => x + res.xp_awarded);
        queryClient.invalidateQueries({ queryKey: ['xp'] });
        queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
        if (res.leveled_up) setLevelUp(res.new_level);
      })
      .catch(() => {
        /* sessiz */
      });
    setTimeout(() => loadNext(sessionId, true, poolSource), isCorrect ? 900 : 1600);
  };

  const handleFillTileClick = (uid: string) => {
    if (fillResult || fillPicked.includes(uid) || !sessionId || !current) return;
    const nextPicked = [...fillPicked, uid];
    setFillPicked(nextPicked);
    if (nextPicked.length === fillTiles.length) {
      const built = nextPicked.map((u) => fillTiles.find((tl) => tl.uid === u)?.text ?? '').join('');
      const target = (current.word ?? '').replace(/\s+/g, '');
      const isCorrect = normalizeTypedAnswer(built) === normalizeTypedAnswer(target);
      setFillResult(isCorrect ? 'correct' : 'wrong');
      submitFillResult(isCorrect);
    }
  };

  const handleFillSkip = () => {
    if (fillResult || !current || !sessionId) return;
    setFillResult('wrong');
    submitFillResult(false);
  };

  const handleSentenceSkip = async () => {
    if (sentenceResult || !current || !sessionId) return;
    setSentenceResult('wrong');
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        word_id: current.word_id ?? undefined,
        general_word_id: current.general_word_id ?? undefined,
        is_correct: false,
      });
      setScore(res.session_score);
    } catch {
      /* sessiz */
    }
    setTimeout(() => loadNext(sessionId, true, poolSource), 1600);
  };

  // ── Gramer Pratiği (grammar_sentence) cevap gönderimi — kullanıcının
  // yazdığı cümle current.correct_sentence/acceptable_answers'tan biriyle
  // (normalize edilerek) eşleşiyor mu diye bakılır. ──
  const handleGrammarSentenceSubmit = async () => {
    if (grammarSentenceResult || !current || !sessionId || !grammarSentenceInput.trim()) return;
    const candidates = [current.correct_sentence ?? '', ...(current.acceptable_answers ?? [])];
    const normalizedInput = normalizeSentenceAnswer(grammarSentenceInput);
    const isCorrect = candidates.some((cand) => normalizeSentenceAnswer(cand) === normalizedInput);
    setGrammarSentenceResult(isCorrect ? 'correct' : 'wrong');
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        grammar_sentence_id: current.grammar_sentence_id ?? undefined,
        is_correct: isCorrect,
      });
      setScore(res.session_score);
      setXpEarned((x) => x + res.xp_awarded);
      queryClient.invalidateQueries({ queryKey: ['xp'] });
      queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
      if (res.leveled_up) setLevelUp(res.new_level);
    } catch {
      /* sessiz */
    }
    setTimeout(() => loadNext(sessionId, true, poolSource), isCorrect ? 900 : 1600);
  };

  const handleGrammarSentenceSkip = async () => {
    if (grammarSentenceResult || !current || !sessionId) return;
    setGrammarSentenceResult('wrong');
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        grammar_sentence_id: current.grammar_sentence_id ?? undefined,
        is_correct: false,
      });
      setScore(res.session_score);
    } catch {
      /* sessiz */
    }
    setTimeout(() => loadNext(sessionId, true, poolSource), 1600);
  };

  // ── dinleme (listening) — kelimeyi expo-speech ile sesli okur. KULLANICI
  // GERİ BİLDİRİMİ (7 Eylül 2026): "kelimeyi okumuyor ki bu" — dil kodu hiç
  // verilmiyordu, cihazın varsayılan (genelde TR/EN) TTS sesi Arapça metni
  // okuyamayıp sessizce hata veriyordu. Artık öğrenilen dile göre BCP-47 kodu
  // geçiliyor (bkz. SPEECH_LANG_MAP); o dil için cihazda ses yoksa (onError)
  // dil belirtmeden bir kez daha deneniyor — hiç ses çıkmamasındansa
  // cihazın varsayılan sesiyle okunması tercih ediliyor. ──
  const speakWord = (text: string) => {
    if (!text) return;
    const langCode = SPEECH_LANG_MAP[user?.learning_lang ?? ''];
    try {
      Speech.stop();
      Speech.speak(text, {
        language: langCode,
        onError: () => {
          if (langCode) {
            try {
              Speech.speak(text);
            } catch {
              /* sessiz */
            }
          }
        },
      });
    } catch {
      /* sessiz — cihaz TTS desteklemiyor olabilir */
    }
  };

  const handleGuessLetter = async (letter: string) => {
    if (letterBusy || roundResult || !sessionId || guessedLetters.includes(letter)) return;
    setLetterBusy(true);
    try {
      const res = await gamesApi.guessLetter(sessionId, letter);
      setRevealed(res.revealed);
      setGuessedLetters(res.guessed_letters);
      setWrongGuesses(res.wrong_guesses);
      setMaxWrongGuesses(res.max_wrong_guesses);
      setXpEarned((x) => x + res.xp_awarded);
      // KULLANICI GERİ BİLDİRİMİ (7 Eylül 2026): "Uygulama içindeyken
      // değişimi görmem lazım" — DashboardHeader'ın kendi ['xp']/
      // ['stats-summary'] sorgularını burada aktif olarak invalidate
      // ediyoruz. Tab navigator ekranları unmount etmediği için (yalnızca
      // odağı değiştiriyor), Dashboard sekmesi arkada halâ "mounted"
      // durumdaysa bu invalidate onu ANINDA, sekme değiştirmeden tazeler;
      // değilse zaten DashboardHeader'daki useFocusEffect devreye girer.
      queryClient.invalidateQueries({ queryKey: ['xp'] });
      queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
      if (res.leveled_up) setLevelUp(res.new_level);

      if (res.is_complete) {
        setScore((s) => s + 1);
        setRoundResult('won');
        setRevealedWord(res.word ?? null);
        setTimeout(() => sessionId && loadNext(sessionId, true, poolSource), 1400);
      } else if (res.is_game_over) {
        setRoundResult('lost');
        setRevealedWord(res.word ?? null);
        setTimeout(() => sessionId && loadNext(sessionId, true, poolSource), 1800);
      }
    } catch {
      /* sessiz */
    } finally {
      setLetterBusy(false);
    }
  };

  // KULLANICI GERİ BİLDİRİMİ (3 Ekim 2026): "adam asmaca oyununda pas hakkı
  // olsun, tüm diller için" — yazma (typing) modunda zaten bir "Pas Geç"
  // seçeneği vardı (bkz. handleSkip, 7 Eylül 2026 notu) ama harf tahmin
  // (adam asmaca/wordle) modunda YOKTU; bilmeyen kullanıcının tek seçeneği
  // can'ları tüketip kaybetmekti. Bunun için backend'de ayrı bir "pes et"
  // endpoint'i yok (wordle ilerlemesi guess-letter çağrılarıyla sunucuda
  // tutuluyor) — bu yüzden istemci tarafında doğrudan oturumu "kaybedildi"
  // olarak işaretleyip doğru kelimeyi gösteriyor ve bir sonraki kelimeye
  // geçiyoruz; handleGuessLetter'daki is_game_over dalıyla birebir aynı akış,
  // sadece sunucuya harf göndermeden. Dil fark etmeksizin (keyboardRows zaten
  // öğrenilen dile göre belirleniyor) her dilde çalışır.
  const handleWordleSkip = () => {
    if (letterBusy || roundResult || !sessionId) return;
    setRoundResult('lost');
    setRevealedWord(current?.word ?? null);
    setTimeout(() => sessionId && loadNext(sessionId, true, poolSource), 1800);
  };

  // ── Lingo tahmin gönderme (26 Kasım 2026) -- handleGuessLetter ile AYNI
  // XP-invalidate deseni, ama tek harf yerine TAM KELIME gönderiliyor. ──
  // 27 Kasım 2026 -- her yanıttan sonra yeni deneme/final sayaç alanlarını
  // da günceller (bkz. web/game/page.tsx::applyLingoTimerFields ile AYNI).
  const applyLingoTimerFields = (res: LingoGuessResult) => {
    setLingoAttemptEndsAt(res.lingo_attempt_ends_at ?? null);
    setLingoIsFinal(!!res.lingo_is_final);
    if (res.lingo_final_pot !== undefined && res.lingo_final_pot !== null) {
      setLingoFinalPot(res.lingo_final_pot);
    }
    setLingoFinalClockEndsAt(res.lingo_final_clock_ends_at ?? null);
    setLingoFinalResult(res.lingo_final_result ?? null);
  };

  const handleLingoGuess = async () => {
    if (lingoBusy || roundResult || !sessionId) return;
    const word = lingoInput.trim();
    if (word.length !== lingoWordLength) {
      setLingoInputError(gt.lingoInvalidLengthTpl.replace('{n}', String(lingoWordLength)));
      return;
    }
    setLingoInputError('');
    setLingoBusy(true);
    try {
      const res = await gamesApi.lingoGuess(sessionId, word);
      setLingoGuesses((prev) => [...prev, { word: res.guess, feedback: res.feedback }]);
      setLingoLocked(res.locked);
      setLingoPot(res.pot);
      setLingoMaxGuesses(res.max_guesses);
      setLingoInput('');
      setXpEarned((x) => x + res.xp_awarded);
      queryClient.invalidateQueries({ queryKey: ['xp'] });
      queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
      if (res.leveled_up) setLevelUp(res.new_level);
      applyLingoTimerFields(res);

      if (res.is_complete) {
        setScore((s) => s + 1);
        setRoundResult('won');
        setRevealedWord(res.word ?? null);
        if (res.lingo_awaiting_final_choice) {
          // 6 harfli final kelimesi bilindi -- 7 harfliye (büyük ödül)
          // geçmeden önce risk/bank seçimi gösterilecek, next-word'ü
          // kullanıcı seçim yapana kadar ÇAĞIRMIYORUZ (bkz. backend guard'ı).
          setLingoAwaitingFinalChoice(true);
        } else {
          setTimeout(() => sessionId && loadNext(sessionId, true, poolSource), 1600);
        }
      } else if (res.is_game_over) {
        setRoundResult('lost');
        setRevealedWord(res.word ?? null);
        setTimeout(() => sessionId && loadNext(sessionId, true, poolSource), 3500);
      } else {
        lingoTimeoutFiredRef.current = false;
      }
    } catch {
      /* sessiz */
    } finally {
      setLingoBusy(false);
    }
  };

  // 27 Kasım 2026 -- kullanıcı kendi süresi (final dışı 10 sn / final
  // ortak 120 sn) içinde bir tahmin göndermezse çağrılır (bkz. aşağıdaki
  // sayaç useEffect'i). handleLingoGuess ile AYNI yanıt şekli, farkı
  // sunucuya "word" göndermemesi.
  const handleLingoTimeout = useCallback(async () => {
    if (!sessionId || lingoBusy || roundResult || lingoTimeoutFiredRef.current) return;
    lingoTimeoutFiredRef.current = true;
    setLingoBusy(true);
    try {
      const res = await gamesApi.lingoTimeout(sessionId);
      if (!res.lingo_is_final) {
        setLingoGuesses((prev) => [...prev, { word: res.guess, feedback: res.feedback }]);
        setLingoLocked(res.locked);
        setLingoPot(res.pot);
      }
      setXpEarned((x) => x + res.xp_awarded);
      queryClient.invalidateQueries({ queryKey: ['xp'] });
      queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
      if (res.leveled_up) setLevelUp(res.new_level);
      applyLingoTimerFields(res);

      if (res.is_game_over) {
        setRoundResult('lost');
        setRevealedWord(res.word ?? null);
        setTimeout(() => sessionId && loadNext(sessionId, true, poolSource), 3500);
      } else {
        lingoTimeoutFiredRef.current = false;
      }
    } catch {
      /* sessiz */
    } finally {
      setLingoBusy(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, lingoBusy, roundResult, poolSource]);

  // 27 Kasım 2026 -- final'in 6 harflisinden sonraki risk/bank seçimi.
  const handleLingoFinalChoice = async (choice: 'risk' | 'bank') => {
    if (!sessionId || lingoFinalChoiceBusy) return;
    setLingoFinalChoiceBusy(true);
    try {
      const res = await gamesApi.lingoFinalChoice(sessionId, choice);
      setXpEarned((x) => x + res.xp_awarded);
      queryClient.invalidateQueries({ queryKey: ['xp'] });
      queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
      if (res.leveled_up) setLevelUp(res.new_level);
      setLingoFinalResult(res.lingo_final_result ?? null);
      setLingoAwaitingFinalChoice(false);
      if (choice === 'bank') {
        setLingoFinalPot(0);
        setTimeout(() => sessionId && loadNext(sessionId, true, poolSource), 1400);
      } else if (sessionId) {
        // Risk: kalan süreyle 7 harfli (büyük ödül) hemen çekilir.
        loadNext(sessionId, true, poolSource);
      }
    } catch {
      /* sessiz */
    } finally {
      setLingoFinalChoiceBusy(false);
    }
  };

  // Lingo'da kelime istemciye gönderilmediği için pas geçişte doğru kelimeyi
  // sunucudan alıyoruz (kullanıcı bilemediği kelimeyi öğrenebilsin).
  const handleLingoSkip = async () => {
    if (lingoBusy || roundResult || !sessionId) return;
    setLingoBusy(true);
    let word: string | null = current?.word ?? null;
    try {
      const res = await gamesApi.lingoSkip(sessionId);
      word = res.word ?? word;
    } catch {
      /* final bölümü vb. -- eski akışla devam */
    } finally {
      setLingoBusy(false);
    }
    setRoundResult('lost');
    setRevealedWord(word);
    setTimeout(() => sessionId && loadNext(sessionId, true, poolSource), 3500);
  };

  const handleFinish = async () => {
    if (!sessionId) return;
    if (sprintTimerRef.current) {
      clearInterval(sprintTimerRef.current);
      sprintTimerRef.current = null;
    }
    if (lingoTimerRef.current) {
      clearInterval(lingoTimerRef.current);
      lingoTimerRef.current = null;
    }
    setStage('loading');
    try {
      const res = await gamesApi.finishSession(sessionId);
      setFinishResult(res);
    } catch {
      /* sessiz */
    }
    setStage('done');
  };

  // ── sprint geri sayımı — 'playing' aşamasına girince başlar, süre 0'a
  // inince oturumu otomatik bitirir (bkz. web/game/page.tsx'teki aynı desen). ──
  useEffect(() => {
    if (gameMode !== 'sprint' || stage !== 'playing') return;
    if (sprintTimerRef.current) return;
    sprintTimerRef.current = setInterval(() => {
      setSprintSecondsLeft((s) => {
        if (s <= 1) {
          if (sprintTimerRef.current) {
            clearInterval(sprintTimerRef.current);
            sprintTimerRef.current = null;
          }
          handleFinish();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (sprintTimerRef.current) {
        clearInterval(sprintTimerRef.current);
        sprintTimerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameMode, stage]);

  // 27 Kasım 2026 -- Lingo süre sayacı (web/game/page.tsx'teki AYNI
  // desen): final DIŞI kelimede lingoAttemptEndsAt'i, final bölümünde
  // (lingoIsFinal) ortak lingoFinalClockEndsAt'i izler. NOT: erken-çıkış
  // dallarında senkron setState YOK (react-hooks/set-state-in-effect) --
  // render zaten rozeti SADECE "!roundResult" iken gösteriyor, bu yüzden
  // eski bir sayı burada kalsa bile hiç görünmüyor.
  useEffect(() => {
    if (
      gameMode !== 'lingo' ||
      stage !== 'playing' ||
      roundResult ||
      lingoAwaitingFinalChoice
    ) {
      if (lingoTimerRef.current) {
        clearInterval(lingoTimerRef.current);
        lingoTimerRef.current = null;
      }
      return;
    }
    const deadlineStr = lingoIsFinal ? lingoFinalClockEndsAt : lingoAttemptEndsAt;
    if (!deadlineStr) {
      return;
    }
    const deadline = new Date(deadlineStr).getTime();
    const tick = () => {
      const secs = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLingoSecondsLeft(secs);
      if (secs <= 0) {
        handleLingoTimeout();
      }
    };
    tick();
    lingoTimerRef.current = setInterval(tick, 1000);
    return () => {
      if (lingoTimerRef.current) {
        clearInterval(lingoTimerRef.current);
        lingoTimerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    gameMode,
    stage,
    roundResult,
    lingoAwaitingFinalChoice,
    lingoIsFinal,
    lingoFinalClockEndsAt,
    lingoAttemptEndsAt,
  ]);

  // ── dinleme (listening) — her yeni kelimede otomatik bir kez seslendir ──
  useEffect(() => {
    if (gameMode === 'listening' && stage === 'playing' && current?.word) {
      speakWord(current.word);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameMode, stage, current?.word]);

  // 28 Kasim 2026 -- bug fix: bu hook onceden asagida, kosullu return'lerden
  // SONRA cagriliyordu (Rules of Hooks ihlali -> "Rendered more hooks than
  // during the previous render" -- Adam Asmaca'ya girerken crash). Tum
  // hook'lar kosulsuz, erken return'lerden ONCE cagrilmali.
  const { width: windowWidth } = useWindowDimensions();

  // Geri kuralı (12 Aralık 2026): alttaki mavi Geri çubuğu bir ÜST aşamaya döner.
  // Oyun (mod listesi) → yön/havuz → oyun. Mod listesi sekme kökü: Geri çubuğu yok.
  useScreenBack({
    visible: stage !== 'mode',
    handler: () => {
      if (stage === 'mode') return false;
      if (stage === 'direction' || stage === 'fillvariant') { setStage('mode'); return true; }
      if (stage === 'setup') {
        setStage(gameMode === 'multiple_choice' ? 'direction' : gameMode === 'fill_blank' ? 'fillvariant' : 'mode');
        return true;
      }
      setStage('mode');
      return true;
    },
  });

  // Seçilen oyunun gerçek adı (Adam Asmaca, Çoktan Seçmeli…); önceden yön/havuz
  // ekranlarında her oyunda "Kelime Oyunu" yazıyordu.
  const modeTitleOf = (m: GameMode): string => {
    switch (m) {
      case 'wordle': return gt.modeWordleLabel;
      case 'multiple_choice': return gt.modeMultipleLabel;
      case 'typing': return gt.modeTypingLabel;
      case 'matching': return gt.modeMatchingLabel;
      case 'listening': return gt.modeListeningLabel;
      case 'sprint': return gt.modeSprintLabel;
      case 'sentence_building': return gt.modeSentenceLabel;
      case 'grammar_sentence': return gt.modeGrammarLabel;
      case 'fill_blank': return gt.modeFillBlankLabel;
      case 'true_false': return gt.modeTrueFalseLabel;
      case 'word_chain': return gt.modeChainLabel;
      case 'lingo': return gt.modeLingoLabel;
      default: return gt.pageTitle;
    }
  };

  // ── Mod seçimi ──
  if (stage === 'mode') {
    return (
      <ScreenContainer padded={false}>
        {/* 28 Eylül 2026 -- kullanıcı isteği ("bu sayfanın da tasarımını
            düzenle"): diğer sekme-kökü ekranlarla (Kelimeler/Sıralama/
            Çalışma Programı/Profil) AYNI hero deseni -- primary->accent
            gradyanlı, yarı saydam beyaz ikon rozetli üst panel + altında
            kart listesi (ModeCard, aşağıda tanımlı). Yön/havuz seçimi
            ekranlarındaki OptionButton bilinçli olarak DEĞİŞMEDİ. */}
        <LinearGradient colors={[c.primary, c.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={gmStyles.hero}>
          <View style={gmStyles.heroTop}>
            <View style={gmStyles.heroIconWrap}>
              <Gamepad2 color="#FFFFFF" size={20} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={gmStyles.heroTitle}>{gt.pageTitle}</Text>
              <Text style={gmStyles.heroSubtitle}>{gt.pageSubtitle}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={gmStyles.listWrap}>
          <Text style={[gmStyles.sectionLabel, { color: c.textMuted }]}>{gt.chooseModeTitle}</Text>

          {/* 28 Eylul 2026 -- kullanici istegi: mod sayisi 10'a cikinca tam-genislik
              satir listesi cok fazla kaydirma gerektiriyordu -- aciklama satirlari
              kaldirilip kare kutucuklara cevrildi, 2 sutun x 5 satir izgara. */}
          <View style={gmStyles.modeGrid}>
          <Text style={[gmStyles.sectionLabel, { color: c.textMuted, width: '100%', marginTop: spacing.sm }]}>{MODE_SECTION_TITLE.core[locale] ?? MODE_SECTION_TITLE.core.en}</Text>
          <ModeCard
            title={gt.modeMultipleLabel}
            icon={CheckSquare}
            bg={c.primarySoft}
            fg={c.primary}
            onPress={() => {
              setGameMode('multiple_choice');
              setStage('direction');
            }}
          />
          <ModeCard
            title={gt.modeTypingLabel}
            icon={Type}
            bg={c.successSoft}
            fg={c.success}
            onPress={() => {
              setGameMode('typing');
              setDirection('meaning_to_word');
              setStage('setup');
            }}
          />
          <ModeCard
            title={gt.modeListeningLabel}
            icon={Volume2}
            bg={c.warningSoft}
            fg={c.warning}
            onPress={() => {
              setGameMode('listening');
              setDirection('meaning_to_word');
              setStage('setup');
            }}
          />
          <ModeCard
            title={gt.modeMatchingLabel}
            icon={Shuffle}
            bg={c.primarySoft}
            fg={c.primary}
            onPress={() => {
              setGameMode('matching');
              setDirection('meaning_to_word');
              setStage('setup');
            }}
          />
          <Text style={[gmStyles.sectionLabel, { color: c.textMuted, width: '100%', marginTop: spacing.sm }]}>{MODE_SECTION_TITLE.puzzle[locale] ?? MODE_SECTION_TITLE.puzzle.en}</Text>
          <ModeCard
            title={gt.modeWordleLabel}
            icon={Puzzle}
            bg={c.accentSoft}
            fg={c.accent}
            onPress={() => {
              setGameMode('wordle');
              setDirection('meaning_to_word');
              setStage('setup');
            }}
          />
          <ModeCard
            title={gt.modeLingoLabel}
            icon={LingoTilesIcon}
            bg="#FDEAF0"
            fg="#9F1D53"
            onPress={() => {
              setGameMode('lingo');
              setDirection('meaning_to_word');
              setStage('setup');
            }}
          />
          <ModeCard
            title={gt.modeCrosswordLabel}
            icon={Grid3x3}
            bg={c.accentSoft}
            fg={c.accent}
            onPress={() => router.push('/(app)/crossword')}
          />
          <ModeCard
            title={HARF_STRINGS[locale]?.nav ?? HARF_STRINGS.en.nav}
            icon={CircleDot}
            bg={c.accentSoft}
            fg={c.accent}
            onPress={() => router.push('/(app)/harf' as never)}
          />
          <ModeCard
            title={gt.modeChainLabel}
            icon={Link2}
            bg={c.primarySoft}
            fg={c.primary}
            onPress={() => {
              setGameMode('word_chain');
              setDirection('word_to_meaning');
              setStage('setup');
            }}
          />
          <Text style={[gmStyles.sectionLabel, { color: c.textMuted, width: '100%', marginTop: spacing.sm }]}>{MODE_SECTION_TITLE.sentence[locale] ?? MODE_SECTION_TITLE.sentence.en}</Text>
          <ModeCard
            title={gt.modeSentenceLabel}
            icon={AlignLeft}
            bg={c.accentSoft}
            fg={c.accent}
            onPress={() => {
              setGameMode('sentence_building');
              setDirection('meaning_to_word');
              setStage('setup');
            }}
          />
          <ModeCard
            title={gt.modeFillBlankLabel}
            icon={PencilLine}
            bg={c.successSoft}
            fg={c.success}
            onPress={() => {
              setGameMode('fill_blank');
              setDirection('meaning_to_word');
              setStage('fillvariant');
            }}
          />
          <ModeCard
            title={gt.modeTrueFalseLabel}
            icon={Scale}
            bg={c.dangerSoft}
            fg={c.danger}
            onPress={() => {
              setGameMode('true_false');
              setDirection('word_to_meaning');
              setStage('setup');
            }}
          />
          <Text style={[gmStyles.sectionLabel, { color: c.textMuted, width: '100%', marginTop: spacing.sm }]}>{MODE_SECTION_TITLE.speed[locale] ?? MODE_SECTION_TITLE.speed.en}</Text>
          <ModeCard
            title={gt.modeSprintLabel}
            icon={Timer}
            bg={c.dangerSoft}
            fg={c.danger}
            onPress={() => {
              setGameMode('sprint');
              setDirection('meaning_to_word');
              setSprintSecondsLeft(SPRINT_DURATION_SECS);
              setStage('setup');
            }}
          />
          {/* "Olta Düellosu" (15 Aralık 2026) -- kendi ekranına (fishing.tsx) yönlendirir: yol haritası + sisteme/kişiye karşı balık tutma. */}
          <ModeCard
            title={fishStrings(locale).title}
            icon={Fish}
            bg="#E0F7FA"
            fg="#0E7490"
            onPress={() => router.push('/(app)/fishing' as never)}
          />
          <ModeCard title={matchT(locale).title} icon={Shuffle} bg={c.successSoft ?? c.primarySoft} fg={c.primary} onPress={() => router.push('/(app)/match' as never)} />
          {!isKid ? (
            <ModeCard title={arenaT(locale).title} icon={Swords} bg={c.dangerSoft} fg={c.danger} onPress={() => router.push('/(app)/arena' as never)} />
          ) : null}
          {!isKid ? (
            <ModeCard title={babelT(locale).title} icon={Languages} bg={c.primarySoft} fg={c.primary} onPress={() => router.push('/(app)/babel' as never)} />
          ) : null}
          {!isKid ? (
            <ModeCard title={teamliveT(locale).title} icon={Swords} bg={c.primarySoft} fg={c.primary} onPress={() => router.push('/(app)/team-live' as never)} />
          ) : null}
          {!isKid ? (
            <ModeCard title={lavaT(locale).title} icon={Swords} bg={c.primarySoft} fg={c.primary} onPress={() => router.push('/(app)/lava' as never)} />
          ) : null}
          {!isKid ? (
            <ModeCard title={escapeT(locale).title} icon={Swords} bg={c.primarySoft} fg={c.primary} onPress={() => router.push('/(app)/escape' as never)} />
          ) : null}
          {!isKid ? (
            <ModeCard title={goldT(locale).title} icon={Swords} bg={c.primarySoft} fg={c.primary} onPress={() => router.push('/(app)/gold' as never)} />
          ) : null}
          {!isKid ? (
            <ModeCard title={phoneT(locale).title} icon={Languages} bg={c.primarySoft} fg={c.primary} onPress={() => router.push('/(app)/phone' as never)} />
          ) : null}
          {/* "Kandır Beni" (B1) -- oyuncular serbest metin yazdığı için çocuk modunda gösterilmez. */}
          {!isKid ? (
            <ModeCard
              title={bluffT(locale).title}
              icon={VenetianMask}
              bg={c.primarySoft}
              fg={c.primary}
              onPress={() => router.push('/(app)/bluff' as never)}
            />
          ) : null}
          <Text style={[gmStyles.sectionLabel, { color: c.textMuted, width: '100%', marginTop: spacing.sm }]}>{MODE_SECTION_TITLE.audio[locale] ?? MODE_SECTION_TITLE.audio.en}</Text>
          <ModeCard
            title={TELAFFUZ_LABEL[locale] ?? TELAFFUZ_LABEL.en}
            icon={AudioLines}
            bg={c.primarySoft}
            fg={c.primary}
            onPress={() => router.push('/(app)/telaffuz')}
          />
          <ModeCard
            title={CLIP_LABEL[locale] ?? CLIP_LABEL.en}
            icon={Music2}
            bg={c.primarySoft}
            fg={c.primary}
            onPress={() => router.push('/(app)/clip' as never)}
          />
        
</View>
        </View>
      </ScreenContainer>
    );
  }

  // ── Yön seçimi ──
  if (stage === 'direction') {
    return (
      <CenterScreen>
        <Title c={c}>{gt.modeMultipleLabel}</Title>
        <Subtitle c={c}>{gt.chooseDirectionTitle}</Subtitle>
        <OptionButton title={gt.dirWordToMeaningLabel} desc={gt.dirWordToMeaningDesc} onPress={() => { setDirection('word_to_meaning'); setStage('setup'); }} />
        <OptionButton title={gt.dirMeaningToWordLabel} desc={gt.dirMeaningToWordDesc} onPress={() => { setDirection('meaning_to_word'); setStage('setup'); }} />
        <OptionButton title={gt.dirDefinitionToWordLabel} desc={gt.dirDefinitionToWordDesc} onPress={() => { setDirection('definition_to_word'); setStage('setup'); }} />
      </CenterScreen>
    );
  }

  // ── Boşluk Doldurma: oynanış tarzı seçimi ──
  if (stage === 'fillvariant') {
    return (
      <CenterScreen>
        <Title c={c}>{gt.modeFillBlankLabel}</Title>
        <Subtitle c={c}>{fb.variantTitle}</Subtitle>
        <OptionButton title={fb.choiceLabel} desc={fb.choiceDesc} onPress={() => { setFillVariant('choice'); setStage('setup'); }} />
        <OptionButton title={fb.lettersLabel} desc={fb.lettersDesc} onPress={() => { setFillVariant('letters'); setStage('setup'); }} />
        <OptionButton title={fb.typingLabel} desc={fb.typingDesc} onPress={() => { setFillVariant('typing'); setStage('setup'); }} />
      </CenterScreen>
    );
  }

  // ── Havuz seçimi / Yükleniyor ──
  if (stage === 'setup' || stage === 'loading') {
    return (
      <CenterScreen>
        <Title c={c}>{modeTitleOf(gameMode)}</Title>
        <Subtitle c={c}>{gt.choosePoolTitle}</Subtitle>
        {stage === 'loading' ? (
          <View style={{ paddingVertical: spacing.xl, alignItems: 'center' }}>
            <ActivityIndicator color={c.primary} />
            <Text style={{ color: c.textMuted, marginTop: spacing.sm }}>{gt.loadingLabel}</Text>
          </View>
        ) : (
          <>
            {gameMode !== 'word_chain' && (
              <OptionButton title={gt.poolGeneralLabel} desc={gt.poolGeneralDesc} onPress={() => start(gameMode, 'general', direction)} />
            )}
            {!EXAM_UNSUPPORTED_MODES.includes(gameMode) && examCounts !== null && (
              <View style={{ gap: spacing.xs }}>
                <OptionButton
                  title={`🎓 ${(EXAM_POOL_STR[locale] ?? EXAM_POOL_STR.en).label}`}
                  desc={Object.values(examCounts).some((n) => n >= 20) ? (EXAM_POOL_STR[locale] ?? EXAM_POOL_STR.en).desc : (EXAM_POOL_STR[locale] ?? EXAM_POOL_STR.en).soon}
                  onPress={() => {}}
                />
                {Object.keys(examCounts).filter((k) => (examCounts[k] ?? 0) >= 20).map((k) => (
                  <OptionButton key={k} title={examDisplayName(k)} desc={`${examCounts[k]} ${(EXAM_POOL_STR[locale] ?? EXAM_POOL_STR.en).words}`} onPress={() => start(gameMode, 'general', direction, k)} />
                ))}
              </View>
            )}
            {direction !== 'definition_to_word' && gameMode !== 'sentence_building' && (
              <OptionButton title={gt.poolOwnLabel} desc={gt.poolOwnDesc} onPress={() => start(gameMode, 'own', direction)} />
            )}
            {/* 23 Ekim 2026, Behçet'in kullanıcı isteği — Cümle Kurma'da Genel
                Havuz'a ek, tüm gramer konularını kapsayan serbest-metin
                seçeneği ("Tense" yerine genel bir isim: Gramer Pratiği).
                Ayrı bir GameMode olduğu için start() farklı mode ile çağrılır;
                pool parametresi backend'de bu mod için yok sayılır (bkz.
                games.py next_word branch). */}
            {gameMode === 'sentence_building' && (
              <OptionButton
                title={gt.modeGrammarLabel}
                desc={gt.modeGrammarDesc}
                onPress={() => start('grammar_sentence', 'general', direction)}
              />
            )}
          </>
        )}
      </CenterScreen>
    );
  }

  // ── Hata ──
  if (stage === 'error') {
    return (
      <CenterScreen>
        <Card style={{ backgroundColor: c.warningSoft, borderColor: c.warningSoft, marginBottom: spacing.lg }}>
          <Text style={{ color: c.warning, fontSize: 13, textAlign: 'center' }}>{errorMsg}</Text>
        </Card>
        <Button title={gt.playAgainBtn} onPress={() => setStage('mode')} />
      </CenterScreen>
    );
  }

  // ── Bitti ──
  if (stage === 'done') {
    const total = finishResult?.word_count ?? questionNum;
    const correct = finishResult?.correct_count ?? score;
    const xp = finishResult?.xp_earned ?? xpEarned;
    return (
      <CenterScreen>
        {/* Sonuç ekranı: başarıya göre Lexo sevinir ya da Lexa düşünür. */}
        <LexoLexaMascot who={total > 0 && correct / total >= 0.6 ? 'lexo' : 'lexa'} pose={total > 0 && correct / total >= 0.6 ? 'mutlu' : 'dusunuyor'} size={110} style={{ marginBottom: spacing.sm }} />
        <Title c={c}>{gt.doneTitle}</Title>
        <Subtitle c={c}>{gt.doneScoreTpl.replace('{correct}', String(correct)).replace('{total}', String(total))}</Subtitle>
        <Card style={{ backgroundColor: c.accentSoft, borderColor: c.accentSoft, alignItems: 'center', marginTop: spacing.md, marginBottom: spacing.lg }}>
          <Text style={{ color: c.accent, fontWeight: '700' }}>{gt.doneXpTpl.replace('{xp}', String(xp))}</Text>
        </Card>
        <RewardedAdButton />
        <View style={{ height: spacing.sm }} />
        {/* 2 Aralık 2026 kullanıcı düzeltmesi: "Panele Dön" ana panele (dashboard)
            değil, OYUN panelindeki mod seçimine dönmeli. "Tekrar Oyna" ise artık
            aynı mod/havuz/yönle yeniden başlatıyor (önceden o da mod seçimine
            gidiyordu, iki düğme aynı işi yapıyordu). */}
        <Button title={gt.playAgainBtn} onPress={() => start(gameMode, poolSource, direction)} />
        <View style={{ height: spacing.sm }} />
        <AdBanner style={{ marginTop: spacing.md }} />
      </CenterScreen>
    );
  }

  // ── Oynanış: eşleştirme (matching) — current tekil kelime state'ini
  // kullanmıyor (matchingItems kullanıyor), bu yüzden ayrı, erken bir return
  // olarak ele alınıyor (bkz. web/game/page.tsx'teki aynı desen). ──
  if (gameMode === 'matching') {
    if (matchingItems.length === 0) return null;
    return (
      <ScreenContainer>
        <ScreenNavBar />
        <View style={styles.playHeader}>
          <Text style={{ color: c.text, fontWeight: '600', fontSize: 13 }}>{gt.questionCounterTpl.replace('{n}', String(questionNum))}</Text>
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <Text style={{ color: c.success, fontSize: 12, fontWeight: '600' }}>{gt.scoreLabel}: {score}</Text>
            <Text style={{ color: c.accent, fontSize: 12, fontWeight: '600' }}>✨ {xpEarned} {gt.xpLabel}</Text>
          </View>
        </View>

        {levelUp !== null && (
          <Card style={{ backgroundColor: c.accentSoft, borderColor: c.accentSoft, marginBottom: spacing.md, alignItems: 'center' }}>
            <Text style={{ color: c.accent, fontWeight: '700' }}>{gt.levelUpTpl.replace('{n}', String(levelUp))}</Text>
          </Card>
        )}

        <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', textAlign: 'center', textTransform: upperT(), marginBottom: spacing.md }}>
          {gt.matchingPromptLabel}
        </Text>

        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <View style={{ flex: 1, gap: spacing.sm }}>
            {matchingWordSlots.map((uid) => {
              const item = matchingItems.find((it) => it.uid === uid);
              if (!item) return null;
              const isMatched = matchedUids.includes(uid);
              const isSelected = selectedWordUid === uid;
              const isWrong = wrongPairFlash?.w === uid;
              let borderColor = c.border;
              let bg = c.surface;
              let textColor = c.text;
              if (isMatched) { borderColor = c.success; bg = c.successSoft; textColor = c.success; }
              else if (isWrong) { borderColor = c.danger; bg = c.dangerSoft; textColor = c.danger; }
              else if (isSelected) { borderColor = c.primary; bg = c.primarySoft; textColor = c.primary; }
              return (
                <Pressable
                  key={uid}
                  disabled={isMatched}
                  onPress={() => handleMatchWordClick(uid)}
                  style={[styles.matchTile, { borderColor, backgroundColor: bg, opacity: isMatched ? 0.6 : 1 }]}
                >
                  <Text style={{ color: textColor, fontSize: 13, fontWeight: '600', textAlign: 'center' }}>{item.word}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={{ flex: 1, gap: spacing.sm }}>
            {matchingMeaningSlots.map((uid) => {
              const item = matchingItems.find((it) => it.uid === uid);
              if (!item) return null;
              const isMatched = matchedUids.includes(uid);
              const isSelected = selectedMeaningUid === uid;
              const isWrong = wrongPairFlash?.m === uid;
              let borderColor = c.border;
              let bg = c.surface;
              let textColor = c.text;
              if (isMatched) { borderColor = c.success; bg = c.successSoft; textColor = c.success; }
              else if (isWrong) { borderColor = c.danger; bg = c.dangerSoft; textColor = c.danger; }
              else if (isSelected) { borderColor = c.primary; bg = c.primarySoft; textColor = c.primary; }
              return (
                <Pressable
                  key={uid}
                  disabled={isMatched}
                  onPress={() => handleMatchMeaningClick(uid)}
                  style={[styles.matchTile, { borderColor, backgroundColor: bg, opacity: isMatched ? 0.6 : 1 }]}
                >
                  <Text style={{ color: textColor, fontSize: 13, fontWeight: '600', textAlign: 'center' }}>{item.meaning}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable onPress={handleFinish} style={{ alignItems: 'center', marginTop: spacing.lg }}>
          <Text style={{ color: c.textMuted, fontSize: 12, textDecorationLine: 'underline' }}>{gt.finishBtn}</Text>
        </Pressable>
      </ScreenContainer>
    );
  }

  // ── Oynanış ──
  if (!current) return null;
  const isWordle = gameMode === 'wordle';
  const isTyping = gameMode === 'typing';
  const isLingo = gameMode === 'lingo';
  const isListening = gameMode === 'listening';
  const isSprint = gameMode === 'sprint';
  const isSentence = gameMode === 'sentence_building';
  const isGrammarSentence = gameMode === 'grammar_sentence';
  const isMultipleChoice = gameMode === 'multiple_choice';
  const isFillBlank = gameMode === 'fill_blank';
  // Seçenekli varyantta backend seçenek göndermediyse (olağan dışı) yazma
  // varyantına düşülür; oyun asla boş ekranda kalmaz.
  const fillMode: 'choice' | 'letters' | 'typing' | null = !isFillBlank
    ? null
    : fillVariant === 'choice' && !(current.options && current.options.length > 0)
      ? 'typing'
      : fillVariant === 'letters' && fillTiles.length === 0
        ? 'typing'
        : fillVariant;
  const isTrueFalse = gameMode === 'true_false';
  const isChain = gameMode === 'word_chain';
  const keyboardRows = getKeyboardRowsForLanguage(user?.learning_lang);
  const letterGuessSupported = isLetterGuessSupported(user?.learning_lang);
  const keyGapSize = keyboardRows.some((row) => row.length > 8) ? 4 : 6;
  const maxRowLen = Math.max(...keyboardRows.map((row) => row.length), 1);
  const keyboardAreaWidth = Math.min(windowWidth - spacing.lg * 2, 520);
  // 2 Aralık 2026 düzeltmesi: tuş genişliğinin 42'ye KİLİTLENMESİ (Math.max(42, ...))
  // 11 tuşlu Arapça satırlarda (11*42 + boşluklar ≈ 520dp) dar telefon ekranından
  // taşıp tuşların kesilmesine yol açıyordu. Artık tuşlar mevcut genişliğe
  // SIĞACAK şekilde küçülüyor (alt sınır 22), harf boyutu ve tuş yüksekliği
  // okunaklı kalacak şekilde ayrı alt sınırlarla korunuyor.
  const keySize = Math.max(22, Math.min(64, Math.floor((keyboardAreaWidth - keyGapSize * (maxRowLen - 1)) / maxRowLen)));
  const keyFontSize = Math.max(15, Math.round(keySize * (17 / 42)));
  const keyHeight = Math.max(44, Math.round(keySize * (48 / 42)));
  const activeDirection = current.direction ?? direction;
  const isDefinition = activeDirection === 'definition_to_word';
  const isReverse = !isWordle && (activeDirection === 'meaning_to_word' || isDefinition);

  return (
    <ScreenContainer>
      <ScreenNavBar />
      <View style={styles.playHeader}>
        <Text style={{ color: c.text, fontWeight: '600', fontSize: 13 }}>{gt.questionCounterTpl.replace('{n}', String(questionNum))}</Text>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <Text style={{ color: c.success, fontSize: 12, fontWeight: '600' }}>{gt.scoreLabel}: {score}</Text>
          <Text style={{ color: c.accent, fontSize: 12, fontWeight: '600' }}>✨ {xpEarned} {gt.xpLabel}</Text>
          {isSprint && (
            <Text style={{ color: c.warning, fontSize: 12, fontWeight: '600' }}>
              ⚡ {gt.sprintTimeLeftTpl.replace('{s}', String(sprintSecondsLeft))}
            </Text>
          )}
        </View>
      </View>

      {levelUp !== null && (
        <Card style={{ backgroundColor: c.accentSoft, borderColor: c.accentSoft, marginBottom: spacing.md, alignItems: 'center' }}>
          <Text style={{ color: c.accent, fontWeight: '700' }}>{gt.levelUpTpl.replace('{n}', String(levelUp))}</Text>
        </Card>
      )}

      {isMultipleChoice && (
        <>
          <Card style={{ alignItems: 'center', marginBottom: spacing.md }}>
            <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginBottom: spacing.sm, textTransform: 'uppercase' }}>
              {isDefinition ? gt.questionPromptDefinition : isReverse ? gt.questionPromptReverse : gt.questionPrompt}
            </Text>
            <Text style={{ color: c.text, fontSize: 26, fontWeight: '700', textAlign: 'center' }}>
              {isReverse ? current.meaning : current.word}
            </Text>
            {!isReverse && current.example && (
              <Text style={{ color: c.textMuted, fontSize: 13, fontStyle: 'italic', marginTop: spacing.sm, textAlign: 'center' }}>
                “{current.example}”
              </Text>
            )}
          </Card>

          <View style={{ gap: spacing.sm }}>
            {(current.options || []).map((opt) => {
              const correctText = isReverse ? current.word : current.meaning;
              const isCorrectOption = opt.text === correctText;
              const isSelected = opt.id === selectedId;
              const answered = selectedId !== null;
              let borderColor = c.border;
              let bg = c.surface;
              let textColor = c.text;
              if (answered) {
                if (isCorrectOption) {
                  borderColor = c.success;
                  bg = c.successSoft;
                  textColor = c.success;
                } else if (isSelected) {
                  borderColor = c.danger;
                  bg = c.dangerSoft;
                  textColor = c.danger;
                } else {
                  borderColor = c.border;
                  textColor = c.textMuted;
                }
              }
              return (
                <Pressable
                  key={opt.id}
                  disabled={answered}
                  onPress={() => handleAnswer(opt.id, opt.text)}
                  style={[styles.optionRow, { borderColor, backgroundColor: bg }]}
                >
                  <Text style={{ color: textColor, fontSize: 14, fontWeight: '600', flex: 1 }}>{opt.text}</Text>
                </Pressable>
              );
            })}
          </View>

          {feedback !== null && (
            <Text style={{ color: feedback ? c.success : c.danger, fontWeight: '700', textAlign: 'center', marginTop: spacing.md }}>
              {feedback ? gt.correctLabel : gt.wrongLabel}
            </Text>
          )}
        </>
      )}

      {/* Doğru mu Yanlış mı (true_false, 28 Eylül 2026) -- multiple_choice'la
          AYNI options/distractor verisini paylaşır (bkz. backend games.py),
          ama istemci burada current.options'tan seçtiği TEK bir "iddia"yı
          (bkz. loadNext'teki tfClaim hesaplaması) kelimeyle birlikte gösterip
          Doğru/Yanlış sorar -- ground truth tfClaimIsTrue'da tutulur. */}
      {isTrueFalse && (
        <>
          <Card style={{ alignItems: 'center', marginBottom: spacing.md }}>
            <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginBottom: spacing.sm, textTransform: upperT() }}>
              {gt.trueFalsePromptLabel}
            </Text>
            <Text style={{ color: c.text, fontSize: 26, fontWeight: '700', textAlign: 'center' }}>{current.word}</Text>
            <Text style={{ color: c.textMuted, fontSize: 16, marginTop: spacing.sm, textAlign: 'center' }}>= {tfClaimText}</Text>
          </Card>

          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Pressable
              disabled={selectedId !== null}
              onPress={() => handleTrueFalseAnswer(true)}
              style={[
                styles.optionRow,
                {
                  flex: 1,
                  justifyContent: 'center',
                  borderColor: selectedId === 'true' ? (feedback ? c.success : c.danger) : c.border,
                  backgroundColor: selectedId === 'true' ? (feedback ? c.successSoft : c.dangerSoft) : c.surface,
                },
              ]}
            >
              <Text style={{ color: c.text, fontWeight: '700' }}>{gt.trueLabel}</Text>
            </Pressable>
            <Pressable
              disabled={selectedId !== null}
              onPress={() => handleTrueFalseAnswer(false)}
              style={[
                styles.optionRow,
                {
                  flex: 1,
                  justifyContent: 'center',
                  borderColor: selectedId === 'false' ? (feedback ? c.success : c.danger) : c.border,
                  backgroundColor: selectedId === 'false' ? (feedback ? c.successSoft : c.dangerSoft) : c.surface,
                },
              ]}
            >
              <Text style={{ color: c.text, fontWeight: '700' }}>{gt.falseLabel}</Text>
            </Pressable>
          </View>

          {feedback !== null && (
            <Text style={{ color: feedback ? c.success : c.danger, fontWeight: '700', textAlign: 'center', marginTop: spacing.md }}>
              {feedback ? gt.correctLabel : `${gt.wrongLabel} — ${gt.correctMeaningTpl.replace('{meaning}', current.meaning ?? '')}`}
            </Text>
          )}
        </>
      )}

      {isWordle && !letterGuessSupported && (
        <>
          <Card style={{ alignItems: 'center', marginBottom: spacing.md }}>
            <Text style={{ color: c.text, fontWeight: '700', fontSize: 14, textAlign: 'center' }}>{gt.wordleUnsupportedTitle}</Text>
            <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 4, textAlign: 'center' }}>{gt.wordleUnsupportedBody}</Text>
          </Card>
          <Button title={gt.playAgainBtn} onPress={() => setStage('mode')} />
        </>
      )}

      {isWordle && letterGuessSupported && (
        <>
          <Card style={{ alignItems: 'center', marginBottom: spacing.md }}>
            <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginBottom: 4, textTransform: upperT() }}>
              {gt.hangmanHintLabel}
            </Text>
            <Text style={{ color: c.text, fontSize: 16, fontWeight: '600', textAlign: 'center' }}>{current.meaning}</Text>
          </Card>

          <View style={styles.livesRow}>
            <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginRight: 4 }}>{gt.livesLabel}</Text>
            {Array.from({ length: maxWrongGuesses }).map((_, i) => (
              <Text key={i} style={{ fontSize: 16 }}>{i < maxWrongGuesses - wrongGuesses ? '❤️' : '🤍'}</Text>
            ))}
          </View>

          <View style={styles.revealRow}>
            {revealed.replace(/\s+/g, '').split('').map((ch, i) => (
              <View key={i} style={[styles.letterBox, { borderColor: ch === '_' ? c.border : c.success, backgroundColor: ch === '_' ? c.background : c.successSoft }]}>
                <Text style={{ fontSize: 18, fontWeight: '700', color: ch === '_' ? 'transparent' : c.success, textTransform: 'uppercase' }}>
                  {ch === '_' ? '·' : ch}
                </Text>
              </View>
            ))}
          </View>

          {roundResult && (
            <Card style={{ backgroundColor: roundResult === 'won' ? c.successSoft : c.dangerSoft, borderColor: roundResult === 'won' ? c.successSoft : c.dangerSoft, alignItems: 'center', marginBottom: spacing.md }}>
              <Text style={{ color: roundResult === 'won' ? c.success : c.danger, fontWeight: '700' }}>
                {roundResult === 'won' ? gt.wordleWonTitle : gt.wordleLostTitle}
              </Text>
              {roundResult === 'lost' && revealedWord && (
                <Text style={{ color: c.danger, marginTop: 4 }}>{gt.correctWordTpl.replace('{word}', revealedWord)}</Text>
              )}
            </Card>
          )}

          {!roundResult && (
            <View style={{ alignItems: 'center', gap: 6 }}>
              {keyboardRows.map((row, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: keyGapSize }}>
                  {row.split('').map((letter) => {
                    const lower = letter.toLowerCase();
                    const isGuessed = guessedLetters.includes(lower);
                    const isCorrectGuess = isGuessed && revealed.toLowerCase().includes(lower);
                    return (
                      <Pressable
                        key={letter}
                        disabled={isGuessed || letterBusy}
                        onPress={() => handleGuessLetter(lower)}
                        style={[
                          styles.key,
                          {
                            width: keySize,
                            height: keyHeight,
                            backgroundColor: isGuessed ? (isCorrectGuess ? c.successSoft : c.border) : c.surface,
                            borderColor: isGuessed ? 'transparent' : c.border,
                          },
                        ]}
                      >
                        <Text style={{ fontSize: keyFontSize, fontWeight: '600', color: isGuessed ? (isCorrectGuess ? c.success : c.textMuted) : c.text }}>
                          {letter}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
              <View style={{ marginTop: spacing.lg }}>
                <Button title={gt.typingSkipBtn} onPress={handleWordleSkip} variant="ghost" />
              </View>
            </View>
          )}

          {guessedLetters.length > 0 && (
            <Text style={{ color: c.textMuted, fontSize: 11, textAlign: 'center', marginTop: spacing.md }}>
              {gt.guessedLabel}: {guessedLetters.join(', ').toUpperCase()}
            </Text>
          )}
        </>
      )}

      {/* Lingo (26 Kasım 2026, kullanıcı isteği) -- wordle bloğuyla AYNI
          desen (ipucu kartı + ızgara + sonuç banner'ı), ama harf harf değil
          TAM KELİME tahmini: her geçmiş tahmin (lingoGuesses) kendi satırını
          backend'in hesapladığı correct/present/absent geri bildirimiyle
          renklendiriyor, "kilitli" (doğru konumda bulunmuş) harfler ise
          canlı satırda (lingoLocked) önceden dolu gösteriliyor -- TRT1
          "Lingo Türkiye"nin imza mekaniği. */}
      {isLingo && (
        <>
          {/* Bonus Kelime rozeti (27 Kasım 2026, Behçet'in format
              düzeltmesi) -- 12 adımlık sekansta 2 bonus basamak var
              (3x4 sonrası ve 3x5 sonrası), bu turu tamamlarsan ödül 2
              katına çıkar. */}
          {lingoIsBonus && !lingoIsFinal && (
            <View style={{ alignItems: 'center', marginBottom: spacing.sm }}>
              <View style={{ backgroundColor: c.warningSoft, borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: spacing.xs }}>
                <Text style={{ color: c.amber, fontSize: 12, fontWeight: '700' }}>✨ {gt.lingoBonusLabel}</Text>
              </View>
            </View>
          )}

          {/* FİNAL rozeti (27 Kasım 2026) -- dizinin son 4 basamağı
              (4/5/6/7 harfli), ORTAK 120 sn'lik saat + risk/bank seçimi
              burada başlıyor. */}
          {lingoIsFinal && (
            <View style={{ alignItems: 'center', marginBottom: spacing.sm }}>
              <View style={{ backgroundColor: c.amber, borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: spacing.xs }}>
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>
                  🏁 {gt.lingoFinalBadgeTpl.replace('{n}', String(lingoWordLength))}
                </Text>
              </View>
            </View>
          )}

          <Card style={{ alignItems: 'center', marginBottom: spacing.md }}>
            <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginBottom: 4, textTransform: upperT() }}>
              {gt.lingoHintLabel}
            </Text>
            <Text style={{ color: c.text, fontSize: 16, fontWeight: '600', textAlign: 'center' }}>{current.meaning}</Text>
          </Card>

          <View style={[styles.livesRow, { flexWrap: 'wrap' }]}>
            {!lingoIsFinal && (
              <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginRight: 4 }}>
                {gt.lingoPotLabel}: {lingoPot}
              </Text>
            )}
            {lingoIsFinal && lingoFinalPot !== null && (
              <Text style={{ color: c.amber, fontSize: 11, fontWeight: '700', marginRight: 4 }}>
                {gt.lingoFinalPotLabel}: {lingoFinalPot}
              </Text>
            )}
            {!lingoIsFinal && (
              <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginLeft: spacing.sm }}>
                {gt.lingoGuessesLeftTpl.replace('{n}', String(Math.max(0, lingoMaxGuesses - lingoGuesses.length)))}
              </Text>
            )}
            {/* 27 Kasım 2026 -- süre sayacı (final dışında deneme başına
                10 sn, final'de ortak 120 sn). */}
            {lingoSecondsLeft !== null && !roundResult && (
              <View
                style={{
                  marginLeft: spacing.sm,
                  borderRadius: radius.full,
                  paddingHorizontal: spacing.sm,
                  paddingVertical: 2,
                  backgroundColor: lingoSecondsLeft <= 3 ? c.dangerSoft : c.primarySoft,
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: lingoSecondsLeft <= 3 ? c.danger : c.primary }}>
                  ⏱ {gt.lingoTimeLeftTpl.replace('{s}', String(lingoSecondsLeft))}
                </Text>
              </View>
            )}
          </View>

          {lingoGuesses.map((g, gi) =>
            g.word === '' ? (
              // 27 Kasım 2026 -- süresi geçen deneme (/lingo/timeout),
              // YANLIŞ bir tahmin gibi sayılır ama gösterilecek harf yok.
              <View key={gi} style={styles.revealRow}>
                <View style={[styles.letterBox, { width: undefined, paddingHorizontal: spacing.sm, borderColor: c.border, backgroundColor: c.border, borderStyle: 'dashed' }]}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: c.textMuted, textTransform: 'uppercase' }}>
                    ⏱ {gt.lingoTimeoutRowLabel}
                  </Text>
                </View>
              </View>
            ) : (
              <View key={gi} style={styles.revealRow}>
                {g.word.split('').map((ch, i) => {
                  const fb = g.feedback[i];
                  const bg = fb === 'correct' ? c.successSoft : fb === 'present' ? c.warningSoft : c.border;
                  const fg = fb === 'correct' ? c.success : fb === 'present' ? c.warning : c.textMuted;
                  return (
                    <View key={i} style={[styles.letterBox, { borderColor: bg, backgroundColor: bg }]}>
                      <Text style={{ fontSize: 18, fontWeight: '700', color: fg, textTransform: 'uppercase' }}>{ch}</Text>
                    </View>
                  );
                })}
              </View>
            )
          )}

          {!roundResult && (
            <View style={styles.revealRow}>
              {Array.from({ length: lingoWordLength }).map((_, i) => {
                const locked = lingoLocked[i];
                const typed = lingoInput[i];
                const shown = locked ?? typed ?? '';
                return (
                  <View
                    key={i}
                    style={[
                      styles.letterBox,
                      {
                        borderColor: locked ? c.success : c.border,
                        backgroundColor: locked ? c.successSoft : c.background,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 18, fontWeight: '700', color: locked ? c.success : c.text, textTransform: 'uppercase' }}>
                      {shown}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}

          {roundResult && (
            <Card style={{ backgroundColor: roundResult === 'won' ? c.successSoft : c.dangerSoft, borderColor: roundResult === 'won' ? c.successSoft : c.dangerSoft, alignItems: 'center', marginBottom: spacing.md }}>
              <Text style={{ color: roundResult === 'won' ? c.success : c.danger, fontWeight: '700' }}>
                {lingoFinalResult === 'grand_prize_won'
                  ? gt.lingoGrandPrizeWonTitle
                  : lingoFinalResult === 'grand_prize_lost'
                    ? gt.lingoGrandPrizeLostTitle
                    : roundResult === 'won'
                      ? gt.lingoWonTitle
                      : gt.lingoLostTitle}
              </Text>
              {roundResult === 'lost' && revealedWord && (
                <Text style={{ color: c.danger, marginTop: 4 }}>{gt.correctWordTpl.replace('{word}', revealedWord)}</Text>
              )}
            </Card>
          )}

          {/* Risk/bank seçimi (27 Kasım 2026) -- 6 harfli final kelimesi
              bilindikten sonra, 7 harfliye (büyük ödül) geçmeden önce. */}
          {lingoAwaitingFinalChoice && (
            <Card style={{ backgroundColor: c.warningSoft, borderColor: c.amber, alignItems: 'center', marginBottom: spacing.md, gap: spacing.sm }}>
              <Text style={{ color: c.amber, fontWeight: '700', fontSize: 14 }}>{gt.lingoFinalChoiceTitle}</Text>
              <Text style={{ color: c.amber, fontSize: 12, textAlign: 'center' }}>
                {gt.lingoFinalChoicePromptTpl.replace('{n}', String(lingoFinalPot ?? 0))}
              </Text>
              <View style={{ width: '100%', gap: spacing.sm, marginTop: spacing.xs }}>
                <Button
                  title={gt.lingoFinalRiskBtn}
                  onPress={() => handleLingoFinalChoice('risk')}
                  disabled={lingoFinalChoiceBusy}
                />
                <Button
                  title={gt.lingoFinalBankBtn}
                  onPress={() => handleLingoFinalChoice('bank')}
                  disabled={lingoFinalChoiceBusy}
                  variant="ghost"
                />
              </View>
            </Card>
          )}

          {!roundResult && !lingoAwaitingFinalChoice && (
            <>
              <TextInput
                value={lingoInput}
                onChangeText={(t) => {
                  setLingoInput(t.slice(0, lingoWordLength));
                  setLingoInputError('');
                }}
                onSubmitEditing={handleLingoGuess}
                editable={!lingoBusy}
                autoFocus
                autoCapitalize="none"
                autoCorrect={false}
                spellCheck={false}
                maxLength={lingoWordLength}
                placeholder={gt.lingoInputPlaceholder.replace('{n}', String(lingoWordLength))}
                placeholderTextColor={c.textMuted}
                style={[styles.typingInput, { marginTop: spacing.sm }]}
              />

              {!!lingoInputError && (
                <Text style={{ color: c.danger, fontSize: 12, textAlign: 'center', marginTop: 4 }}>{lingoInputError}</Text>
              )}

              {user?.learning_lang === 'ar' && (
                <View style={{ alignItems: 'center', gap: 6, marginTop: spacing.sm }}>
                  {ARABIC_KEYBOARD_ROWS.map((row, i) => (
                    <View key={i} style={{ flexDirection: 'row', gap: 5 }}>
                      {row.split('').map((letter) => (
                        <Pressable
                          key={letter}
                          onPress={() => insertArabicCharLingo(letter)}
                          style={[styles.key, { borderColor: c.border, backgroundColor: c.surface }]}
                        >
                          <Text style={{ fontSize: 15, fontWeight: '600', color: c.text }}>{letter}</Text>
                        </Pressable>
                      ))}
                    </View>
                  ))}
                  <Pressable
                    onPress={backspaceArabicLingo}
                    style={[styles.key, { width: 64, borderColor: c.border, backgroundColor: c.surface }]}
                  >
                    <Text style={{ fontSize: 13, fontWeight: '600', color: c.text }}>⌫</Text>
                  </Pressable>
                </View>
              )}

              <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
                <Button
                  title={gt.lingoSubmitBtn}
                  onPress={handleLingoGuess}
                  disabled={lingoBusy || lingoInput.trim().length !== lingoWordLength}
                />
                <Button title={gt.typingSkipBtn} onPress={handleLingoSkip} variant="ghost" />
              </View>
            </>
          )}
        </>
      )}

      {isFillBlank && (fillMode === 'choice' || fillMode === 'letters') && (
        <>
          <Card style={{ alignItems: 'center', marginBottom: spacing.md }}>
            <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginBottom: spacing.sm, textTransform: 'uppercase' }}>
              {fillMode === 'letters' ? fb.lettersPrompt : gt.fillBlankPromptLabel}
            </Text>
            <Text style={{ color: c.text, fontSize: 22, fontWeight: '700', textAlign: 'center' }}>
              {current.example ? buildClozeText(current.example, current.word ?? '') : current.meaning}
            </Text>
            {current.example && current.meaning ? (
              <Text style={{ color: c.textMuted, fontSize: 13, marginTop: spacing.sm, textAlign: 'center' }}>
                {fb.meaningHint.replace('{meaning}', current.meaning)}
              </Text>
            ) : null}
          </Card>

          {fillMode === 'choice' && (
            <>
              <View style={{ gap: spacing.sm }}>
                {(current.options || []).map((opt) => {
                  const isCorrectOption = opt.text === current.word;
                  const isSelected = opt.id === selectedId;
                  const answered = selectedId !== null;
                  let borderColor = c.border;
                  let bg = c.surface;
                  let textColor = c.text;
                  if (answered) {
                    if (isCorrectOption) {
                      borderColor = c.success;
                      bg = c.successSoft;
                      textColor = c.success;
                    } else if (isSelected) {
                      borderColor = c.danger;
                      bg = c.dangerSoft;
                      textColor = c.danger;
                    } else {
                      textColor = c.textMuted;
                    }
                  }
                  return (
                    <Pressable
                      key={opt.id}
                      disabled={answered}
                      onPress={() => handleAnswer(opt.id, opt.text)}
                      style={[styles.optionRow, { borderColor, backgroundColor: bg }]}
                    >
                      <Text style={{ color: textColor, fontSize: 15, fontWeight: '600', flex: 1 }}>{opt.text}</Text>
                    </Pressable>
                  );
                })}
              </View>
              {feedback !== null && (
                <Text style={{ color: feedback ? c.success : c.danger, fontWeight: '700', textAlign: 'center', marginTop: spacing.md }}>
                  {feedback ? gt.correctLabel : gt.wrongLabel}
                </Text>
              )}
            </>
          )}

          {fillMode === 'letters' && (
            <>
              <View style={[styles.sentenceBox, { borderColor: fillResult === 'correct' ? c.success : fillResult === 'wrong' ? c.danger : c.border }]}>
                {fillPicked.length === 0 && (
                  <Text style={{ color: c.textMuted, fontSize: 12 }}>{fb.lettersHint}</Text>
                )}
                {fillPicked.map((uid) => {
                  const tile = fillTiles.find((tl) => tl.uid === uid);
                  if (!tile) return null;
                  const bg = fillResult === null ? c.primarySoft : fillResult === 'correct' ? c.successSoft : c.dangerSoft;
                  const fg = fillResult === null ? c.primary : fillResult === 'correct' ? c.success : c.danger;
                  return (
                    <Pressable
                      key={uid}
                      disabled={fillResult !== null}
                      onPress={() => setFillPicked((prev) => prev.filter((u) => u !== uid))}
                      style={[styles.fillLetterTile, { backgroundColor: bg }]}
                    >
                      <Text style={{ color: fg, fontSize: 20, fontWeight: '700' }}>{tile.text}</Text>
                    </Pressable>
                  );
                })}
              </View>

              {fillResult === 'wrong' && (
                <Text style={{ color: c.danger, fontWeight: '700', textAlign: 'center', marginTop: spacing.sm }}>
                  {gt.correctMeaningTpl.replace('{meaning}', current.word ?? '')}
                </Text>
              )}
              {fillResult === 'correct' && (
                <Text style={{ color: c.success, fontWeight: '700', textAlign: 'center', marginTop: spacing.sm }}>{gt.correctLabel}</Text>
              )}

              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center', marginTop: spacing.md }}>
                {fillTiles
                  .filter((tl) => !fillPicked.includes(tl.uid))
                  .map((tile) => (
                    <Pressable
                      key={tile.uid}
                      disabled={fillResult !== null}
                      onPress={() => handleFillTileClick(tile.uid)}
                      style={[styles.fillLetterTile, { borderWidth: 1.5, borderColor: c.border, backgroundColor: c.surface, opacity: fillResult !== null ? 0.4 : 1 }]}
                    >
                      <Text style={{ color: c.text, fontSize: 20, fontWeight: '700' }}>{tile.text}</Text>
                    </Pressable>
                  ))}
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.lg, marginTop: spacing.md }}>
                {fillResult === null && fillPicked.length > 0 && (
                  <Pressable onPress={() => setFillPicked([])}>
                    <Text style={{ color: c.textMuted, fontSize: 12 }}>{fb.resetBtn}</Text>
                  </Pressable>
                )}
                {fillResult === null && (
                  <Pressable onPress={handleFillSkip}>
                    <Text style={{ color: c.textMuted, fontSize: 12 }}>{gt.typingSkipBtn}</Text>
                  </Pressable>
                )}
              </View>
            </>
          )}
        </>
      )}

      {(isTyping || isSprint || (isFillBlank && fillMode === 'typing') || isChain) && (
        <>
          <Card style={{ alignItems: 'center', marginBottom: spacing.md }}>
            <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginBottom: spacing.sm, textTransform: 'uppercase' }}>
              {isFillBlank ? gt.fillBlankPromptLabel : isChain ? gt.chainPromptLabel : gt.typingPromptLabel}
            </Text>
            <Text style={{ color: c.text, fontSize: 24, fontWeight: '700', textAlign: 'center' }}>
              {isFillBlank && current.example ? buildClozeText(current.example, current.word ?? '') : current.meaning}
            </Text>
            {isChain && chainPrevWord && (
              <Text style={{ color: c.accent, fontSize: 13, fontWeight: '600', marginTop: spacing.sm, textAlign: 'center' }}>
                {gt.chainPrevWordTpl
                  .replace('{word}', chainPrevWord.toUpperCase())
                  .replace('{letter}', chainPrevWord.slice(-1).toUpperCase())}
              </Text>
            )}
          </Card>

          <TextInput
            value={typedAnswer}
            onChangeText={setTypedAnswer}
            onSubmitEditing={handleTypingSubmit}
            editable={typingResult === null}
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            placeholder={gt.typingInputPlaceholder}
            placeholderTextColor={c.textMuted}
            style={[
              styles.typingInput,
              {
                borderColor: typingResult === 'correct' ? c.success : typingResult === 'wrong' ? c.danger : c.border,
                backgroundColor: typingResult === 'correct' ? c.successSoft : typingResult === 'wrong' ? c.dangerSoft : c.surface,
                color: typingResult === 'correct' ? c.success : typingResult === 'wrong' ? c.danger : c.text,
              },
            ]}
          />

          {user?.learning_lang === 'ar' && typingResult === null && (
            <View style={{ alignItems: 'center', gap: 6, marginTop: spacing.sm }}>
              {ARABIC_KEYBOARD_ROWS.map((row, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 5 }}>
                  {row.split('').map((letter) => (
                    <Pressable
                      key={letter}
                      onPress={() => insertArabicChar(letter)}
                      style={[styles.key, { borderColor: c.border, backgroundColor: c.surface }]}
                    >
                      <Text style={{ fontSize: 15, fontWeight: '600', color: c.text }}>{letter}</Text>
                    </Pressable>
                  ))}
                </View>
              ))}
              <Pressable
                onPress={backspaceArabic}
                style={[styles.key, { width: 64, borderColor: c.border, backgroundColor: c.surface }]}
              >
                <Text style={{ fontSize: 13, fontWeight: '600', color: c.text }}>⌫</Text>
              </Pressable>
            </View>
          )}

          {typingResult === null && (
            <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
              <Button title={gt.typingCheckBtn} onPress={handleTypingSubmit} disabled={!typedAnswer.trim()} />
              <Button title={gt.typingSkipBtn} onPress={handleSkip} variant="ghost" />
            </View>
          )}

          {typingResult !== null && (
            <Text
              style={{
                color: typingResult === 'correct' ? c.success : c.danger,
                fontWeight: '700',
                textAlign: 'center',
                marginTop: spacing.md,
              }}
            >
              {typingResult === 'correct'
                ? gt.correctLabel
                : `${gt.wrongLabel} — ${gt.correctWordTpl.replace('{word}', current.word ?? '')}`}
            </Text>
          )}
        </>
      )}

      {isListening && (
        <>
          <Card style={{ alignItems: 'center', marginBottom: spacing.md }}>
            <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginBottom: spacing.md, textTransform: upperT() }}>
              {gt.listeningPromptLabel}
            </Text>
            <Pressable
              onPress={() => current.word && speakWord(current.word)}
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: c.primarySoft,
              }}
            >
              <Volume2 color={c.primary} size={28} />
            </Pressable>
            {current.meaning ? (
              <Text style={{ color: c.textMuted, fontSize: 12, fontStyle: 'italic', marginTop: spacing.md, textAlign: 'center' }}>
                {current.meaning}
              </Text>
            ) : null}
          </Card>

          <TextInput
            value={typedAnswer}
            onChangeText={setTypedAnswer}
            onSubmitEditing={handleTypingSubmit}
            editable={typingResult === null}
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            placeholder={gt.typingInputPlaceholder}
            placeholderTextColor={c.textMuted}
            style={[
              styles.typingInput,
              {
                borderColor: typingResult === 'correct' ? c.success : typingResult === 'wrong' ? c.danger : c.border,
                backgroundColor: typingResult === 'correct' ? c.successSoft : typingResult === 'wrong' ? c.dangerSoft : c.surface,
                color: typingResult === 'correct' ? c.success : typingResult === 'wrong' ? c.danger : c.text,
              },
            ]}
          />

          {user?.learning_lang === 'ar' && typingResult === null && (
            <View style={{ alignItems: 'center', gap: 6, marginTop: spacing.sm }}>
              {ARABIC_KEYBOARD_ROWS.map((row, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 5 }}>
                  {row.split('').map((letter) => (
                    <Pressable
                      key={letter}
                      onPress={() => insertArabicChar(letter)}
                      style={[styles.key, { borderColor: c.border, backgroundColor: c.surface }]}
                    >
                      <Text style={{ fontSize: 15, fontWeight: '600', color: c.text }}>{letter}</Text>
                    </Pressable>
                  ))}
                </View>
              ))}
              <Pressable
                onPress={backspaceArabic}
                style={[styles.key, { width: 64, borderColor: c.border, backgroundColor: c.surface }]}
              >
                <Text style={{ fontSize: 13, fontWeight: '600', color: c.text }}>⌫</Text>
              </Pressable>
            </View>
          )}

          {typingResult === null && (
            <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
              <Button title={gt.typingCheckBtn} onPress={handleTypingSubmit} disabled={!typedAnswer.trim()} />
              <Button title={gt.typingSkipBtn} onPress={handleSkip} variant="ghost" />
            </View>
          )}

          {typingResult !== null && (
            <Text
              style={{
                color: typingResult === 'correct' ? c.success : c.danger,
                fontWeight: '700',
                textAlign: 'center',
                marginTop: spacing.md,
              }}
            >
              {typingResult === 'correct'
                ? gt.correctLabel
                : `${gt.wrongLabel} — ${gt.correctWordTpl.replace('{word}', current.word ?? '')}`}
            </Text>
          )}
        </>
      )}

      {isSentence && (
        <>
          <Card style={{ alignItems: 'center', marginBottom: spacing.md }}>
            <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginBottom: spacing.sm, textTransform: upperT() }}>
              {gt.sentencePromptLabel}
            </Text>
            <Text style={{ color: c.textMuted, fontSize: 14, textAlign: 'center' }}>{current.meaning}</Text>
          </Card>

          <View style={[styles.sentenceBox, { borderColor: c.border }]}>
            {sentencePicked.length === 0 && (
              <Text style={{ color: c.textMuted, fontSize: 12 }}>{gt.sentenceEmptyHint}</Text>
            )}
            {sentencePicked.map((uid) => {
              const tile = sentenceTiles.find((tl) => tl.uid === uid);
              if (!tile) return null;
              const bg = sentenceResult === null ? c.primarySoft : sentenceResult === 'correct' ? c.successSoft : c.dangerSoft;
              const fg = sentenceResult === null ? c.primary : sentenceResult === 'correct' ? c.success : c.danger;
              return (
                <Pressable
                  key={uid}
                  disabled={sentenceResult !== null}
                  onPress={() => setSentencePicked((prev) => prev.filter((u) => u !== uid))}
                  style={[styles.sentenceTile, { backgroundColor: bg }]}
                >
                  <Text style={{ color: fg, fontSize: 13, fontWeight: '600' }}>{tile.text}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center', marginTop: spacing.md }}>
            {sentenceTiles
              .filter((tl) => !sentencePicked.includes(tl.uid))
              .map((tile) => (
                <Pressable
                  key={tile.uid}
                  disabled={sentenceResult !== null}
                  onPress={() => handleSentenceTileClick(tile.uid)}
                  style={[styles.sentenceTile, { borderWidth: 1.5, borderColor: c.border, backgroundColor: c.surface, opacity: sentenceResult !== null ? 0.4 : 1 }]}
                >
                  <Text style={{ color: c.text, fontSize: 13, fontWeight: '600' }}>{tile.text}</Text>
                </Pressable>
              ))}
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.lg, marginTop: spacing.md }}>
            {sentenceResult === null && sentencePicked.length > 0 && (
              <Pressable onPress={() => setSentencePicked([])}>
                <Text style={{ color: c.textMuted, fontSize: 12 }}>{gt.sentenceResetBtn}</Text>
              </Pressable>
            )}
            {sentenceResult === null && (
              <Pressable onPress={handleSentenceSkip}>
                <Text style={{ color: c.textMuted, fontSize: 12 }}>{gt.typingSkipBtn}</Text>
              </Pressable>
            )}
          </View>

          {sentenceResult !== null && (
            <Text
              style={{
                color: sentenceResult === 'correct' ? c.success : c.danger,
                fontWeight: '700',
                textAlign: 'center',
                marginTop: spacing.md,
              }}
            >
              {sentenceResult === 'correct'
                ? gt.correctLabel
                : `${gt.wrongLabel} — ${(current.sentence_tokens ?? []).join(/[\u3040-\u30ff\u4e00-\u9fff]/.test((current.sentence_tokens ?? []).join('')) ? '' : ' ')}`}
            </Text>
          )}
        </>
      )}

      {isGrammarSentence && (
        <>
          <Card style={{ alignItems: 'center', marginBottom: spacing.md }}>
            <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginBottom: spacing.sm, textTransform: upperT() }}>
              {gt.grammarPromptLabel}
            </Text>
            <Text style={{ color: c.text, fontSize: 18, fontWeight: '700', textAlign: 'center', lineHeight: 24 }}>
              {current.prompt_sentence}
            </Text>
            {current.word_hints && dedupeWordHints(current.word_hints).length > 0 && (
              <View style={{ marginTop: spacing.sm, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
                {dedupeWordHints(current.word_hints).map((hint, i) => (
                  <View key={i} style={{ backgroundColor: c.border, borderRadius: radius.sm, paddingVertical: 4, paddingHorizontal: 8 }}>
                    <Text style={{ color: c.textMuted, fontSize: 12 }}>
                      {hint.phrase} <Text style={{ color: c.textMuted }}>— {hint.translation}</Text>
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </Card>

          <TextInput
            value={grammarSentenceInput}
            onChangeText={setGrammarSentenceInput}
            onSubmitEditing={handleGrammarSentenceSubmit}
            editable={grammarSentenceResult === null}
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            multiline
            placeholder={gt.grammarInputPlaceholder}
            placeholderTextColor={c.textMuted}
            style={[
              styles.typingInput,
              {
                textAlign: 'left',
                minHeight: 72,
                borderColor: grammarSentenceResult === 'correct' ? c.success : grammarSentenceResult === 'wrong' ? c.danger : c.border,
                backgroundColor: grammarSentenceResult === 'correct' ? c.successSoft : grammarSentenceResult === 'wrong' ? c.dangerSoft : c.surface,
                color: grammarSentenceResult === 'correct' ? c.success : grammarSentenceResult === 'wrong' ? c.danger : c.text,
              },
            ]}
          />

          {grammarSentenceResult === null && (
            <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
              <Button title={gt.typingCheckBtn} onPress={handleGrammarSentenceSubmit} disabled={!grammarSentenceInput.trim()} />
              <Button title={gt.typingSkipBtn} onPress={handleGrammarSentenceSkip} variant="ghost" />
            </View>
          )}

          {grammarSentenceResult !== null && (
            <Text
              style={{
                color: grammarSentenceResult === 'correct' ? c.success : c.danger,
                fontWeight: '700',
                textAlign: 'center',
                marginTop: spacing.md,
              }}
            >
              {grammarSentenceResult === 'correct'
                ? gt.correctLabel
                : `${gt.wrongLabel} — ${gt.grammarCorrectSentenceTpl.replace('{sentence}', current.correct_sentence ?? '')}`}
            </Text>
          )}
        </>
      )}

      <Pressable onPress={handleFinish} style={{ alignItems: 'center', marginTop: spacing.lg }}>
        <Text style={{ color: c.textMuted, fontSize: 12, textDecorationLine: 'underline' }}>{gt.finishBtn}</Text>
      </Pressable>
    </ScreenContainer>
  );
}

function CenterScreen({ children }: { children: React.ReactNode }) {
  return (
    <ScreenContainer>
      <ScreenNavBar />
      <View style={styles.center}>{children}</View>
    </ScreenContainer>
  );
}

function Title({ children, c }: { children: React.ReactNode; c: ReturnType<typeof useThemeColors> }) {
  return <Text style={{ fontSize: 22, fontWeight: '700', color: c.text, textAlign: 'center', marginTop: spacing.sm }}>{children}</Text>;
}
function Subtitle({ children, c }: { children: React.ReactNode; c: ReturnType<typeof useThemeColors> }) {
  return <Text style={{ fontSize: 13, color: c.textSecondary, textAlign: 'center', marginTop: 4, marginBottom: spacing.lg }}>{children}</Text>;
}
function SectionLabel({ children, c }: { children: React.ReactNode; c: ReturnType<typeof useThemeColors> }) {
  return <Text style={{ fontSize: 11, fontWeight: '700', color: c.textMuted, textTransform: upperT(), alignSelf: 'flex-start', marginBottom: spacing.sm }}>{children}</Text>;
}

// 25 Eylül 2026 -- Bento Modern/Gamified canvas'ı (GameModes.dc.html)
// canlıya alınırken: mod seçim kartlarına opsiyonel bir ikon-rozet
// eklendi (icon/bg/fg verilmezse eskisi gibi düz metin satırı olarak
// kalıyor -- bu bileşen mod seçimi DIŞINDA yön/havuz seçiminde de
// kullanılıyor, oralarda hiçbir şey değişmedi).
// 28 Eylül 2026 -- mod seçim ekranının hero+kart tasarımı için OptionButton'DAN
// AYRI bir bileşen (OptionButton yön/havuz seçiminde DEĞİŞMEDEN kullanılmaya
// devam ediyor). Sol kenarda mod rengini tekrar eden ince bir şerit + git oku.
function LingoTilesIcon({ size = 22, color = '#fff' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={1.5} y={9} width={4.5} height={6} rx={1.2} fill={color} />
      <Rect x={7} y={9} width={4.5} height={6} rx={1.2} fill="none" stroke={color} strokeWidth={2} />
      <Rect x={12.5} y={9} width={4.5} height={6} rx={1.2} fill={color} />
      <Rect x={18} y={9} width={4.5} height={6} rx={1.2} fill="none" stroke={color} strokeWidth={2} />
    </Svg>
  );
}

function ModeCard({
  title,
  icon: Icon,
  bg,
  fg,
  onPress,
}: {
  title: string;
  icon: React.ComponentType<{ color?: string; size?: number }>;
  bg: string;
  fg: string;
  onPress: () => void;
}) {
  const c = useThemeColors();
  return (
    <Pressable onPress={onPress} style={[gmStyles.modeTile, { backgroundColor: c.surface, shadowColor: '#000000' }]}>
      <View style={[gmStyles.modeTileIconBadge, { backgroundColor: bg }]}>
        <Icon color={fg} size={24} />
      </View>
      <Text style={{ color: c.text, fontWeight: '700', fontSize: 13, textAlign: 'center', marginTop: spacing.sm }} numberOfLines={2}>
        {title}
      </Text>
    </Pressable>
  );
}

function OptionButton({
  title,
  desc,
  onPress,
  icon: Icon,
  bg,
  fg,
}: {
  title: string;
  desc: string;
  onPress: () => void;
  icon?: React.ComponentType<{ color?: string; size?: number }>;
  bg?: string;
  fg?: string;
}) {
  const c = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.optionCard, { borderColor: c.border, backgroundColor: c.surface }, Icon ? styles.optionCardWithIcon : null]}
    >
      {Icon && (
        <View style={[styles.optionIconBadge, { backgroundColor: bg }]}>
          <Icon color={fg} size={19} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={{ color: c.text, fontWeight: '700', fontSize: 14 }}>{title}</Text>
        <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2 }}>{desc}</Text>
      </View>
    </Pressable>
  );
}


const gmStyles = StyleSheet.create({
  hero: {
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: radius.xl + 4,
    borderBottomRightRadius: radius.xl + 4,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  heroIconWrap: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  heroSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 2, fontWeight: '600' },
  listWrap: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xxl },
  sectionLabel: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: spacing.sm },
  modeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  modeTile: {
    width: '48%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.sm + 2,
    borderRadius: radius.lg,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.09,
    shadowRadius: 10,
    elevation: 2,
  },
  modeTileIconBadge: { width: 52, height: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});

const styles = StyleSheet.create({
  center: { alignItems: 'center', paddingTop: spacing.xl },
  emoji: { fontSize: 44, marginBottom: spacing.sm },
  optionCard: { width: '100%', borderWidth: 1.5, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.sm },
  optionCardWithIcon: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  optionIconBadge: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  playHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  optionRow: { borderWidth: 1.5, borderRadius: radius.md, padding: spacing.md, flexDirection: 'row', alignItems: 'center' },
  livesRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2, marginBottom: spacing.md },
  revealRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginBottom: spacing.md },
  letterBox: { width: 32, height: 40, borderWidth: 2, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  key: { width: 42, height: 48, borderRadius: radius.sm, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  matchTile: { borderWidth: 2, borderRadius: radius.md, paddingVertical: spacing.sm, paddingHorizontal: spacing.sm, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
  typingInput: {
    borderWidth: 2,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  sentenceBox: {
    minHeight: 56,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: radius.lg,
    padding: spacing.sm,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  fillLetterTile: {
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm + 2,
  },
  sentenceTile: {
    borderRadius: radius.md,
    paddingVertical: spacing.sm - 2,
    paddingHorizontal: spacing.sm + 2,
  },
});
