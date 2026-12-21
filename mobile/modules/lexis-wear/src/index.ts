// modules/lexis-wear/src/index.ts — Wear OS köprüsü JS arayüzü (sadece Android).
import { requireNativeModule } from 'expo';

interface LexisWearNative {
  sendDigest(json: string): Promise<boolean>;
  drainQuizResults(): Promise<string[]>;
}

let native: LexisWearNative | null = null;
try {
  native = requireNativeModule<LexisWearNative>('LexisWear');
} catch {
  native = null; // web / iOS / eski build
}

export async function sendDigest(json: string): Promise<boolean> {
  return native ? native.sendDigest(json) : false;
}

export async function drainQuizResults(): Promise<string[]> {
  return native ? native.drainQuizResults() : [];
}
