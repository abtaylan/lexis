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
import { ScrollRow } from '@/components/ScrollRow';
import {
  PACKS, WALLPAPERS, STICKER_BASE_URL, KIND_EMOJI, KIND_GRAD, KIND_ORDER, STORY_GRADS, loadStore, stickerT, storeT,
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
  const [upcoming, setUpcoming] = useState(0);
  const [sel, setSel] = useState<string>('all');
  const [kind, setKind] = useState<string>('all');
  const [open, setOpen] = useState<{ item: StickerItem; label: string } | null>(null);

  useEffect(() => {
    let live = true;
    loadStore(STICKER_BASE_URL).then((d) => { if (live) { setPacks(d.packs); setWalls(d.wallpapers); setUpcoming(d.upcoming ?? 0); } });
    return () => { live = false; };
  }, []);

  const name = (p: StorePack) => (locale === 'tr' ? p.tr : p.en);
  const label = (it: StickerItem) => (it.kind === 'wallpaper' ? t.wallpaper : it.tag ? `${t[it.kind]} · ${it.tag}` : t[it.kind]);
  const ready = useMemo(() => packs.filter((p) => !p.soon && p.items.length > 0), [packs]);
  const soonPacks = useMemo(() => packs.filter((p) => p.soon || p.items.length === 0), [packs]);
  const totalItems = ready.reduce((n, p) => n + p.items.length, 0) + walls.length;
  const kinds = useMemo(() => {
    const cnt: Record<string, number> = {};
    ready.forEach((p) => p.items.forEach((i) => { cnt[i.kind] = (cnt[i.kind] ?? 0) + 1; }));
    return KIND_ORDER.filter((k) => cnt[k] && k !== 'wallpaper');
  }, [ready]);
  const pass = (it: StickerItem) => kind === 'all' || it.kind === kind;
  const newest = ready.find((p) => p.isNew)?.id ?? null;
  const selPack = packs.find((p) => p.id === sel);

  const Grid = ({ items }: { items: StickerItem[] }) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.sm }}>
      {items.map((it) => <Product key={it.file} item={it} label={label(it)} dl={t.download} width="48%" onOpen={() => setOpen({ item: it, label: label(it) })} />)}
    </View>
  );
  const Row = ({ items }: { items: StickerItem[] }) => (
    <ScrollRow gap={spacing.sm}>
      {items.map((it) => <Product key={it.file} item={it} label={label(it)} dl={t.download} width={150} onOpen={() => setOpen({ item: it, label: label(it) })} />)}
    </ScrollRow>
  );

  const stories = [
    { id: 'all', title: s.all, sub: `${ready.length} ${s.stories}`, icon: '✨', soon: false },
    ...ready.map((p) => ({ id: p.id, title: name(p), sub: `${p.items.length} ${s.items}`, icon: p.icon ?? '📖', soon: false })),
    ...soonPacks.map((p) => ({ id: p.id, title: name(p), sub: s.soon, icon: p.icon ?? '📖', soon: true })),
    ...(upcoming > 0 ? [{ id: 'more', title: '', sub: '', icon: '', soon: true }] : []),
    ...(walls.length ? [{ id: 'wallpapers', title: t.wallpapers, sub: `${walls.length} ${s.items}`, icon: '📱', soon: false }] : []),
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
            {[`${ready.length} ${s.stories}`, ...(soonPacks.length + upcoming > 0 ? [`🚀 +${soonPacks.length + upcoming} ${s.moreComing}`] : []), `${totalItems} ${s.items}`, `🎁 ${s.free}`].map((x) => (
              <Text key={x} style={{ color: '#fff', fontSize: 11, fontWeight: '800', backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4, overflow: 'hidden' }}>{x}</Text>
            ))}
          </View>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11, marginTop: 8 }}>🖨️ {t.tip}</Text>
        </LinearGradient>

        <ScrollRow gap={spacing.sm}>
          {stories.map((st, i) => {
            if (st.id === 'more') {
              return (
                <View key="more" style={{ width: 132, height: 104, borderRadius: radius.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: c.textMuted, fontSize: 22, fontWeight: '900' }}>+{upcoming}</Text>
                  <Text style={{ color: c.textMuted, fontSize: 10, fontWeight: '700', textAlign: 'center', paddingHorizontal: 6 }}>{s.moreComing}</Text>
                </View>
              );
            }
            const [g1, g2] = st.id === 'all' ? ['#4C6FFF', '#EC4899'] : st.id === 'wallpapers' ? ['#6366F1', '#EC4899'] : STORY_GRADS[i % STORY_GRADS.length];
            return (
              <Pressable key={st.id} onPress={() => { setSel(st.id); setKind('all'); }} style={{ width: 132, height: 104, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 3, borderColor: sel === st.id ? '#4C6FFF' : 'transparent', opacity: st.soon ? 0.7 : 1 }}>
                <LinearGradient colors={[g1, g2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, padding: 10 }}>
                  <Text style={{ position: 'absolute', right: -4, top: -2, fontSize: 56, opacity: 0.3 }}>{st.icon}</Text>
                  <Text style={{ fontSize: 28 }}>{st.icon}</Text>
                  <Text numberOfLines={2} style={{ color: '#fff', fontSize: 13, fontWeight: '900', marginTop: 2 }}>{st.title}</Text>
                  <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 10, fontWeight: '800' }}>{st.sub}</Text>
                  {st.id === newest && <Text style={{ position: 'absolute', right: 6, top: 6, backgroundColor: '#fff', color: '#EF4444', fontSize: 9, fontWeight: '900', borderRadius: 99, paddingHorizontal: 6, paddingVertical: 2, overflow: 'hidden' }}>{s.isNew}</Text>}
                </LinearGradient>
              </Pressable>
            );
          })}
        </ScrollRow>

        {sel !== 'wallpapers' && (
          <ScrollRow gap={8}>
            {['all', ...kinds].map((k) => (
              <Pressable key={k} onPress={() => setKind(k)} style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99, borderWidth: 1, borderColor: c.border, backgroundColor: kind === k ? '#4C6FFF' : c.surface }}>
                <Text style={{ color: kind === k ? '#fff' : c.text, fontSize: 12, fontWeight: '800' }}>{k === 'all' ? s.all : `${KIND_EMOJI[k]} ${t[k]}`}</Text>
              </Pressable>
            ))}
          </ScrollRow>
        )}

        {sel === 'all' && (
          <View style={{ gap: spacing.md }}>
            {ready.map((p) => {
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
              <View style={{ width: 56, height: 56, borderRadius: radius.md, backgroundColor: c.border, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 32 }}>{selPack.icon ?? '📖'}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.text, fontSize: 17, fontWeight: '900' }}>{name(selPack)}</Text>
                <Text style={{ color: c.textMuted, fontSize: 12 }}>{selPack.items.length ? `${selPack.items.length} ${s.items}` : s.soon}</Text>
              </View>
            </View>
            {selPack.items.length ? <Grid items={selPack.items.filter(pass)} /> : (
              <View style={{ borderWidth: 2, borderStyle: 'dashed', borderColor: c.border, borderRadius: radius.lg, padding: spacing.lg, alignItems: 'center' }}>
                <Text style={{ fontSize: 36 }}>{selPack.icon ?? '📖'}</Text>
                <Text style={{ color: c.textMuted, fontSize: 13, fontWeight: '700', textAlign: 'center', marginTop: 6 }}>{s.soonText}</Text>
              </View>
            )}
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
