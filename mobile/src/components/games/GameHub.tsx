import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { dailyIndex, gameHubT } from '@/i18n/gameHubStrings';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';

const LOGOS: Record<string, ImageSourcePropType> = {
  multiple_choice: require('../../assets/images/game-logos/coktan-secmeli.jpg'),
  typing: require('../../assets/images/game-logos/yazma.jpg'),
  listening: require('../../assets/images/game-logos/dinleme.jpg'),
  matching: require('../../assets/images/game-logos/eslestirme.jpg'),
  wordle: require('../../assets/images/game-logos/adam-asmaca.jpg'),
  lingo: require('../../assets/images/game-logos/lingo.jpg'),
  crossword: require('../../assets/images/game-logos/cengel-bulmaca.jpg'),
  harf: require('../../assets/images/game-logos/harf-cemberi.jpg'),
  word_chain: require('../../assets/images/game-logos/kelime-zinciri.jpg'),
  sentence_building: require('../../assets/images/game-logos/cumle-kurma.jpg'),
  fill_blank: require('../../assets/images/game-logos/bosluk-doldurma.jpg'),
  true_false: require('../../assets/images/game-logos/dogru-yanlis.jpg'),
  sprint: require('../../assets/images/game-logos/sprint.jpg'),
  fishing: require('../../assets/images/game-logos/olta-duellosu.jpg'),
  match: require('../../assets/images/game-logos/eslestirme-cilginligi.jpg'),
  arena: require('../../assets/images/game-logos/kelime-arenasi.jpg'),
  babel: require('../../assets/images/game-logos/babil-duellosu.jpg'),
  teamlive: require('../../assets/images/game-logos/takim-canli.jpg'),
  lava: require('../../assets/images/game-logos/lav-kacisi.jpg'),
  escape: require('../../assets/images/game-logos/kacis-odasi.jpg'),
  gold: require('../../assets/images/game-logos/altin-avi.jpg'),
  phone: require('../../assets/images/game-logos/bozuk-telefon.jpg'),
  bluff: require('../../assets/images/game-logos/kandir-beni.jpg'),
  telaffuz: require('../../assets/images/game-logos/haydi-konusalim.jpg'),
  clip: require('../../assets/images/game-logos/muzikle-ogren.jpg'),
};

export type HubCard = { key: string; title: string; desc?: string; onPress: () => void };
export type HubSection = { key: string; title: string; cards: HubCard[] };

export function GameHub({
  sections,
  locale,
  openSection,
  onOpenSection,
}: {
  sections: HubSection[];
  locale: string;
  openSection: string | null;
  onOpenSection: (key: string) => void;
}) {
  const c = useThemeColors();
  const t = gameHubT(locale);
  const opened = sections.find((s) => s.key === openSection);

  const tile = (card: HubCard, grid: boolean) => (
    <Pressable key={card.key} onPress={card.onPress} accessibilityRole="button" accessibilityLabel={card.title} style={grid ? styles.gridTile : styles.shelfTile}>
      {/* Boyutu kutu belirler: require ile gelen görsel kendi piksel yüksekliğini (aspectRatio'yu ezip) dayatır. */}
      <View style={[styles.cover, { backgroundColor: c.border }]}>
        <Image source={LOGOS[card.key]} style={styles.coverImage} resizeMode="cover" />
      </View>
      <Text style={[styles.tileTitle, { color: c.text }]} numberOfLines={2}>
        {card.title}
      </Text>
    </Pressable>
  );

  if (opened) {
    return (
      <View>
        <Text style={[styles.sectionTitle, { color: c.text, marginBottom: spacing.md }]}>{opened.title}</Text>
        <View style={styles.grid}>{opened.cards.map((card) => tile(card, true))}</View>
      </View>
    );
  }

  const all = sections.flatMap((s) => s.cards);
  const today = all[dailyIndex(all.length)];

  return (
    <View>
      <Pressable onPress={today.onPress} accessibilityRole="button" accessibilityLabel={`${t.today}: ${today.title}`} style={styles.featured}>
        <Image source={LOGOS[today.key]} style={styles.featuredImage} resizeMode="cover" />
        <LinearGradient colors={['transparent', 'rgba(10,10,30,0.9)']} style={styles.featuredShade}>
          <Text style={styles.featuredKicker}>{t.today}</Text>
          <Text style={styles.featuredTitle}>{today.title}</Text>
          {today.desc ? (
            <Text style={styles.featuredDesc} numberOfLines={2}>
              {today.desc}
            </Text>
          ) : null}
          <View style={styles.playPill}>
            <Text style={styles.playText}>{t.play} ▶</Text>
          </View>
        </LinearGradient>
      </Pressable>

      {sections.map((sec) => (
        <View key={sec.key} style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: c.text }]} numberOfLines={1}>
              {sec.title}
            </Text>
            {sec.cards.length > 2 ? (
              <Pressable onPress={() => onOpenSection(sec.key)} hitSlop={10} accessibilityRole="button">
                <Text style={[styles.allLink, { color: c.primary }]}>
                  {t.all} ({sec.cards.length})
                </Text>
              </Pressable>
            ) : null}
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.shelf} contentContainerStyle={styles.shelfContent}>
            {sec.cards.map((card) => tile(card, false))}
          </ScrollView>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  featured: { borderRadius: radius.xl, overflow: 'hidden', marginBottom: spacing.lg, height: 220, backgroundColor: '#1E1B4B' },
  featuredImage: { width: '100%', height: '100%' },
  featuredShade: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: spacing.md, paddingBottom: spacing.md, paddingTop: spacing.xxl, alignItems: 'flex-start' },
  featuredKicker: { color: '#FDE68A', fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  featuredTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', marginTop: 2 },
  featuredDesc: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 2 },
  playPill: { backgroundColor: '#FFFFFF', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6, marginTop: spacing.sm },
  playText: { color: '#2D2A6E', fontSize: 12, fontWeight: '800' },
  section: { marginBottom: spacing.lg },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, marginBottom: spacing.sm },
  sectionTitle: { fontSize: 16, fontWeight: '800', flexShrink: 1 },
  allLink: { fontSize: 13, fontWeight: '700' },
  shelf: { marginHorizontal: -spacing.lg },
  shelfContent: { paddingHorizontal: spacing.lg, gap: spacing.md },
  shelfTile: { width: 118 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridTile: { width: '48%', marginBottom: spacing.md },
  cover: { width: '100%', aspectRatio: 1, borderRadius: radius.lg, overflow: 'hidden' },
  coverImage: { width: '100%', height: '100%' },
  tileTitle: { fontSize: 13, fontWeight: '700', marginTop: 6 },
});
