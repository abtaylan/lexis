// lib/socialAuthStrings.ts — "veya" ayırıcı + Apple/Google buton metinleri.
// Merkezi lib/i18n.tsx sözlüğüne dokunmadan yerel çeviri (10 dilin hepsine
// key eklemek yerine) — exam-grammar sayfalarındaki Partial<Record<Locale,...>>
// deseniyle aynı yaklaşım (bkz. app/(app)/exam-grammar/page.tsx).
import type { Locale } from '@/lib/i18n';

export interface SocialAuthStrings {
  orDivider: string;
  appleBtn: string;
  googleBtn: string;
  socialError: string;
}

export const SOCIAL_AUTH_STRINGS: Partial<Record<Locale, SocialAuthStrings>> = {
  tr: {
    orDivider: 'veya',
    appleBtn: 'Apple ile devam et',
    googleBtn: 'Google ile devam et',
    socialError: 'Giriş başarısız. Lütfen tekrar deneyin.',
  },
  en: {
    orDivider: 'or',
    appleBtn: 'Continue with Apple',
    googleBtn: 'Continue with Google',
    socialError: 'Sign-in failed. Please try again.',
  },
  nl: {
    orDivider: 'of',
    appleBtn: 'Doorgaan met Apple',
    googleBtn: 'Doorgaan met Google',
    socialError: 'Inloggen mislukt. Probeer het opnieuw.',
  },
  ko: {
    orDivider: '또는',
    appleBtn: 'Apple로 계속하기',
    googleBtn: 'Google로 계속하기',
    socialError: '로그인에 실패했습니다. 다시 시도해 주세요.',
  },
  zh: {
    orDivider: '或',
    appleBtn: '使用 Apple 继续',
    googleBtn: '使用 Google 继续',
    socialError: '登录失败，请重试。',
  },
};
