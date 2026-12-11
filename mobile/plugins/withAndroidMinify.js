// mobile/plugins/withAndroidMinify.js
//
// Google Play Console uyarisi (11 Aralik 2026): "DEX kodu optimizasyonu esigin
// altinda - Kod karartma (%0)", surum 32 (1.1.1). Son tarih: Subat 2027.
//
// Cozum: Android release build'inde R8 kod kucultme/karartma (minify) ve
// kullanilmayan kaynak temizligini (shrink resources) acmak. Expo'nun
// hazir sablonu bu iki ayari android/gradle.properties icinden okur:
//   android.enableMinifyInReleaseBuilds
//   android.enableShrinkResourcesInReleaseBuilds
// Ek bagimlilik (expo-build-properties) gerekmeden dogrudan yazilir.
// Sadece Android release'i etkiler; iOS ve JS kodu degismez.

const { withGradleProperties } = require("expo/config-plugins");

function setProp(props, key, value) {
  const existing = props.find((p) => p.type === "property" && p.key === key);
  if (existing) {
    existing.value = value;
  } else {
    props.push({ type: "property", key, value });
  }
}

module.exports = function withAndroidMinify(config) {
  return withGradleProperties(config, (cfg) => {
    setProp(cfg.modResults, "android.enableMinifyInReleaseBuilds", "true");
    setProp(cfg.modResults, "android.enableShrinkResourcesInReleaseBuilds", "true");
    return cfg;
  });
};
