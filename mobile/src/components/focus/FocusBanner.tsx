// src/components/focus/FocusBanner.tsx — Odadayken diğer ekranların üstünde ince yatay çubuk: kalan süre + odaya dön.
// focus ekranında gizlenir. ScreenContainer'ın en üstünde render edilir. Web: components/focus/FocusBanner.tsx.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { useLocale } from '@/i18n';
import { FOCUS_STRINGS, fillN } from '@/i18n/focusStrings';
import { useFocusSessionOptional } from '@/store/focusSession';
import { screenNameOf } from '@/lib/navParent';

const fmt = (sec: number) => {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export function FocusBanner() {
  const { locale } = useLocale();
  const pathname = usePathname();
  const f = useFocusSessionOptional();
  const t = FOCUS_STRINGS[locale] ?? FOCUS_STRINGS.en;
  if (!f || f.phase === 'lobby' || screenNameOf(pathname) === 'focus') return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#4C6FFF', paddingHorizontal: 12, paddingVertical: 8 }}>
      {f.phase === 'room' ? (
        <>
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>⏱️ {t.nav}</Text>
          <View style={{ backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
            <Text style={{ color: '#fff', fontWeight: '900', fontSize: 14, fontVariant: ['tabular-nums'] }}>{fmt(f.remaining)}</Text>
          </View>
          <Text style={{ color: '#fff', opacity: 0.85, fontSize: 11 }}>{f.myState === 'break' ? t.onBreak : t.focusing}</Text>
        </>
      ) : (
        <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13, flexShrink: 1 }} numberOfLines={1}>
          {t.doneTitle} {f.xp && f.xp > 0 ? fillN(t.doneXp, f.xp) : ''}
        </Text>
      )}
      <Pressable onPress={() => router.push('/(app)/focus' as never)} style={{ marginLeft: 'auto', backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 }}>
        <Text style={{ color: '#3A55D6', fontWeight: '800', fontSize: 12 }}>{t.backToRoom}</Text>
      </Pressable>
      {f.phase === 'done' ? (
        <Pressable onPress={f.reset} hitSlop={8}><Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>✕</Text></Pressable>
      ) : null}
    </View>
  );
}
