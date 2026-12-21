// modules/lexis-watch-ios/src/index.ts — Apple Watch köprüsü JS arayüzü (sadece iOS).
import { requireNativeModule } from 'expo';

interface LexisWatchNative {
  sendDigest(json: string): Promise<boolean>;
  drainQuizResults(): Promise<string[]>;
}

let native: LexisWatchNative | null = null;
try {
  native = requireNativeModule<LexisWatchNative>('LexisWatch');
} catch {
  native = null; // web / Android / eski build
}

export async function sendDigest(json: string): Promise<boolean> {
  return native ? native.sendDigest(json) : false;
}

export async function drainQuizResults(): Promise<string[]> {
  return native ? native.drainQuizResults() : [];
}
