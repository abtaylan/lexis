// modules/lexis-auto/src/index.ts — Android Auto kataloğu için JS arayüzü (sadece Android).
import { requireNativeModule } from 'expo';

interface LexisAutoNative {
  setCatalog(json: string): Promise<boolean>;
}

let native: LexisAutoNative | null = null;
try {
  native = requireNativeModule<LexisAutoNative>('LexisAuto');
} catch {
  native = null; // web / iOS / eski build
}

export async function setCatalog(json: string): Promise<boolean> {
  return native ? native.setCatalog(json) : false;
}
