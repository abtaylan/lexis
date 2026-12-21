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

    const [state, locale] = await Promise.all([loadWidgetState(true), getWidgetLocale()]);

    await requestWidgetUpdate({
      widgetName: 'LexisWordSmall',
      renderWidget: () => React.createElement(SmallWordWidget, { state, locale }),
    });
    await requestWidgetUpdate({
      widgetName: 'LexisWordMedium',
      renderWidget: () => React.createElement(MediumWordWidget, { state, locale }),
    });
  } catch {
    // widget yoksa / modül hazır değilse sessizce geç
  }
}
