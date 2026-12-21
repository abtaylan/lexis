// src/widgets/syncWidgets.ts — uygulama açıkken widget'ları hemen yeniler
// (günün kelimesi dashboard'a yüklenince, dil değişince). Sadece Android.
import { Platform } from 'react-native';

export async function syncAndroidWidgets(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    const { requestWidgetUpdate } = require('react-native-android-widget');
    const React = require('react');
    const { MediumWordWidget, SmallWordWidget } = require('./WordWidgets');
    const { getWidgetLocale, loadWidgetState } = require('./widgetData');
    const { flushWatchQuizResults, pushDigestToWatch } = require('./wearSync');
    const { syncAutoCatalog } = require('./autoSync');

    const [state, locale] = await Promise.all([loadWidgetState(true), getWidgetLocale()]);

    await requestWidgetUpdate({
      widgetName: 'LexisWordSmall',
      renderWidget: () => React.createElement(SmallWordWidget, { state, locale }),
    });
    await requestWidgetUpdate({
      widgetName: 'LexisWordMedium',
      renderWidget: () => React.createElement(MediumWordWidget, { state, locale }),
    });

    // Galaxy Watch (Wear OS): kelime/seri/dil özetini gönder, saatteki quiz sonuçlarını al.
    try {
      await pushDigestToWatch(state, locale);
      await flushWatchQuizResults();
    } catch {
      // saat/modül yoksa sessizce geç
    }

    // Android Auto: giriş yapılmışsa Müzikle Öğren şarkı kataloğunu araç servisine yaz.
    // (Dil değiştiyse hemen, aksi halde en çok 6 saatte bir — bkz. autoSync.ts.)
    if (state.kind !== 'open') {
      try {
        await syncAutoCatalog(locale);
      } catch {
        // şarkı listesi alınamazsa sessizce geç
      }
    }
  } catch {
    // widget yoksa / modül hazır değilse sessizce geç
  }
}
