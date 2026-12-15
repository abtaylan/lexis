// src/app/(app)/lexo-stickers.tsx — "Sticker & Atölye" mağazası (15 Aralık 2026): hikâye vitrini, tür filtresi, ürün kartları.
// Paketler https://lexiswords.com/stickers/packs.json'dan gelir → yeni hikâye dosyaları uygulama güncellemesi olmadan görünür.
// Web karşılığı: web/src/app/(app)/stickers/page.tsx.
import React, { useEffect, useMemo, useState } from 'react';
import { Image, Linking, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import {
  PACKS, WALLPAPERS, STICKER_BASE_URL, KIND_EMOJI, KIND_GRAD, KIND_ORDER, loadStore, stickerT, storeT,
  type StickerItem, type StorePack,
} from '@/constants/stickerPacks';

const thumbOf = (it: StickerItem) => (it.kind === 'wallpaper' ? `${STICKER_BASE_URL}/${it.file}-thumb.jpg` : `${STICKER_BASE_URL}/${it.file}.jpg`);

function Product({ item, label, dl, width, onOpen }: { item: StickerItem; label: string; dl: string; width: number | string; onOpen: () => void }) {
  const c = useThemeColors();
  const [a, b] = KIND_GRAD[item.kind] ?? KIND_GRAD.sticker;
  return (
    <View style={{ width: width as number, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, overflow: 'hidden' }}>
      <Pressable onPress={onOpen}>
        <Image source={{ uri: thumbOf(item) }} style={{ width: '100%', aspectRatio: 3 / 4, backgroundColor: c.border }} resizeMode="cover" />
        <View style={{ position: 'absolute', left: 6, top: 6, borderRadius: 99, overflow: 'hidden' }}>
          <LinearGradient colors={[a, b]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingHorizontal: 8, paddingVertical: 3 }}>
            <Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>{KIND_EMOJI[item.kind]} {item.tag ?? ''}</Text>
          </LinearGradient>
        </View>
      </Pressable>
      <View style={{ padding: spacing.sm, gap: 6 }}>
        <Text style={{ color: c.text, fontSize: 13, fontWeight: '700' }} numberOfLines={2}>{label}</Text>
        <Pressable onPress={() => Linking.openURL(`${STICKER_BASE_URL}/${item.file}.${item.ext}`)} style={{ borderRadius: radius.md, overflow: 'hidden' }}>
          <LinearGradient colors={[a, b]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingVertical: 8, alignItems: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>⬇ {dl}</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

export default function LexoStickersScreen() {
  const { locale } = useLocale();
  const c = useThemeColors();
  const t = stickerT(locale);
  const s = storeT(locale);
  const [packs, setPacks] = useState<StorePack[]>(PACKS);
  const [walls, setWalls] = useState<StickerItem[]>(WALLPAPERS);
  const [sel, setSel] = useState<string>('all');
  const [kind, setKind] = useState<string>('all');
  const [open, setOpen] = useState<{ item: StickerItem; label: string } | null>(null);

  useEffect(() => {
    let live = true;
    loadStore(STICKER_BASE_URL).then((d) => { if (live) { setPacks(d.packs); setWalls(d.wallpapers); } });
    return () => { live = false; };
  }, []);

  const name = (p: StorePack) => (locale === 'tr' ? p.tr : p.en);
  const label = (it: StickerItem) => (it.kind === 'wallpaper' ? t.wallpaper : it.tag ? `${t[it.kind]} · ${it.tag}` : t[it.kind]);
  const totalItems = packs.reduce((n, p) => n + p.items.length, 0) + walls.length;
  const kinds = useMemo(() => {
    const cnt: Record<string, number> = {};
    packs.forEach((p) => p.items.forEach((i) => { cnt[i.kind] = (cnt[i.kind] ?? 0) + 1; }));
    return KIND_ORDER.filter((k) => cnt[k] && k !== 'wallpaper');
  }, [packs]);
  const pass = (it: StickerItem) => kind === 'all' || it.kind === kind;
  const newest = packs.find((p) => p.isNew)?.id ?? null;
  const cover = (p: StorePack) => thumbOf(p.items.find((i) => i.kind === 'sticker') ?? p.items[0]);
  const selPack = packs.find((p) => p.id === sel);

  const Grid = ({ items }: { items: StickerItem[] }) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.sm }}>
      {items.map((it) => <Product key={it.file} item={it} label={label(it)} dl={t.download} width="48%" onOpen={() => setOpen({ item: it, label: label(it) })} />)}
    </View>
  );
  const Row = ({ items }: { items: StickerItem[] }) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
      {items.map((it) => <Product key={it.file} item={it} label={label(it)} dl={t.download} width={150} onOpen={() => setOpen({ item: it, label: label(it) })} />)}
    </ScrollView>
  );

  const stories = [
    { id: 'all', title: s.all, img: null as string | null },
    ...packs.map((p) => ({ id: p.id, title: name(p), img: cover(p) })),
    ...(walls.length ? [{ id: 'wallpapers', title: t.wallpapers, img: thumbOf(walls[0]) }] : []),
  ];

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl, gap: spacing.md }}>
        <LinearGradient colors={['#0B1330', '#4C6FFF', '#EC4899']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.xl, padding: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
              <LexoLexaMascot who="lexo" pose="mutlu" size={60} />
              <LexoLexaMascot who="lexa" pose="merhaba" size={60} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#fff', fontSize: 20, fontWeight: '900' }}>{t.title}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 }}>{s.storeSub}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.sm }}>
            {[`${packs.length} ${s.stories}`, `${totalItems} ${s.items}`, `🎁 ${s.free}`].map((x) => (
              <Text key={x} style={{ color: '#fff', fontSize: 11, fontWeight: '800', backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4, overflow: 'hidden' }}>{x}</Text>
            ))}
          </View>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11, marginTop: 8 }}>🖨️ {t.tip}</Text>
        </LinearGradient>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
          {stories.map((st) => (
            <Pressable key={st.id} onPress={() => { setSel(st.id); setKind('all'); }}
              style={{ width: 96, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 2, borderColor: sel === st.id ? '#4C6FFF' : 'transparent', backgroundColor: c.surface }}>
              {st.img ? (
                <Image source={{ uri: st.img }} style={{ width: '100%', aspectRatio: 1, backgroundColor: c.border }} />
              ) : (
                <LinearGradient colors={['#4C6FFF', '#EC4899']} style={{ width: '100%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 30 }}>✨</Text></LinearGradient>
              )}
              <Text numberOfLines={2} style={{ color: c.text, fontSize: 11, fontWeight: '800', padding: 6 }}>{st.title}</Text>
              {st.id === newest && <Text style={{ position: 'absolute', right: 4, top: 4, backgroundColor: '#EF4444', color: '#fff', fontSize: 9, fontWeight: '900', borderRadius: 99, paddingHorizontal: 6, paddingVertical: 2, overflow: 'hidden' }}>{s.isNew}</Text>}
            </Pressable>
          ))}
        </ScrollView>

        {sel !== 'wallpapers' && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {['all', ...kinds].map((k) => (
              <Pressable key={k} onPress={() => setKind(k)} style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99, borderWidth: 1, borderColor: c.border, backgroundColor: kind === k ? '#4C6FFF' : c.surface }}>
                <Text style={{ color: kind === k ? '#fff' : c.text, fontSize: 12, fontWeight: '800' }}>{k === 'all' ? s.all : `${KIND_EMOJI[k]} ${t[k]}`}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {sel === 'all' && (
          <View style={{ gap: spacing.md }}>
            {packs.map((p) => {
              const items = p.items.filter(pass);
              if (!items.length) return null;
              return (
                <View key={p.id} style={{ gap: spacing.xs }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ color: c.text, fontSize: 16, fontWeight: '900', flex: 1 }} numberOfLines={1}>{name(p)}{p.id === newest ? '  🆕' : ''}</Text>
                    <Pressable onPress={() => setSel(p.id)}><Text style={{ color: '#4C6FFF', fontSize: 12, fontWeight: '800' }}>{s.seeAll} ›</Text></Pressable>
                  </View>
                  <Row items={items} />
                </View>
              );
            })}
            {(kind === 'all' || kind === 'wallpaper') && walls.length > 0 && (
              <View style={{ gap: spacing.xs }}>
                <Text style={{ color: c.text, fontSize: 16, fontWeight: '900' }}>{t.wallpapers}</Text>
                <Row items={walls} />
              </View>
            )}
          </View>
        )}
        {selPack && (
          <View style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: c.surface, borderRadius: radius.lg, padding: spacing.sm }}>
              <Image source={{ uri: cover(selPack) }} style={{ width: 56, height: 56, borderRadius: radius.md, backgroundColor: c.border }} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.text, fontSize: 17, fontWeight: '900' }}>{name(selPack)}</Text>
                <Text style={{ color: c.textMuted, fontSize: 12 }}>{selPack.items.length} {s.items}</Text>
              </View>
            </View>
            <Grid items={selPack.items.filter(pass)} />
          </View>
        )}
        {sel === 'wallpapers' && (
          <View style={{ gap: spacing.sm }}>
            <Text style={{ color: c.text, fontSize: 17, fontWeight: '900' }}>{t.wallpapers}</Text>
            <Grid items={walls} />
          </View>
        )}
      </ScrollView>

      <Modal visible={!!open} transparent animationType="fade" onRequestClose={() => setOpen(null)}>
        <Pressable onPress={() => setOpen(null)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', padding: spacing.md }}>
          {open && (
            <Pressable onPress={() => undefined} style={{ width: '100%', maxWidth: 420, backgroundColor: c.surface, borderRadius: radius.xl, padding: spacing.sm }}>
              <Image source={{ uri: thumbOf(open.item) }} style={{ width: '100%', aspectRatio: open.item.kind === 'wallpaper' ? 9 / 16 : 3 / 4, maxHeight: 460, borderRadius: radius.lg }} resizeMode="contain" />
              <Text style={{ color: c.text, fontWeight: '800', marginTop: 8 }}>{open.label}</Text>
              <Pressable onPress={() => Linking.openURL(`${STICKER_BASE_URL}/${open.item.file}.${open.item.ext}`)} style={{ backgroundColor: '#4C6FFF', borderRadius: radius.md, paddingVertical: 10, alignItems: 'center', marginTop: 8 }}>
                <Text style={{ color: '#fff', fontWeight: '900' }}>⬇ {t.download}</Text>
              </Pressable>
              <Pressable onPress={() => setOpen(null)} style={{ paddingVertical: 10, alignItems: 'center' }}><Text style={{ color: c.textMuted, fontWeight: '700' }}>{s.close}</Text></Pressable>
            </Pressable>
          )}
        </Pressable>
      </Modal>
      <BackBar fallback="/(app)/lexo-lexa-hub" />
    </ScreenContainer>
  );
}
