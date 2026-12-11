// Geri butonu — sayfa/ekran İÇİ aşamalar (12 Aralık 2026). Bkz. lib/navParent.ts.
// Bazı ekranlar (örn. Oyun: mod listesi → yön/havuz → oyun) tek bir ekran dosyası
// içinde birden çok "seviye" barındırır. Geri çubuğu önce ekranın kaydettiği
// işleyiciyi çağırır; işleyici bir üst aşamaya geçtiyse true döner, ekran
// değişmez. false dönerse (veya işleyici yoksa) bir üst EKRANA gidilir.
//
// Kullanım:
//   useScreenBack({
//     visible: stage !== 'mode',            // alt Geri çubuğu görünsün mü
//     handler: () => { if (stage==='mode') return false; setStage('mode'); return true; },
//   });
import { useEffect, useRef, useSyncExternalStore } from 'react';

type Handler = () => boolean;
let currentHandler: Handler | null = null;
let currentVisible = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((fn) => fn());

export function runBackHandler(): boolean {
  try {
    return currentHandler ? currentHandler() === true : false;
  } catch {
    return false;
  }
}

/** ScreenContainer: ekran Geri çubuğunu zorla göstermek istiyor mu? */
export function useBackVisible(): boolean {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => { subs.delete(cb); };
    },
    () => currentVisible,
    () => false,
  );
}

export function useScreenBack(opts: { handler?: Handler; visible?: boolean }) {
  const ref = useRef(opts.handler);
  useEffect(() => {
    ref.current = opts.handler;
  });
  const visible = !!opts.visible;
  useEffect(() => {
    const wrapper: Handler = () => (ref.current ? ref.current() : false);
    currentHandler = wrapper;
    return () => {
      if (currentHandler === wrapper) currentHandler = null;
      currentVisible = false;
      emit();
    };
  }, []);
  useEffect(() => {
    if (currentVisible !== visible) {
      currentVisible = visible;
      emit();
    }
  }, [visible]);
}
