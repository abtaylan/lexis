import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AxiosError } from 'axios';
import { Swords, Play, LogOut, Check, X, Trophy } from 'lucide-react-native';
import { duelsApi } from '@/api/duels';
import type { DuelAnswerResponse, DuelGuessLetterResponse, DuelLingoGuessResponse, DuelRoundPublic, DuelStatusResponse } from '@/api/types';
import { DUELS_STRINGS } from '@/i18n/duelsStrings';
import { useLocale, upperT } from '@/i18n';
import { useAuth } from '@/store/auth';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { Card } from '@/components/ui/Card';
import { FishingArena } from '@/components/fishing/FishingArena';

// ── Düello odası — web'deki app/(app)/duels/[id]/page.tsx'in mobil
// karşılığı. Bekleme odası (katılımcı listesi + başlat) -> aktif tur (tanım
// + seçenekler, canlı sayaç) -> bitiş (final skor tablosu). Gerçek zamanlı
// yayın (Realtime) YOK — bilinçli olarak POLLING (bkz. backend/app/api/
// routes/duels.py modül docstring'i).
//
// NOT (mobil taraf yazılırken fark edilen düzeltme): web sürümünün ilk
// halinde `tick` içindeki `answerResult` kontrolü, polling interval'ının
// SADECE `[duelId]`'ye bağlı olması yüzünden HER ZAMAN mount anındaki
// (null) değeri görüyordu — yani "herkes cevapladıysa hemen ilerlet"
// dalı hiç tetiklenmiyordu, sadece süre dolumu (ends_at) ilerletiyordu.
// Burada `answerResultRef` (her render'da güncellenen "latest ref"
// deseni) ile düzeltildi; aynı düzeltme web dosyasına da uygulandı.
function errorDetail(err: unknown): string | undefined {
  if (err instanceof AxiosError) {
    return (err.response?.data as { detail?: string } | undefined)?.detail;
  }
  return undefined;
}

const POLL_MS = 2000;

// 18 Eylul 2026 -- mode='wordle' duellolari icin harf klavyesi. game.tsx'teki
// (tek oyunculu hangman) AYNI klavye setleri -- bilincli kod tekrari, bu
// dosyanin geri kalaninda da gecerli olan "route/ekran modulleri arasinda
// capraz bagimlilik kurma" ilkesiyle tutarli.
const KEYBOARD_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
// Gerçek telefon Arapça klavyesiyle birebir aynı dizilim — bkz.
// mobile/src/constants/keyboards.ts'teki kök neden notu (3 Ekim 2026).
const ARABIC_KEYBOARD_ROWS = ['ضصثقفغعهخحج', 'شسيبلاتنمكط', 'ذءؤرئةوزظد'];

