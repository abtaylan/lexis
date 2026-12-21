// src/widgets/iosWidgetSync.ts — iOS ana ekran/kilit ekranı widget'ı için veri köprüsü.
//
// Widget (targets/widget, SwiftUI) JS çalıştıramaz; bu yüzden uygulama günün
// kelimesi + seri + 13 dilde arayüz metinlerini bir JSON özeti olarak App Group
// UserDefaults'a yazar ve WidgetKit'e "yeniden oku" der. Sadece iOS.
import { Platform } from 'react-native';
import { isRtlLocale, widgetStringsFor } from './widgetStrings';
import type { WidgetState } from './widgetData';

export const IOS_APP_GROUP = 'group.app.lexis.mobile';
export const IOS_DIGEST_KEY = 'lexis_digest';

export function buildIosDigest(state: WidgetState, locale: string) {
  const s = widgetStringsFor(locale);
  const streak = state.kind === 'word' ? state.data.streak : 0;
  return {
    v: 1,
    locale,
    rtl: isRtlLocale(locale),
    state: state.kind, // 'word' | 'open' | 'soon'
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
    ui: {
      title: s.title,
      quiz: s.quiz,
      open: s.open,
      soon: s.soon,
      streakText: s.streak(streak),
    },
  };
}

export async function syncIosWidgets(state: WidgetState, locale: string): Promise<void> {
  if (Platform.OS !== 'ios') return;
  try {
    const { ExtensionStorage } = require('@bacons/apple-targets');
    const storage = new ExtensionStorage(IOS_APP_GROUP);
    storage.set(IOS_DIGEST_KEY, JSON.stringify(buildIosDigest(state, locale)));
    ExtensionStorage.reloadWidget();
  } catch {
    // eski build (native modül yok) / widget hedefi yok: sessizce geç
  }
}
