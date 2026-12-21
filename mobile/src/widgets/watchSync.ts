// src/widgets/watchSync.ts — Apple Watch ile WatchConnectivity senkronu (sadece iOS).
//  - pushDigestToAppleWatch: günün kelimesi, seri, son 7 gün ve arayüz metinlerini
//    (telefondaki dilde) saate gönderir. Dil değişince de çağrılır (syncWidgets).
//  - flushAppleWatchQuizResults: saatte çözülen mini quiz sonuçlarını backend'e yazar.
// Modül yoksa (eski build / simülatör) sessizce hiçbir şey yapmaz.
import { Platform } from 'react-native';
import { wordsApi } from '@/api/words';
import { getHistory, type WidgetState } from './widgetData';
import { isRtlLocale, widgetStringsFor } from './widgetStrings';

function loadBridge() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('../../modules/lexis-watch-ios/src') as typeof import('../../modules/lexis-watch-ios/src');
}

export async function pushDigestToAppleWatch(state: WidgetState, locale: string): Promise<void> {
  if (Platform.OS !== 'ios') return;
  const { sendDigest } = loadBridge();
  const s = widgetStringsFor(locale);
  const history = await getHistory();
  const streak = state.kind === 'word' ? state.data.streak : 0;
  const digest = {
    v: 1,
    locale,
    rtl: isRtlLocale(locale),
    state: state.kind,
    streak,
    today:
      state.kind === 'word'
        ? {
            word: state.data.word,
            meaning: state.data.meaning,
            example: state.data.example,
            level: state.data.level,
          }
        : null,
    history: history.map((h) => ({ word: h.word, meaning: h.meaning })),
    ui: {
      title: s.title,
      quiz: s.quiz,
      open: s.open,
      soon: s.soon,
      notEnough: s.notEnough,
      again: s.again,
      score: s.score,
      streakText: s.streak(streak),
    },
  };
  await sendDigest(JSON.stringify(digest));
}

interface WatchQuizResult {
  id: string;
  total: number;
  correct: number;
  durationSecs: number;
}

export async function flushAppleWatchQuizResults(): Promise<void> {
  if (Platform.OS !== 'ios') return;
  const { drainQuizResults } = loadBridge();
  const raw = await drainQuizResults();
  for (const item of raw) {
    try {
      const r = JSON.parse(item) as WatchQuizResult;
      await wordsApi.logStudySession({
        words_studied: r.total,
        correct_count: r.correct,
        wrong_count: Math.max(0, r.total - r.correct),
        duration_secs: r.durationSecs,
        study_type: 'quiz',
      });
    } catch {
      // bozuk kayıt: atla (logStudySession zaten hata fırlatmaz)
    }
  }
}