export default function DuelRoomScreen() {
  const { id: duelId } = useLocalSearchParams<{ id: string }>();
  const { locale } = useLocale();
  const { user } = useAuth();
  const c = useThemeColors();
  const t = DUELS_STRINGS[locale] ?? DUELS_STRINGS.tr;

  const [duel, setDuel] = useState<DuelStatusResponse | null>(null);
  const [round, setRound] = useState<DuelRoundPublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [answerResult, setAnswerResult] = useState<DuelAnswerResponse | null>(null);
  const [now, setNow] = useState(() => Date.now());
  // 18 Eylul 2026 -- mode='wordle' turu icin ilerleme (bkz. asagidaki
  // handleGuessLetter). guessResultRef, answerResultRef ile AYNI "en son
  // deger" deseni -- tick() icindeki polling closure'inin GUNCEL degeri
  // gormesi icin (stale-closure duzeltmesi, bkz. dosya basindaki not).
  const [guessResult, setGuessResult] = useState<DuelGuessLetterResponse | null>(null);
  const [letterBusy, setLetterBusy] = useState(false);

  // ── Lingo duellosu ilerlemesi (26 Kasım 2026, kullanıcı isteği --
  // "sadece sisteme karşı değil, sistemdeki kullanıcılarla da
  // oynanacak"): guessResult/letterBusy ile AYNI desen, ama tek harf
  // yerine TAM KELİME tahmini gönderiliyor. ──
  const [lingoGuessResult, setLingoGuessResult] = useState<DuelLingoGuessResponse | null>(null);
  const [lingoInput, setLingoInput] = useState('');
  const [lingoBusy, setLingoBusy] = useState(false);
  const [lingoInputError, setLingoInputError] = useState('');

  const lastRoundIndex = useRef<number | null>(null);
  const answerResultRef = useRef<DuelAnswerResponse | null>(null);
  const guessResultRef = useRef<DuelGuessLetterResponse | null>(null);
  const lingoGuessResultRef = useRef<DuelLingoGuessResponse | null>(null);
  useEffect(() => {
    answerResultRef.current = answerResult;
  }, [answerResult]);
  useEffect(() => {
    guessResultRef.current = guessResult;
  }, [guessResult]);
  useEffect(() => {
    lingoGuessResultRef.current = lingoGuessResult;
  }, [lingoGuessResult]);

  // 27 Kasım 2026 -- deneme başına 10 sn sayaç (web'deki duel sayfasıyla
  // AYNI mantık, bkz. oradaki yorum): round.lingo_attempt_ends_at her yeni
  // denemede (yanlış tahmin / timeout) değiştiği için bu ref'i O DEĞER
  // DEĞİŞTİĞİNDE sıfırlıyoruz -- aşağıdaki "now" tabanlı sayaç 0'a inince
  // handleLingoTimeout tek seferlik tetiklenir (final/risk-bank mekaniği
  // düello tarafında bu pass'te YOK -- sadece tek-oyunculu modda var).
  const lingoTimeoutFiredRef = useRef(false);
  useEffect(() => {
    lingoTimeoutFiredRef.current = false;
  }, [round?.lingo_attempt_ends_at]);

  const tick = useCallback(async () => {
    if (!duelId) return;
    try {
      const status = await duelsApi.getStatus(duelId);
      setDuel(status);
      setError(null);

      if (status.status === 'active' && status.mode !== 'fishing') {
        // fishing: tur polling'ini FishingArena kendisi yapar (700 ms)
        const r = await duelsApi.getCurrentRound(duelId);
        if (lastRoundIndex.current !== r.round_index) {
          lastRoundIndex.current = r.round_index;
          setSelected(null);
          setAnswerResult(null);
          setGuessResult(null);
          setLingoGuessResult(null);
          setLingoInput('');
          setLingoInputError('');
        }
        if (!r.started_at) {
          const started = await duelsApi.beginRound(duelId);
          setRound(started);
        } else {
          setRound(r);
          const ended = r.ends_at ? new Date(r.ends_at).getTime() <= Date.now() : false;
          // wordle modunda "bu tur benim icin bitti" -- guessResultRef.current?.is_round_over
          // (tamamladi VEYA hakki tukendi), quiz modunda answerResultRef.current (cevapladi),
          // lingo modunda da AYNI fikir -- lingoGuessResultRef.current?.is_round_over.
          if (
            ended ||
            answerResultRef.current ||
            guessResultRef.current?.is_round_over ||
            lingoGuessResultRef.current?.is_round_over
          ) {
            duelsApi.advanceRound(duelId).catch(() => {});
          }
        }
      } else {
        setRound(null);
      }
    } catch {
      setError(t.error);
    } finally {
      setLoading(false);
    }
  }, [duelId, t.error]);

  useEffect(() => {
    tick();
    const interval = setInterval(tick, POLL_MS);
    return () => clearInterval(interval);
  }, [tick]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);

  const handleStart = async () => {
    if (!duelId) return;
    setStarting(true);
    try {
      await duelsApi.start(duelId);
      await tick();
    } catch (err) {
      setError(errorDetail(err) || t.error);
    } finally {
      setStarting(false);
    }
  };

  const handleLeave = async () => {
    if (duelId) {
      try {
        await duelsApi.leave(duelId);
      } catch {
        // yoksay — her durumda lobiye dön
      }
    }
    router.replace('/(app)/duels');
  };

  const handleAnswer = async (option: string) => {
    if (selected || !round || !duelId) return;
    setSelected(option);
    try {
      const res = await duelsApi.submitAnswer(duelId, option);
      setAnswerResult(res);
    } catch (err) {
      setError(errorDetail(err) || t.error);
    }
  };

  // 18 Eylul 2026 -- mode='wordle' turu icin tek harf tahmini. game.tsx'teki
  // handleGuessLetter ile ayni mantik: sonuc dogrudan round'un revealed/
  // guessed_letters/wrong_guesses alanlarina optimistik olarak yansitilir
  // (bir sonraki 2sn'lik poll'u beklemeden), guessResult ise "bu tur bitti
  // mi" / "ilk bitiren ben miyim" bilgisini tasir.
  const handleGuessLetter = async (letter: string) => {
    if (!round || !duelId || letterBusy || guessResult?.is_round_over) return;
    setLetterBusy(true);
    try {
      const res = await duelsApi.guessLetter(duelId, letter);
      setGuessResult(res);
      setRound((prev) =>
        prev
          ? { ...prev, revealed: res.revealed, guessed_letters: res.guessed_letters, wrong_guesses: res.wrong_guesses }
          : prev
      );
    } catch (err) {
      setError(errorDetail(err) || t.error);
    } finally {
      setLetterBusy(false);
    }
  };

  // Lingo duellosu icin TAM KELIME tahmini -- handleGuessLetter ile AYNI
  // optimistik guncelleme deseni (round.lingo_* alanlarina dogrudan yaz,
  // 2sn'lik polling'i beklemeden).
  const handleGuessWord = async () => {
    if (!round || !duelId || lingoBusy || lingoGuessResult?.is_round_over) return;
    const word = lingoInput.trim();
    const expectedLength = round.lingo_word_length ?? 0;
    if (word.length !== expectedLength) {
      setLingoInputError(t.lingoInvalidLengthTpl.replace('{n}', String(expectedLength)));
      return;
    }
    setLingoInputError('');
    setLingoBusy(true);
    try {
      const res = await duelsApi.guessWord(duelId, word);
      setLingoGuessResult(res);
      setLingoInput('');
      setRound((prev) =>
        prev
          ? {
              ...prev,
              lingo_locked: res.locked,
              lingo_pot: res.pot,
              lingo_guesses_used: res.guesses_used,
              lingo_max_guesses: res.max_guesses,
              lingo_guesses: [...(prev.lingo_guesses ?? []), { word: res.guess, feedback: res.feedback }],
            }
          : prev
      );
    } catch (err) {
      setError(errorDetail(err) || t.error);
    } finally {
      setLingoBusy(false);
    }
  };

  // 27 Kasım 2026 -- kullanıcı kendi 10 sn'lik deneme süresi içinde bir
  // tahmin göndermediğinde çağrılır (bkz. aşağıdaki sayaç useEffect'i).
  // handleGuessWord ile AYNI ilke, farkı sunucuya "word" göndermemesi.
  const handleLingoTimeout = useCallback(async () => {
    if (!round || !duelId || lingoBusy || lingoGuessResultRef.current?.is_round_over) return;
    setLingoBusy(true);
    try {
      const res = await duelsApi.lingoTimeout(duelId);
      setLingoGuessResult(res);
      setRound((prev) =>
        prev
          ? {
              ...prev,
              lingo_guesses: [...(prev.lingo_guesses ?? []), { word: res.guess, feedback: res.feedback }],
              lingo_locked: res.locked,
              lingo_pot: res.pot,
              lingo_guesses_used: res.guesses_used,
              lingo_attempt_ends_at: res.lingo_attempt_ends_at ?? null,
            }
          : prev
      );
    } catch {
      // sessiz -- polling zaten durumu tazeleyecek
    } finally {
      setLingoBusy(false);
    }
  }, [round, duelId, lingoBusy]);

  if (loading && !duel) {
    return (
      <ScreenContainer>
        <ScreenNavBar />
        <View style={{ alignItems: 'center', paddingVertical: spacing.xxl }}>
          <ActivityIndicator color={c.primary} />
        </View>
      </ScreenContainer>
    );
  }

  if (error && !duel) {
    return (
      <ScreenContainer>
        <ScreenNavBar />
        <Text style={{ color: c.danger, fontSize: 13, textAlign: 'center', paddingVertical: spacing.xl }}>{error}</Text>
      </ScreenContainer>
    );
  }

  if (!duel) return <ScreenContainer>{null}</ScreenContainer>;

  // Olta Düellosu: bekleme odası aşağıdaki ortak arayüzde; tur başlayınca / maç bitince oyun alanı devralır.
  if (duel.mode === 'fishing' && duel.status !== 'waiting') {
    return (
      <ScreenContainer>
        <ScreenNavBar />
        <FishingArena duel={duel} userId={user?.id} onRefresh={tick} />
      </ScreenContainer>
    );
  }

  const isHost = duel.created_by === user?.id;
  const isWordle = duel.mode === 'wordle';
  const isLingo = duel.mode === 'lingo';
  const keyboardRows = duel.learning_lang === 'ar' ? ARABIC_KEYBOARD_ROWS : KEYBOARD_ROWS;
  const secondsLeft = round?.ends_at ? Math.max(0, Math.ceil((new Date(round.ends_at).getTime() - now) / 1000)) : null;
  // 27 Kasım 2026 -- deneme başına 10 sn sayaç: "now" zaten 500ms'de bir
  // güncelleniyor (bkz. yukarıdaki useEffect), buradan SADECE lingo
  // modunda ve round bitmemişken türetiliyor (round.ends_at'ten türetilen
  // genel secondsLeft ile AYNI ilke).
  const lingoAttemptSecondsLeft =
    round?.mode === 'lingo' && round.lingo_attempt_ends_at && !lingoGuessResult?.is_round_over
      ? Math.max(0, Math.ceil((new Date(round.lingo_attempt_ends_at).getTime() - now) / 1000))
      : null;
  const sortedParticipants = [...duel.participants].sort((a, b) => b.score - a.score);

  useEffect(() => {
    if (
      lingoAttemptSecondsLeft === null ||
      lingoAttemptSecondsLeft > 0 ||
      lingoTimeoutFiredRef.current
    ) {
      return;
    }
    lingoTimeoutFiredRef.current = true;
    handleLingoTimeout();
  }, [lingoAttemptSecondsLeft, handleLingoTimeout]);

  return (
    <ScreenContainer>
      <ScreenNavBar />
      <View style={styles.headerRow}>
        <View style={[styles.headerIcon, { backgroundColor: c.primarySoft }]}>
          <Swords color={c.primary} size={20} />
        </View>
        <Text style={{ color: c.text, fontSize: 18, fontWeight: '700', textTransform: 'uppercase' }}>
          {duel.learning_lang}
        </Text>
      </View>

      {duel.status === 'waiting' && (
        <Card style={{ gap: spacing.md }}>
          <View>
            <Text style={{ color: c.text, fontSize: 15, fontWeight: '700' }}>{t.waitingTitle}</Text>
            <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2 }}>{t.waitingSub}</Text>
          </View>
          <View style={{ gap: 4 }}>
            {sortedParticipants.map((p) => (
              <View key={p.user_id} style={styles.participantRow}>
                <View style={[styles.avatar, { backgroundColor: c.primary }]}>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>{(p.username || '?')[0].toUpperCase()}</Text>
                </View>
                <Text style={{ color: c.textSecondary, fontSize: 13 }}>
                  {p.username || p.user_id.slice(0, 8)} {p.user_id === user?.id ? t.youLabel : ''}
                </Text>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' }}>
            {isHost ? (
              <Pressable
                onPress={handleStart}
                disabled={starting || duel.participant_count < 2}
                style={[styles.primaryBtn, { backgroundColor: c.primary, opacity: starting || duel.participant_count < 2 ? 0.5 : 1 }]}
              >
                {starting ? <ActivityIndicator color="#fff" size="small" /> : <Play color="#fff" size={15} />}
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>{t.startBtn}</Text>
              </Pressable>
            ) : (
              <Text style={{ color: c.textMuted, fontSize: 12 }}>{t.hostOnlyLabel}</Text>
            )}
            <Pressable onPress={handleLeave} style={styles.leaveBtn}>
              <LogOut color={c.textMuted} size={15} />
              <Text style={{ color: c.textMuted, fontWeight: '600', fontSize: 13 }}>{t.leaveBtn}</Text>
            </Pressable>
          </View>
          {isHost && duel.participant_count < 2 && (
            <Text style={{ color: c.warning, fontSize: 11 }}>{t.needMoreLabel}</Text>
          )}
        </Card>
      )}

      {duel.status === 'active' && (
        <Card style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '700' }}>
              {t.roundLabel} {(round?.round_index ?? 0) + 1}/{duel.round_count}
            </Text>
            {secondsLeft !== null && (
              <Text style={{ color: c.primary, fontSize: 14, fontWeight: '700' }}>{secondsLeft}s</Text>
            )}
          </View>

          {!round && (
            <Text style={{ color: c.textMuted, fontSize: 13, textAlign: 'center', paddingVertical: spacing.lg }}>
              {t.waitingRoundLabel}
            </Text>
          )}

          {round && isWordle && (
            <>
              <View style={styles.livesRow}>
                <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginRight: 4 }}>{t.livesLabel}</Text>
                {Array.from({ length: round.max_wrong_guesses ?? 6 }).map((_, i) => (
                  <Text key={i} style={{ fontSize: 16 }}>
                    {i < (round.max_wrong_guesses ?? 6) - (round.wrong_guesses ?? 0) ? '❤️' : '🤍'}
                  </Text>
                ))}
              </View>

              <View style={styles.revealRow}>
                {(round.revealed ?? '').replace(/\s+/g, '').split('').map((ch, i) => (
                  <View
                    key={i}
                    style={[
                      styles.letterBox,
                      { borderColor: ch === '_' ? c.border : c.success, backgroundColor: ch === '_' ? c.background : c.successSoft },
                    ]}
                  >
                    <Text style={{ fontSize: 18, fontWeight: '700', color: ch === '_' ? 'transparent' : c.success, textTransform: 'uppercase' }}>
                      {ch === '_' ? '·' : ch}
                    </Text>
                  </View>
                ))}
              </View>

              {guessResult?.is_round_over && (
                <Card
                  style={{
                    backgroundColor: guessResult.is_complete ? c.successSoft : c.dangerSoft,
                    borderColor: guessResult.is_complete ? c.successSoft : c.dangerSoft,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: guessResult.is_complete ? c.success : c.danger, fontWeight: '700' }}>
                    {guessResult.is_complete
                      ? guessResult.first_to_finish
                        ? t.wordleFirstFinishLabel
                        : t.wordleCompleteLabel
                      : t.wordleFailedLabel}
                  </Text>
                  {!guessResult.is_complete && guessResult.word && (
                    <Text style={{ color: c.danger, marginTop: 4 }}>{t.correctAnswerPrefix} {guessResult.word}</Text>
                  )}
                </Card>
              )}

              {!guessResult?.is_round_over && (
                <View style={{ alignItems: 'center', gap: 6 }}>
                  {keyboardRows.map((row, i) => (
                    <View key={i} style={{ flexDirection: 'row', gap: 5 }}>
                      {row.split('').map((letter) => {
                        const lower = letter.toLowerCase();
                        const guessedLetters = round.guessed_letters ?? [];
                        const isGuessed = guessedLetters.includes(lower);
                        const isCorrectGuess = isGuessed && (round.revealed ?? '').toLowerCase().includes(lower);
                        return (
                          <Pressable
                            key={letter}
                            disabled={isGuessed || letterBusy}
                            onPress={() => handleGuessLetter(lower)}
                            style={[
                              styles.key,
                              {
                                backgroundColor: isGuessed ? (isCorrectGuess ? c.successSoft : c.border) : c.surface,
                                borderColor: isGuessed ? 'transparent' : c.border,
                              },
                            ]}
                          >
                            <Text style={{ fontSize: 13, fontWeight: '600', color: isGuessed ? (isCorrectGuess ? c.success : c.textMuted) : c.text }}>
                              {letter}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  ))}
                </View>
              )}
            </>
          )}

          {/* Lingo duellosu (26 Kasım 2026, kullanıcı isteği) -- wordle
              bloğuyla AYNI desen (kasa/hak göstergesi + ızgara), ama harf
              harf değil TAM KELİME tahmini: solo moddaki game.tsx'teki
              Lingo render bloğuyla BİREBİR AYNI mantık, burada round'un
              (tüm katılımcılar için ortak) lingo_word_length alanı
              kullanılıyor. 27 Kasım 2026 güncellemesi: anlam artık
              BİLEREK gösteriliyor (aşağıdaki round.meaning kutusu --
              kullanıcı isteği, bkz. backend _fetch_lingo_meaning), bu
              noktada wordle duellosundan (current.meaning'siz, bkz.
              yukarıdaki round && isWordle bloğu) FARKLILAŞIYOR. */}
          {round && isLingo && (
            <>
              {/* Bonus Kelime rozeti (27 Kasım 2026) -- solo moddaki AYNI
                  rozet, duello turlarında da round.lingo_is_bonus true ise
                  gösterilir. */}
              {round.lingo_is_bonus && (
                <View style={{ alignItems: 'center' }}>
                  <View style={{ backgroundColor: c.warningSoft, borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: spacing.xs }}>
                    <Text style={{ color: c.amber, fontSize: 12, fontWeight: '700' }}>✨ {t.lingoBonusLabel}</Text>
                  </View>
                </View>
              )}

              {/* Anlamı (27 Kasım 2026, kullanıcı isteği) -- diğer düello
                  modlarının aksine Lingo'da anlam BİLEREK gösterilir
                  (zayıf İngilizce/kelime bilgisi için pedagojik amaç --
                  bkz. backend duels.py::_fetch_lingo_meaning). Bu
                  kullanıcının KENDİ native_lang'ine göre -- o dil için
                  çeviri yoksa kutu hiç gösterilmez. */}
              {round.meaning && (
                <Card style={{ alignItems: 'center' }}>
                  <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginBottom: 4, textTransform: upperT() }}>
                    {t.lingoMeaningLabel}
                  </Text>
                  <Text style={{ color: c.text, fontSize: 16, fontWeight: '600', textAlign: 'center' }}>{round.meaning}</Text>
                </Card>
              )}

              <View style={[styles.livesRow, { flexWrap: 'wrap' }]}>
                <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginRight: 4 }}>
                  {t.lingoPotLabel}: {round.lingo_pot ?? 10}
                </Text>
                <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600', marginLeft: spacing.sm }}>
                  {t.lingoGuessesLeftTpl.replace(
                    '{n}',
                    String(Math.max(0, (round.lingo_max_guesses ?? 5) - (round.lingo_guesses_used ?? round.lingo_guesses?.length ?? 0)))
                  )}
                </Text>
                {/* 27 Kasım 2026 -- deneme başına 10 sn sayaç (eski düz
                    60 sn'lik ortak süre yerine). */}
                {lingoAttemptSecondsLeft !== null && (
                  <View
                    style={{
                      marginLeft: spacing.sm,
                      borderRadius: radius.full,
                      paddingHorizontal: spacing.sm,
                      paddingVertical: 2,
                      backgroundColor: lingoAttemptSecondsLeft <= 3 ? c.dangerSoft : c.primarySoft,
                    }}
                  >
                    <Text style={{ fontSize: 11, fontWeight: '700', color: lingoAttemptSecondsLeft <= 3 ? c.danger : c.primary }}>
                      ⏱ {t.lingoTimeLeftTpl.replace('{s}', String(lingoAttemptSecondsLeft))}
                    </Text>
                  </View>
                )}
              </View>

              {(round.lingo_guesses ?? []).map((g, gi) =>
                g.word === '' ? (
                  // 27 Kasım 2026 -- süresi geçen deneme (/rounds/
                  // lingo-timeout), YANLIŞ bir tahmin gibi sayılır ama
                  // gösterilecek harf yok.
                  <View key={gi} style={styles.revealRow}>
                    <View style={[styles.letterBox, { width: undefined, paddingHorizontal: spacing.sm, borderColor: c.border, backgroundColor: c.border, borderStyle: 'dashed' }]}>
                      <Text style={{ fontSize: 11, fontWeight: '700', color: c.textMuted, textTransform: 'uppercase' }}>
                        ⏱ {t.lingoTimeoutRowLabel}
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

              {!lingoGuessResult?.is_round_over && (
                <View style={styles.revealRow}>
                  {Array.from({ length: round.lingo_word_length ?? 0 }).map((_, i) => {
                    const locked = round.lingo_locked?.[i] ?? null;
                    const typed = lingoInput[i];
                    const shown = locked ?? typed ?? '';
                    return (
                      <View
                        key={i}
                        style={[
                          styles.letterBox,
                          { borderColor: locked ? c.success : c.border, backgroundColor: locked ? c.successSoft : c.background },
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

              {lingoGuessResult?.is_round_over && (
                <Card
                  style={{
                    backgroundColor: lingoGuessResult.is_complete ? c.successSoft : c.dangerSoft,
                    borderColor: lingoGuessResult.is_complete ? c.successSoft : c.dangerSoft,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: lingoGuessResult.is_complete ? c.success : c.danger, fontWeight: '700' }}>
                    {lingoGuessResult.is_complete
                      ? lingoGuessResult.first_to_finish
                        ? t.lingoFirstFinishLabel
                        : t.lingoCompleteLabel
                      : t.lingoFailedLabel}
                  </Text>
                  {!lingoGuessResult.is_complete && lingoGuessResult.word && (
                    <Text style={{ color: c.danger, marginTop: 4 }}>{t.correctAnswerPrefix} {lingoGuessResult.word}</Text>
                  )}
                </Card>
              )}

              {!lingoGuessResult?.is_round_over && (
                <>
                  <TextInput
                    value={lingoInput}
                    onChangeText={(val) => {
                      setLingoInput(val.slice(0, round.lingo_word_length ?? 0));
                      setLingoInputError('');
                    }}
                    onSubmitEditing={handleGuessWord}
                    editable={!lingoBusy}
                    autoCapitalize="none"
                    autoCorrect={false}
                    spellCheck={false}
                    maxLength={round.lingo_word_length ?? 0}
                    placeholder={t.lingoInputPlaceholder.replace('{n}', String(round.lingo_word_length ?? 5))}
                    placeholderTextColor={c.textMuted}
                    style={[styles.lingoInput, { borderColor: c.border, backgroundColor: c.surface, color: c.text }]}
                  />
                  {!!lingoInputError && (
                    <Text style={{ color: c.danger, fontSize: 12, textAlign: 'center' }}>{lingoInputError}</Text>
                  )}
                  <Pressable
                    onPress={handleGuessWord}
                    disabled={lingoBusy || lingoInput.trim().length !== (round.lingo_word_length ?? 0)}
                    style={[
                      styles.primaryBtn,
                      {
                        backgroundColor: c.primary,
                        justifyContent: 'center',
                        opacity: lingoBusy || lingoInput.trim().length !== (round.lingo_word_length ?? 0) ? 0.5 : 1,
                      },
                    ]}
                  >
                    <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>{t.lingoSubmitBtn}</Text>
                  </Pressable>
                </>
              )}
            </>
          )}

          {round && !isWordle && !isLingo && (
            <>
              <Text style={{ color: c.text, fontSize: 16, fontWeight: '600', textAlign: 'center', paddingVertical: spacing.xs }}>
                {round.definition}
              </Text>
              <View style={{ gap: spacing.sm }}>
                {(round.options ?? []).map((opt) => {
                  const isSelected = selected === opt;
                  const isCorrectOpt = !!answerResult && opt === answerResult.correct_option;
                  let borderColor = c.border;
                  let bg = 'transparent';
                  let fg = c.textSecondary;
                  if (answerResult) {
                    if (isCorrectOpt) {
                      borderColor = c.success;
                      bg = c.successSoft;
                      fg = c.success;
                    } else if (isSelected) {
                      borderColor = c.danger;
                      bg = c.dangerSoft;
                      fg = c.danger;
                    }
                  } else if (isSelected) {
                    borderColor = c.primary;
                    bg = c.primarySoft;
                    fg = c.primary;
                  }
                  return (
                    <Pressable
                      key={opt}
                      disabled={!!selected}
                      onPress={() => handleAnswer(opt)}
                      style={[styles.optionBtn, { borderColor, backgroundColor: bg }]}
                    >
                      <Text style={{ color: fg, fontSize: 14, fontWeight: '600', flex: 1 }}>{opt}</Text>
                      {answerResult && isCorrectOpt && <Check color={c.success} size={16} />}
                      {answerResult && isSelected && !isCorrectOpt && <X color={c.danger} size={16} />}
                    </Pressable>
                  );
                })}
              </View>
              {answerResult && (
                <Text style={{ color: answerResult.is_correct ? c.success : c.danger, fontSize: 13, fontWeight: '600', textAlign: 'center' }}>
                  {answerResult.is_correct ? t.correctLabel : `${t.wrongLabel} ${t.correctAnswerPrefix} ${answerResult.correct_option}`}
                </Text>
              )}
              {selected && !answerResult && (
                <Text style={{ color: c.textMuted, fontSize: 11, textAlign: 'center' }}>{t.answeredLabel}</Text>
              )}
            </>
          )}

          <View style={{ borderTopWidth: 1, borderTopColor: c.border, paddingTop: spacing.sm, gap: 4 }}>
            {sortedParticipants.map((p) => (
              <View key={p.user_id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: c.textSecondary, fontSize: 13 }}>
                  {p.username || p.user_id.slice(0, 8)} {p.user_id === user?.id ? t.youLabel : ''}
                </Text>
                <Text style={{ color: c.text, fontSize: 13, fontWeight: '700' }}>
                  {p.score} {t.scoreLabel}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      )}

      {duel.status === 'finished' && (
        <Card style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
            <Trophy color={c.amber} size={18} />
            <Text style={{ color: c.text, fontSize: 15, fontWeight: '700' }}>{t.finishedTitle}</Text>
          </View>
          <View style={{ gap: 4 }}>
            {sortedParticipants.map((p, i) => (
              <View key={p.user_id} style={[styles.finishedRow, { backgroundColor: c.background }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                  <Text style={{ color: c.textMuted, fontSize: 11, width: 16 }}>{i + 1}.</Text>
                  <Text style={{ color: c.textSecondary, fontSize: 13 }}>
                    {p.username || p.user_id.slice(0, 8)} {p.user_id === user?.id ? t.youLabel : ''}
                  </Text>
                </View>
                <Text style={{ color: c.text, fontSize: 13, fontWeight: '700' }}>
                  {p.score} {t.scoreLabel}
                </Text>
              </View>
            ))}
          </View>
          <Pressable
            onPress={() => router.replace('/(app)/duels')}
            style={[styles.primaryBtn, { backgroundColor: c.primary, justifyContent: 'center' }]}
          >
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>{t.backToLobbyBtn}</Text>
          </Pressable>
        </Card>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  headerIcon: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  participantRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 4 },
  avatar: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primaryBtn: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm + 2 },
  leaveBtn: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm + 2 },
  optionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md },
  finishedRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: radius.md, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm },
  // 18 Eylul 2026 -- wordle turu (game.tsx'teki AYNI stiller).
  livesRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2 },
  revealRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  letterBox: { width: 32, height: 40, borderWidth: 2, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  key: { width: 28, height: 36, borderRadius: radius.sm, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  // 26 Kasim 2026 -- Lingo duellosu icin tam-kelime giris kutusu (game.tsx'teki
  // typingInput ile AYNI boyut/radius ailesi).
  lingoInput: {
    borderWidth: 2,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
