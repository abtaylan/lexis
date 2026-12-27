// src/widgets/nativeSupport.ts — kurulu uygulamada ilgili native parça var mı?
//
// OTA güncellemesi, bu modüllerden ÖNCE derlenmiş bir uygulamaya da ulaşabilir.
// Modül yokken kütüphaneyi yüklemek açılışta çökertir (27 Aralık 2026, 1.1.2
// test uygulaması). Bu yüzden kütüphaneyi require etmeden önce buradan sorulur;
// try/catch içinde require etmek yeterli DEĞİL.
import { requireOptionalNativeModule } from 'expo';
import { NativeModules, Platform, TurboModuleRegistry } from 'react-native';

export function hasAndroidWidget(): boolean {
  if (Platform.OS !== 'android') return false;
  return TurboModuleRegistry.get('AndroidWidget') != null || NativeModules.AndroidWidget != null;
}

export function hasBackgroundTask(): boolean {
  return (
    requireOptionalNativeModule('ExpoBackgroundTask') != null &&
    requireOptionalNativeModule('ExpoTaskManager') != null
  );
}
