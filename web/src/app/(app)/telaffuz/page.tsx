'use client';

// app/(app)/telaffuz/page.tsx — Telaffuz bölümü, web sürümü (Aralık 2026). mobile/src/app/(app)/telaffuz.tsx ile
// AYNI akış ve kurallar: üç etkinlik, hepsi mevcut /games/sessions akışını kullanır (yeni uç nokta yok).
//   listen_pick  -> session mode 'multiple_choice' (word_to_meaning): kelimeyi DUY, anlamını seç.
//   speaking     -> session mode 'speaking': kelimeyi duy/gör, SÖYLE.
//   speak_recall -> session mode 'speak_recall': anlamı gör, hedef dildeki kelimeyi SÖYLE.
// Ses tanıma tarayıcının Web Speech API'sidir (cihaz içi GARANTİSİ YOK: Chrome sesi sağlayıcının sunucusuna
// gönderebilir). Bu yüzden konuşma etkinliklerinden önce açık bir bilgilendirme + 13 yaş onayı alınır
// (localStorage). Lexis sesi kaydetmez; sunucuya yalnızca is_correct gider. XP kuralı mobildeki gibi:
// her kelimede yalnızca İLK deneme sunucuya gider, sonrakiler serbest pratiktir.
// Özellik her dilde görünür; konuşma tanıma o öğrenme dilinde henüz yoksa "Yakında" rozeti gösterilir.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useBackHandler } from '@/lib/navBack';
import { AudioWaveform, BookOpen, Ear, Globe, Loader2, MessageCircleQuestion, Mic, Volume2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { useAuth } from '@/store/auth';
import { gamesApi, type GameFinishResult, type GameMode, type NextWordResult, type PoolSource } from '@/lib/api';
import { judgeSpeech, type SpeechJudgement } from '@/lib/speechScore';
import { poolT, telaffuzT } from '@/lib/telaffuzStrings';

type Activity = 'listen_pick' | 'speaking' | 'speak_recall';
type Stage = 'menu' | 'pool' | 'loading' | 'playing' | 'done' | 'error';

const ROUNDS = 10;
const CONSENT_KEY = 'lexis_speech_consent_v1';
const RECOGNITION_LOCALE: Record<string, string> = { en: 'en-US', tr: 'tr-TR' };
const TTS_LOCALE: Record<string, string> = {
  en: 'en-US', tr: 'tr-TR', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', it: 'it-IT', ja: 'ja-JP',
  ar: 'ar-SA', ru: 'ru-RU', pt: 'pt-PT', nl: 'nl-NL', ko: 'ko-KR', zh: 'zh-CN',
};

/* eslint-disable @typescript-eslint/no-explicit-any */
function getRecognitionCtor(): any | null {
  if (typeof window === 'undefined') return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function nowMs(): number { return Date.now(); }
const CARD = 'rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm';
const noopSubscribe = () => () => {};

function readConsent(): boolean {
  try { return typeof window !== 'undefined' && localStorage.getItem(CONSENT_KEY) === '1'; } catch { return false; }
}

function Tile({ icon, title, desc, disabled, badge, onClick }: { icon: React.ReactNode; title: string; desc: string; disabled?: boolean; badge?: string; onClick: () => void }) {
  return (
    <button onClick={onClick} disabled={disabled} className={`${CARD} w-full flex items-center gap-3 text-left px-4 py-3.5 ${disabled ? 'opacity-45' : 'hover:border-[#378ADD]'}`}>
      <div className="w-10 h-10 shrink-0 rounded-xl bg-[#E6F1FB] flex items-center justify-center text-[#378ADD]">{icon}</div>
      <div className="flex-1">
        <p className="text-sm font-extrabold text-gray-900 dark:text-white">{title}</p>
        <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{desc}</p>
      </div>
      {badge ? <span className="rounded-full bg-[#E6F1FB] text-[#378ADD] text-[11px] font-extrabold px-2.5 py-1">{badge}</span> : null}
    </button>
  );
}

export default function TelaffuzPage() {
  const { locale } = useLocale();
  const t = telaffuzT(locale);
  const pt = poolT(locale);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const learningLang = user?.learning_lang ?? 'en';
  const recogLocale = RECOGNITION_LOCALE[learningLang];
  const ttsLocale = TTS_LOCALE[learningLang];

  const [stage, setStage] = useState<Stage>('menu');

  // Geri kuralı (12 Aralık 2026): alttaki Geri butonu bir ÜST aşamaya döner (menü → havuz → etkinlik).
  useBackHandler(() => {
    if (stage === 'menu') return false;
    setStage(stage === 'playing' || stage === 'loading' || stage === 'done' || stage === 'error' ? 'pool' : 'menu');
    return true;
  });
  const [activity, setActivity] = useState<Activity | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [current, setCurrent] = useState<NextWordResult | null>(null);
  const [round, setRound] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [xp, setXp] = useState(0);
  const [finish, setFinish] = useState<GameFinishResult | null>(null);

  // Tarayıcı yeteneği render sırasında güvenle okunur (sunucuda false, istemcide gerçek değer).
  const browserOk = useSyncExternalStore(noopSubscribe, () => !!getRecognitionCtor(), () => false);
  const [consent, setConsent] = useState(readConsent);
  const [consentTick, setConsentTick] = useState(false);
  const [pendingAct, setPendingAct] = useState<Activity | null>(null);
  const [listening, setListening] = useState(false);
  const [judgement, setJudgement] = useState<SpeechJudgement | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [poolSource, setPoolSource] = useState<PoolSource>('general');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedText, setSelectedText] = useState<string | null>(null);

  const startedAt = useRef(0);
  const alive = useRef(true);
  const recRef = useRef<any>(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      try { window.speechSynthesis?.cancel(); } catch { /* sessiz */ }
      try { recRef.current?.abort(); } catch { /* sessiz */ }
    };
  }, []);

  const speak = useCallback((text: string) => {
    if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (ttsLocale) u.lang = ttsLocale;
      window.speechSynthesis.speak(u);
    } catch { /* sessiz */ }
  }, [ttsLocale]);

  const loadNext = useCallback(async (sid: string, nextRound: number, act: Activity, pool: PoolSource) => {
    try {
      if (nextRound >= ROUNDS) {
        const fin = await gamesApi.finishSession(sid);
        if (!alive.current) return;
        setFinish(fin);
        setStage('done');
        return;
      }
      const nw = await gamesApi.nextWord(sid);
      if (!alive.current) return;
      if ((nw.finished || !nw.word) && nextRound === 0) {
        // Hiç soru gelmedi: havuz boş (ör. henüz kelime eklenmemiş).
        setErrorMsg(pool === 'own' ? pt.ownEmptyError : pt.generalEmptyError);
        setStage('error');
        return;
      }
      if (nw.finished || !nw.word) {
        const fin = await gamesApi.finishSession(sid);
        if (!alive.current) return;
        setFinish(fin);
        setStage('done');
        return;
      }
      setCurrent(nw);
      setRound(nextRound);
      setJudgement(null);
      setSubmitted(false);
      setSelectedText(null);
      setMessage('');
      startedAt.current = nowMs();
      setStage('playing');
      // Seslendirme otomatik başlamaz; ses ikonuna tıklayınca çalar (mobil ile aynı, 8 Aralık 2026).
    } catch {
      if (alive.current) setStage('error');
    }
  }, [pt]);

  const start = async (act: Activity, pool: PoolSource) => {
    setNotice('');
    setErrorMsg('');
    setActivity(act);
    setPoolSource(pool);
    setStage('loading');
    setRound(0); setCorrectCount(0); setXp(0); setFinish(null); setCurrent(null);
    const mode: GameMode = act === 'listen_pick' ? 'multiple_choice' : act;
    const direction = act === 'listen_pick' ? 'word_to_meaning' : 'meaning_to_word';
    try {
      const session = await gamesApi.createSession(mode, pool, direction);
      setSessionId(session.id);
      await loadNext(session.id, 0, act, pool);
    } catch {
      setStage('error');
    }
  };

  const choosePool = (act: Activity) => { setNotice(''); setActivity(act); setStage('pool'); };

  const requestSpeaking = (act: Activity) => {
    if (!recogLocale) { setNotice(t.soonMsg); return; }
    if (!browserOk) { setNotice(t.browserNo); return; }
    if (!consent) { setPendingAct(act); return; }
    choosePool(act);
  };

  const acceptConsent = () => {
    if (!consentTick) return;
    try { localStorage.setItem(CONSENT_KEY, '1'); } catch { /* sessiz */ }
    setConsent(true);
    const act = pendingAct;
    setPendingAct(null);
    if (act) choosePool(act);
  };

  const submit = async (isCorrect: boolean) => {
    if (!sessionId || !current) return;
    setSubmitted(true);
    if (isCorrect) setCorrectCount((n) => n + 1);
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        word_id: current.word_id ?? undefined,
        general_word_id: current.general_word_id ?? undefined,
        is_correct: isCorrect,
        time_taken_ms: nowMs() - startedAt.current,
      });
      setXp((x) => x + res.xp_awarded);
      queryClient.invalidateQueries({ queryKey: ['xp'] });
      queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
    } catch { /* sessiz */ }
  };

  const goNext = () => {
    if (!sessionId || !activity) return;
    loadNext(sessionId, round + 1, activity, poolSource);
  };

  // Sonuç: SADECE ilk deneme sunucuya gider; sonraki denemeler serbest pratik.
  const handleSpoken = (alts: string[]) => {
    if (!current?.word) return;
    const j = judgeSpeech(alts, current.word, learningLang);
    setJudgement(j);
    setMessage('');
    if (!submitted) submit(j.correct);
    if (j.correct) setTimeout(() => { if (alive.current) goNext(); }, 1400);
  };
  const spokenRef = useRef(handleSpoken);
  useEffect(() => { spokenRef.current = handleSpoken; });

  const startListening = () => {
    const Ctor = getRecognitionCtor();
    if (listening || !Ctor || !recogLocale) return;
    setMessage('');
    try {
      window.speechSynthesis?.cancel();
      const rec = new Ctor();
      recRef.current = rec;
      rec.lang = recogLocale;
      rec.interimResults = false;
      rec.maxAlternatives = 5;
      rec.continuous = false;
      // Hedef kelime ipucu (grammars/contextual) KASITLI OLARAK verilmiyor: puanı şişirir.
      rec.onresult = (e: any) => {
        const res = e.results?.[0];
        if (!res) return;
        const alts: string[] = Array.from(res as ArrayLike<any>).map((a: any) => a.transcript as string).filter(Boolean);
        if (alts.length) spokenRef.current(alts);
      };
      rec.onerror = (e: any) => {
        setListening(false);
        const code = e?.error;
        if (code === 'not-allowed' || code === 'service-not-allowed') setMessage(t.denied);
        else if (code === 'language-not-supported') setMessage(t.langNo);
        else if (code === 'no-speech') setMessage(t.noHear);
        else if (code !== 'aborted') setMessage(t.genericErr);
      };
      rec.onend = () => setListening(false);
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
      setMessage(t.genericErr);
    }
  };

  const skip = async () => {
    if (!submitted) await submit(false);
    goNext();
  };

  const pickOption = async (text: string) => {
    if (selectedText || !current) return;
    setSelectedText(text);
    const ok = text === current.meaning;
    await submit(ok);
    setTimeout(() => { if (alive.current) goNext(); }, ok ? 900 : 1600);
  };

  const card = CARD;
  const primaryBtn = 'rounded-2xl bg-[#378ADD] text-white font-bold py-3 px-6';

  // ───────── render ─────────
  if (stage === 'menu') {
    const langSoon = !recogLocale;
    const browserBlock = !langSoon && !browserOk ? t.browserNo : '';
    return (
      <div className="max-w-xl mx-auto space-y-3 pb-10">
        <h1 className="text-xl font-extrabold text-gray-900 dark:text-white">{t.title}</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mb-2">{t.sub}</p>
        <Tile icon={<Ear size={20} />} title={t.listenPick} desc={t.listenPickDesc} onClick={() => choosePool('listen_pick')} />
        <Tile icon={<AudioWaveform size={20} />} title={t.speaking} desc={t.speakingDesc} badge={langSoon ? t.soonBadge : undefined} disabled={!langSoon && !browserOk} onClick={() => requestSpeaking('speaking')} />
        <Tile icon={<MessageCircleQuestion size={20} />} title={t.speakRecall} desc={t.speakRecallDesc} badge={langSoon ? t.soonBadge : undefined} disabled={!langSoon && !browserOk} onClick={() => requestSpeaking('speak_recall')} />
        {notice ? <p className="text-sm text-gray-800 dark:text-slate-200">{notice}</p> : null}
        {browserBlock ? <p className="text-xs text-gray-500 dark:text-slate-400">{browserBlock}</p> : null}

        {pendingAct ? (
          <div className={`${card} p-4 space-y-3`} role="dialog" aria-modal="true">
            <p className="text-sm text-gray-700 dark:text-slate-300">{t.consentBody}</p>
            <label className="flex items-start gap-2 text-sm text-gray-800 dark:text-slate-200">
              <input type="checkbox" checked={consentTick} onChange={(e) => setConsentTick(e.target.checked)} className="mt-1" />
              <span>{t.consentCheck}</span>
            </label>
            <button onClick={acceptConsent} disabled={!consentTick} className={`${primaryBtn} w-full ${consentTick ? '' : 'opacity-45'}`}>{t.consentBtn}</button>
          </div>
        ) : null}
      </div>
    );
  }

  if (stage === 'pool') {
    return (
      <div className="max-w-xl mx-auto space-y-3 pb-10">
        <h1 className="text-xl font-extrabold text-gray-900 dark:text-white mb-2">{t.title}</h1>
        <Tile icon={<BookOpen size={20} />} title={pt.poolOwnLabel} desc={pt.poolOwnDesc} onClick={() => activity && start(activity, 'own')} />
        <Tile icon={<Globe size={20} />} title={pt.poolGeneralLabel} desc={pt.poolGeneralDesc} onClick={() => activity && start(activity, 'general')} />
        <button onClick={() => setStage('menu')} className="w-full text-sm font-bold text-gray-500">{t.title}</button>
      </div>
    );
  }

  if (stage === 'loading') {
    return (
      <div className="max-w-xl mx-auto flex items-center justify-center gap-2 py-16 text-sm text-gray-400">
        <Loader2 className="animate-spin" size={16} /> {t.loading}
      </div>
    );
  }

  if (stage === 'error') {
    return (
      <div className="max-w-xl mx-auto space-y-4 py-10 text-center">
        <p className="text-sm text-red-500">{errorMsg || t.genericErr}</p>
        <button onClick={() => (activity ? start(activity, poolSource) : setStage('menu'))} className={primaryBtn}>{t.retry}</button>
      </div>
    );
  }

  if (stage === 'done') {
    return (
      <div className="max-w-xl mx-auto space-y-4 pb-10">
        <div className={`${card} text-center py-8`}>
          <p className="text-xl font-extrabold text-gray-900 dark:text-white">{t.doneTitle}</p>
          <p className="text-4xl font-black text-gray-900 dark:text-white mt-2">{correctCount}/{ROUNDS}</p>
          <p className="text-sm text-gray-500">{t.doneScore}</p>
          <p className="text-sm font-extrabold text-green-600 mt-3">+{finish?.xp_earned ?? xp} {t.doneXp}</p>
        </div>
        <button onClick={() => activity && start(activity, poolSource)} className={`${primaryBtn} w-full`}>{t.playAgain}</button>
        <button onClick={() => setStage('menu')} className="w-full text-sm font-bold text-gray-500">{t.title}</button>
      </div>
    );
  }

  // playing
  const isPick = activity === 'listen_pick';
  const isRecall = activity === 'speak_recall';
  const revealWord = isPick ? selectedText !== null : isRecall ? judgement !== null : true;
  const passed = judgement?.correct === true;

  return (
    <div className="max-w-xl mx-auto space-y-4 pb-10">
      <p className="text-xs font-bold text-gray-400">{round + 1} / {ROUNDS}</p>

      <div className={`${card} text-center py-6 px-4 space-y-2`}>
        {isRecall ? (
          <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{current?.meaning}</p>
        ) : (
          <button onClick={() => current?.word && speak(current.word)} aria-label={t.hear}
            className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#378ADD] text-white"><Volume2 size={32} /></button>
        )}
        {revealWord && !isRecall ? <p className="text-2xl font-extrabold text-gray-900 dark:text-white pt-2">{current?.word}</p> : null}
        {!isPick && !isRecall ? <p className="text-sm text-gray-500 dark:text-slate-400">{current?.meaning}</p> : null}
        {isRecall ? (
          <button onClick={() => current?.word && speak(current.word)} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#378ADD]"><Volume2 size={14} /> {t.hear}</button>
        ) : null}
        {isRecall && judgement ? <p className="text-xl font-extrabold text-gray-900 dark:text-white pt-1">{current?.word}</p> : null}
      </div>

      {isPick ? (
        <div className="space-y-2">
          {(current?.options ?? []).map((opt) => {
            const isCorrectOpt = opt.text === current?.meaning;
            const answered = selectedText !== null;
            const isSel = selectedText === opt.text;
            const cls = !answered
              ? 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white'
              : isCorrectOpt ? 'border-green-500 bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300'
              : isSel ? 'border-red-500 bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-300'
              : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-400';
            return (
              <button key={opt.id} disabled={answered} onClick={() => pickOption(opt.text)} className={`w-full rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold ${cls}`}>{opt.text}</button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          {judgement ? (
            <div className="text-center">
              <p className={`text-xl font-black ${passed ? 'text-green-600' : 'text-red-500'}`}>{passed ? t.good : t.miss}</p>
              <p className="text-sm text-gray-500">{t.scoreLbl}: {judgement.score}</p>
              <p className="text-xs text-gray-500 mt-0.5">{t.heard}: “{judgement.best}”</p>
              {!passed ? <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">{t.answerWas}: {current?.word}</p> : null}
              {!passed && submitted ? <p className="text-[11px] text-gray-400 mt-1">{t.practiceNote}</p> : null}
            </div>
          ) : null}
          {message ? <p className="text-sm text-red-500 text-center">{message}</p> : null}
          {!passed ? (
            <button onClick={startListening} disabled={listening} aria-label={t.tapMic}
              className={`flex h-[84px] w-[84px] items-center justify-center rounded-full text-white ${listening ? 'bg-red-500' : 'bg-[#378ADD]'}`}><Mic size={36} /></button>
          ) : null}
          <p className="text-xs text-gray-500">{listening ? t.listening : judgement && !passed ? t.again : !judgement ? t.tapMic : ''}</p>
          <div className="flex gap-2 mt-1">
            {judgement && !passed ? <button onClick={goNext} className="rounded-2xl border-2 border-gray-200 dark:border-slate-700 px-5 py-2 text-sm font-extrabold text-gray-800 dark:text-white">{t.next}</button> : null}
            {!judgement ? <button onClick={skip} className="px-5 py-2 text-sm font-bold text-gray-500">{t.skip}</button> : null}
          </div>
        </div>
      )}
    </div>
  );
}
