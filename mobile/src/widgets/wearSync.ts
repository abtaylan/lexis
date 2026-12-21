// src/widgets/wearSync.ts — Wear OS (Galaxy Watch) ile Data Layer senkronu.
//  - pushDigestToWatch: günün kelimesi, seri, son 7 gün ve arayüz metinlerini
//    (telefondaki dilde) saate gönderir. Dil değişince de çağrılır.
//  - flushWatchQuizResults: saatte çözülen mini quiz sonuçlarını backend'e yazar.
// Sadece Android; modül yoksa (eski build) sessizce hiçbir şey yapmaz.
import { Platform } from 'react-native';
import { wordsApi } from '@/api/words';
import { drainQuizResults, sendDigest } from '../../modules/lexis-wear/src';
import { getHistory, type WidgetState } from './widgetData';
import { isRtlLocale, widgetStringsFor } from './widgetStrings';

export async function pushDigestToWatch(state: WidgetState, locale: string): Promise<void> {
  if (Platform.OS !== 'android') return;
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

export async function flushWatchQuizResults(): Promise<void> {
  if (Platform.OS !== 'android') return;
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
