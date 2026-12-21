// mobile/targets/watch-complication/expo-target.config.js
// Saat yüzü komplikasyonu (WidgetKit, watchOS 10+): seri ve günün kelimesi.
/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = (config) => ({
  type: 'watch-widget',
  name: 'LexisWatchComplication',
  displayName: 'Lexis',
  bundleIdentifier: '.watchkitapp.complication',
  deploymentTarget: '10.0',
  colors: {
    $accent: '#378ADD',
  },
  entitlements: {
    'com.apple.security.application-groups':
      config.ios.entitlements['com.apple.security.application-groups'],
  },
});
