// src/components/stickers/ScrollRow.tsx — yatay kayan satır: çubuk yok, uçlarda ‹ › ok düğmeleri (web ScrollRow ile aynı mantık).
import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useThemeColors } from '@/hooks/useThemeColors';

export function ScrollRow({ children, gap = 12 }: { children: React.ReactNode; gap?: number }) {
  const c = useThemeColors();
  const ref = useRef<ScrollView>(null);
  const [w, setW] = useState(0);
  const [content, setContent] = useState(0);
  const [x, setX] = useState(0);
  const left = x > 4;
  const right = x + w < content - 4;
  const go = (dir: 1 | -1) => ref.current?.scrollTo({ x: Math.max(0, x + dir * w * 0.75), animated: true });
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setX(e.nativeEvent.contentOffset.x);
  const arrow = (dir: 1 | -1) => (
    <Pressable onPress={() => go(dir)} accessibilityLabel={dir > 0 ? '›' : '‹'}
      style={{ position: 'absolute', top: '50%', marginTop: -16, [dir > 0 ? 'right' : 'left']: 2, width: 32, height: 32, borderRadius: 16, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center', elevation: 3, zIndex: 5 }}>
      <Text style={{ color: c.text, fontSize: 18, fontWeight: '900', marginTop: -2 }}>{dir > 0 ? '›' : '‹'}</Text>
    </Pressable>
  );
  return (
    <View onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}>
      <ScrollView ref={ref} horizontal showsHorizontalScrollIndicator={false} scrollEventThrottle={32} onScroll={onScroll}
        onContentSizeChange={(cw) => setContent(cw)} contentContainerStyle={{ gap }}>
        {children}
      </ScrollView>
      {left && arrow(-1)}
      {right && arrow(1)}
    </View>
  );
}
