// src/app/(app)/lexo-stickers.tsx — "Sticker & Atölye" (7 Aralık 2026): Lexo & Lexa'nın 4. ana bölümü.
// Dosyalar https://lexiswords.com/stickers/ altında (web/public/stickers); indirme = tarayıcıda açılır.
import React from 'react';
import { Image, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { PACKS, WALLPAPERS, STICKER_BASE_URL, stickerT, type StickerItem } from '@/constants/stickerPacks';

function ItemCard({ item, label, dl }: { item: StickerItem; label: string; dl: string }) {
  const c = useThemeColors();
  const thumb = item.kind === 'wallpaper' ? `${STICKER_BASE_URL}/${item.file}-thumb.jpg` : `${STICKER_BASE_URL}/${item.file}.jpg`;
  return (
    <View style={{ width: '48%', borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, overflow: 'hidden', marginBottom: spacing.sm }}>
      <Image source={{ uri: thumb }} style={{ width: '100%', aspectRatio: 3 / 4, backgroundColor: c.border }} resizeMode="cover" />
      <View style={{ padding: spacing.sm, gap: 6 }}>
        <Text style={{ color: c.text, fontSize: 13, fontWeight: '700' }}>{label}</Text>
        <Pressable
          onPress={() => Linking.openURL(`${STICKER_BASE_URL}/${item.file}.${item.ext}`)}
          style={{ backgroundColor: '#378ADD', borderRadius: radius.md, paddingVertical: 8, alignItems: 'center' }}
        >
          <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>⬇ {dl}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function LexoStickersScreen() {
  const { locale } = useLocale();
  const c = useThemeColors();
  const t = stickerT(locale);
  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <View style={{ alignItems: 'center', marginBottom: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm }}>
            <LexoLexaMascot who="lexo" pose="mutlu" size={64} />
            <LexoLexaMascot who="lexa" pose="merhaba" size={64} />
          </View>
          <Text style={{ color: c.text, fontSize: 22, fontWeight: '800', marginTop: spacing.sm }}>{t.title}</Text>
          <Text style={{ color: c.textMuted, fontSize: 13, marginTop: 2 }}>{t.sub}</Text>
        </View>
        <Text style={{ color: c.textMuted, fontSize: 12, marginBottom: spacing.md }}>🖨️ {t.tip}</Text>
        {PACKS.map((p) => (
          <View key={p.id} style={{ marginBottom: spacing.md }}>
            <Text style={{ color: c.text, fontSize: 16, fontWeight: '800', marginBottom: spacing.sm }}>{locale === 'tr' ? p.tr : p.en}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              {p.items.map((it) => <ItemCard key={it.file} item={it} label={it.tag ? `${t[it.kind]} · ${it.tag}` : t[it.kind]} dl={t.download} />)}
            </View>
          </View>
        ))}
        <Text style={{ color: c.text, fontSize: 16, fontWeight: '800', marginBottom: spacing.sm }}>{t.wallpapers}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {WALLPAPERS.map((it) => <ItemCard key={it.file} item={it} label={t.wallpaper} dl={t.download} />)}
        </View>
      </ScrollView>
      <BackBar fallback="/(app)/lexo-lexa-hub" />
    </ScreenContainer>
  );
}
