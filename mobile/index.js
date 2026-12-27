// mobile/index.js — uygulama giriş noktası.
//
// Önceden "main": "expo-router/entry" idi. Android ana ekran widget'ı
// (react-native-android-widget) için widget görev işleyicisinin (headless JS)
// uygulama açılmadan da kayıtlı olması gerekir; bu yüzden kendi girişimiz var.
// Widget kaydı sadece Android'de yapılır, web paketi etkilenmez.
// iOS'ta ise widget'ı arka planda tazeleyen görev (expo-background-task) tanımlanır.
import 'expo-router/entry';
import { Platform } from 'react-native';

// Eski derlemede native parça yoksa kütüphane hiç yüklenmez (bkz. nativeSupport.ts).
const { hasAndroidWidget, hasBackgroundTask } = require('./src/widgets/nativeSupport');

if (hasAndroidWidget()) {
  const { registerWidgetTaskHandler } = require('react-native-android-widget');
  const { widgetTaskHandler } = require('./src/widgets/widget-task-handler');
  registerWidgetTaskHandler(widgetTaskHandler);
}

if (Platform.OS === 'ios' && hasBackgroundTask()) {
  require('./src/widgets/iosBackgroundTask');
}
