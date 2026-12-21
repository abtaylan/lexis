// mobile/targets/watch/expo-target.config.js
// Lexis Apple Watch uygulaması (SwiftUI, watchOS). iPhone ile WatchConnectivity
// üzerinden konuşur (modules/lexis-watch-ios). Aynı App Group, saat yüzü
// komplikasyonuyla (targets/watch-complication) veri paylaşmak için kullanılır.
/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = (config) => ({
  type: 'watch',
  name: 'LexisWatch',
  displayName: 'Lexis',
  bundleIdentifier: '.watchkitapp',
  deploymentTarget: '10.0',
  icon: '../../assets/app-icon.png',
  colors: {
    $accent: '#378ADD',
  },
  entitlements: {
    'com.apple.security.application-groups':
      config.ios.entitlements['com.apple.security.application-groups'],
  },
});
