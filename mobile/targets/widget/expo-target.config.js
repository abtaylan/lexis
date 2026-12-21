// mobile/targets/widget/expo-target.config.js
// Lexis iOS ana ekran + kilit ekranı widget'ı (WidgetKit). Uygulamayla veri
// App Group (group.app.lexis.mobile) üzerinden paylaşılır; app.json içindeki
// ios.entitlements ile aynı grup kullanılır.
/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = (config) => ({
  type: 'widget',
  name: 'LexisWidget',
  displayName: 'Lexis',
  // Kilit ekranı widget'ları (accessory*) iOS 16+ gerektirir.
  deploymentTarget: '16.0',
  colors: {
    $accent: '#378ADD',
    $widgetBackground: '#071D45',
  },
  entitlements: {
    'com.apple.security.application-groups':
      config.ios.entitlements['com.apple.security.application-groups'],
  },
});
