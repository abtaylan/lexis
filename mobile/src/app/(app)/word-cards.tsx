// src/app/(app)/word-cards.tsx — Basılabilir kelime kartları (web: (app)/word-cards/page.tsx karşılığı).
// Akış: kaynak (sistem / kendi kelimelerim) -> seviye veya durum -> aralık (90'lık dilimler)
// -> şablon -> rehber yaprağı -> PDF üret + paylaş/yazdır.
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import {
  wordCardsApi,
  type WordCardExam,
  type WordCardLevel,
  type WordCardOwnStatus,
  type WordCardSource,
  type WordCardTemplate,
} from '@/api/wordCards';
import { HARF_STRINGS } from '@/i18n/harfStrings';
import { examDisplayName } from '@/constants/examLabels';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { LexoLexaMascot as Mascot } from '@/components/LexoLexaMascot';

const CARDS_PER_SHEET = 9;
const BATCH = 90;
const NAVY = '#071C44';

const LEVEL_COLORS: Record<string, { fg: string; bg: string }> = {
  A1: { fg: '#2E9E6A', bg: '#E7F6EE' },
  A2: { fg: '#1C9A9A', bg: '#E3F5F5' },
  B1: { fg: '#378ADD', bg: '#E6F0FB' },
  B2: { fg: '#4F5BD5', bg: '#ECEEFB' },
  C1: { fg: '#7A4FD6', bg: '#F0EAFB' },
  own: { fg: '#E07A2E', bg: '#FDF0E6' },
};

const STR = {
  tr: {
    title: 'Kelime Kartları',
    sub: 'Sistemdeki ya da kendi kelimelerinden çift taraflı A4 kart yaprakları üret, yazdır ve kes.',
    source: '1. Kelime kaynağı',
    system: 'Lexis kelime havuzu',
    own: 'Kendi kelimelerim',
    level: '2. Seviye',
    levelAll: 'Tümü',
    status: '2. Kelime durumu',
    statusAll: 'Tümü',
    statusLearning: 'Öğreniyorum',
    statusLearned: 'Öğrendim',
    range: '3. Aralık',
    rangeAll: 'Hepsi',
    template: '4. Şablon',
    classic: 'Klasik',
    classicD: 'Sade, resmi görünüm',
    vivid: 'Canlı',
    vividD: 'Renkli, Lexo & Lexa’lı',
    minimal: 'Minimal',
    minimalD: 'Mürekkep dostu, sade',
    guide: 'Katlama rehberi yaprağı ekle',
    guideD: 'Kartları nasıl keseceğini ve katlayacağını anlatan ilk sayfa',
    preview: 'Önizleme',
    summary: (cards: number, sheets: number) => `${cards} kart · ${sheets} yaprak · çift taraflı A4`,
    download: 'PDF oluştur ve paylaş',
    generating: 'PDF hazırlanıyor…',
    error: 'PDF oluşturulamadı. Lütfen tekrar dene.',
    empty: 'Bu seçimde kart yok.',
    count: 'kelime',
    tips: 'İpuçları',
    tipsList: [
      'Yazıcıda “Gerçek boyut / %100” seç, sayfaya sığdırma kullanma.',
      'Çift taraflı yazdırmada “Kısa kenardan çevir” seçeneğini kullan.',
      'Kartlar kesim çizgilerinden kesilir; 9 kart bir yaprakta.',
      'Baskı yaptırmak için PDF’i matbaaya gönderebilirsin.',
    ],
  },
  en: {
    title: 'Word Cards',
    sub: 'Make double-sided A4 card sheets from the Lexis pool or your own words — print and cut.',
    source: '1. Word source',
    system: 'Lexis word pool',
    own: 'My own words',
    level: '2. Level',
    levelAll: 'All',
    status: '2. Word status',
    statusAll: 'All',
    statusLearning: 'Learning',
    statusLearned: 'Learned',
    range: '3. Range',
    rangeAll: 'All',
    template: '4. Template',
    classic: 'Classic',
    classicD: 'Clean, formal look',
    vivid: 'Vivid',
    vividD: 'Colourful with Lexo & Lexa',
    minimal: 'Minimal',
    minimalD: 'Ink-friendly, simple',
    guide: 'Add a folding guide sheet',
    guideD: 'A first page explaining how to cut and fold the cards',
    preview: 'Preview',
    summary: (cards: number, sheets: number) => `${cards} cards · ${sheets} sheets · double-sided A4`,
    download: 'Create PDF and share',
    generating: 'Preparing PDF…',
    error: 'Could not create the PDF. Please try again.',
    empty: 'No cards for this selection.',
    count: 'words',
    tips: 'Tips',
    tipsList: [
      'Choose “Actual size / 100%” when printing — do not fit to page.',
      'For double-sided printing, flip on the short edge.',
      'Cut along the cut lines; 9 cards per sheet.',
      'You can send the PDF to a print shop.',
    ],
  },
};

const LEVELS: WordCardLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'all'];

function Chip({ label, active, onPress, color }: { label: string; active: boolean; onPress: () => void; color?: string }) {
  const c = useThemeColors();
  const tint = color ?? c.primary;
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radius.md,
        borderWidth: 1.5,
        borderColor: active ? tint : c.border,
        backgroundColor: active ? tint : c.surface,
        marginRight: spacing.sm,
        marginBottom: spacing.sm,
      }}
    >
      <Text style={{ color: active ? '#fff' : c.text, fontWeight: '600', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

export default function WordCardsScreen() {
  const { locale } = useLocale();
  const s = locale === 'tr' ? STR.tr : STR.en;
  const c = useThemeColors();
  const hs = HARF_STRINGS[locale] ?? HARF_STRINGS.en;

  const [source, setSource] = useState<WordCardSource>('system');
  const [level, setLevel] = useState<WordCardLevel>('A1');
  const [status, setStatus] = useState<WordCardOwnStatus>('all');
  const [exam, setExam] = useState<WordCardExam>('all');
  const [rangeIdx, setRangeIdx] = useState(0);
  const [template, setTemplate] = useState<WordCardTemplate>('classic');
  const [guide, setGuide] = useState(true);
  const [busy, setBusy] = useState(false);

  const options = useQuery({ queryKey: ['word-cards-options'], queryFn: wordCardsApi.getOptions });
  const sample = useQuery({
    queryKey: ['word-cards-sample', source, level, status, exam],
    queryFn: () => wordCardsApi.getSample(source, level, status, exam),
  });

  const o = options.data;
  const maxCards = o?.max_cards ?? BATCH;
  const batch = Math.min(BATCH, maxCards);

  const total = useMemo(() => {
    if (!o) return 0;
    if (source === 'exam') return o.exam_counts?.[exam] ?? 0;
    if (source === 'own') return o.own_counts?.[status] ?? 0;
    return o.system_counts?.[level] ?? 0;
  }, [o, source, level, status, exam]);

  useEffect(() => { setRangeIdx(0); }, [source, level, status, exam]);

  const ranges = useMemo(() => {
    if (total <= 0) return [] as { start: number; count: number }[];
    if (total <= maxCards) return [{ start: 1, count: total }];
    const list: { start: number; count: number }[] = [];
    for (let st = 1; st <= total; st += batch) list.push({ start: st, count: Math.min(batch, total - st + 1) });
    return list;
  }, [total, maxCards, batch]);

  const sel = ranges[Math.min(rangeIdx, Math.max(ranges.length - 1, 0))];
  const sheets = sel ? Math.ceil(sel.count / CARDS_PER_SHEET) : 0;
  const previewCard = sample.data?.cards?.[0];

  const download = async () => {
    if (!sel || busy) return;
    setBusy(true);
    try {
      await wordCardsApi.downloadPdf({
        source, level, status, exam, start: sel.start, count: sel.count, template, include_guide: guide,
      });
    } catch {
      Alert.alert(s.title, s.error);
    } finally {
      setBusy(false);
    }
  };

  const section = (label: string) => (
    <Text style={{ color: c.text, fontWeight: '700', fontSize: 15, marginTop: spacing.lg, marginBottom: spacing.sm }}>{label}</Text>
  );

  const lvKey = source === 'own' ? 'own' : source === 'exam' ? 'C1' : level === 'all' ? 'B1' : level;
  const lvColor = LEVEL_COLORS[previewCard?.level && LEVEL_COLORS[previewCard.level] ? previewCard.level : lvKey] ?? LEVEL_COLORS.B1;
  const mascot: 'lexo' | 'lexa' = previewCard
    ? [...previewCard.word].reduce((a, ch) => a + (ch.codePointAt(0) ?? 0), 0) % 2 === 0 ? 'lexo' : 'lexa'
    : 'lexo';

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxl }}>
        <Text style={{ color: c.text, fontSize: 24, fontWeight: '800' }}>{s.title}</Text>
        <Text style={{ color: c.textSecondary, marginTop: spacing.xs }}>{s.sub}</Text>

        {options.isLoading ? (
          <ActivityIndicator style={{ marginTop: spacing.xl }} color={c.primary} />
        ) : (
          <>
            {section(s.source)}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              <Chip label={s.system} active={source === 'system'} onPress={() => setSource('system')} />
              <Chip label={hs.srcExam} active={source === 'exam'} onPress={() => setSource('exam')} color={LEVEL_COLORS.C1.fg} />
              <Chip label={s.own} active={source === 'own'} onPress={() => setSource('own')} color={LEVEL_COLORS.own.fg} />
            </View>

            {source === 'exam' ? (
              <>
                {section(hs.exam)}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                  {(['all', ...Object.keys(o?.exam_counts ?? {}).filter((k) => k !== 'all' && (o?.exam_counts?.[k] ?? 0) > 0)] as WordCardExam[]).map((e) => (
                    <Chip
                      key={e}
                      label={`${e === 'all' ? hs.examAll : examDisplayName(e)} (${o?.exam_counts?.[e] ?? 0})`}
                      active={exam === e}
                      onPress={() => setExam(e)}
                      color={LEVEL_COLORS.C1.fg}
                    />
                  ))}
                </View>
              </>
            ) : source === 'system' ? (
              <>
                {section(s.level)}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                  {LEVELS.map((l) => (
                    <Chip
                      key={l}
                      label={`${l === 'all' ? s.levelAll : l} (${o?.system_counts?.[l] ?? 0})`}
                      active={level === l}
                      onPress={() => setLevel(l)}
                      color={LEVEL_COLORS[l]?.fg}
                    />
                  ))}
                </View>
              </>
            ) : (
              <>
                {section(s.status)}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                  {(['all', 'learning', 'learned'] as WordCardOwnStatus[]).map((st) => (
                    <Chip
                      key={st}
                      label={`${st === 'all' ? s.statusAll : st === 'learning' ? s.statusLearning : s.statusLearned} (${o?.own_counts?.[st] ?? 0})`}
                      active={status === st}
                      onPress={() => setStatus(st)}
                      color={LEVEL_COLORS.own.fg}
                    />
                  ))}
                </View>
              </>
            )}

            {section(s.range)}
            {ranges.length === 0 ? (
              <Text style={{ color: c.textSecondary }}>{s.empty}</Text>
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {ranges.map((r, i) => (
                  <Chip
                    key={r.start}
                    label={ranges.length === 1 ? `${s.rangeAll} (${r.count})` : `${r.start}–${r.start + r.count - 1}`}
                    active={i === rangeIdx}
                    onPress={() => setRangeIdx(i)}
                  />
                ))}
              </View>
            )}

            {section(s.template)}
            {(['classic', 'vivid', 'minimal'] as WordCardTemplate[]).map((tpl) => {
              const active = template === tpl;
              return (
                <Pressable
                  key={tpl}
                  onPress={() => setTemplate(tpl)}
                  style={{
                    padding: spacing.md,
                    borderRadius: radius.md,
                    borderWidth: 1.5,
                    borderColor: active ? c.primary : c.border,
                    backgroundColor: active ? c.primarySoft : c.surface,
                    marginBottom: spacing.sm,
                  }}
                >
                  <Text style={{ color: c.text, fontWeight: '700' }}>{s[tpl]}</Text>
                  <Text style={{ color: c.textSecondary, marginTop: 2 }}>{s[`${tpl}D` as 'classicD' | 'vividD' | 'minimalD']}</Text>
                </Pressable>
              );
            })}

            <Pressable
              onPress={() => setGuide((g) => !g)}
              style={{
                flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: radius.md,
                borderWidth: 1.5, borderColor: guide ? c.primary : c.border, backgroundColor: c.surface, marginTop: spacing.xs,
              }}
            >
              <View
                style={{
                  width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: c.primary,
                  backgroundColor: guide ? c.primary : 'transparent', alignItems: 'center', justifyContent: 'center', marginRight: spacing.md,
                }}
              >
                {guide ? <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>✓</Text> : null}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.text, fontWeight: '700' }}>{s.guide}</Text>
                <Text style={{ color: c.textSecondary, marginTop: 2 }}>{s.guideD}</Text>
              </View>
            </Pressable>

            {section(s.preview)}
            <View
              style={{
                borderRadius: radius.lg, borderWidth: 1, borderColor: lvColor.fg, backgroundColor: lvColor.bg,
                padding: spacing.lg, alignItems: 'center',
              }}
            >
              {previewCard ? (
                <>
                  <Mascot who={mascot} pose="mutlu" size={72} />
                  <Text style={{ color: NAVY, fontSize: 26, fontWeight: '800', marginTop: spacing.sm }}>{previewCard.word}</Text>
                  {previewCard.word_type ? (
                    <Text style={{ color: lvColor.fg, fontWeight: '700', marginTop: 2 }}>{previewCard.word_type}</Text>
                  ) : null}
                  <Text style={{ color: NAVY, fontSize: 17, marginTop: spacing.sm }}>{previewCard.meaning}</Text>
                  {previewCard.example ? (
                    <Text style={{ color: '#4B5563', fontStyle: 'italic', marginTop: spacing.sm, textAlign: 'center' }}>
                      {previewCard.example}
                    </Text>
                  ) : null}
                </>
              ) : sample.isLoading ? (
                <ActivityIndicator color={lvColor.fg} />
              ) : (
                <Text style={{ color: NAVY }}>{s.empty}</Text>
              )}
            </View>

            {sel ? (
              <Text style={{ color: c.textSecondary, textAlign: 'center', marginTop: spacing.lg }}>
                {s.summary(sel.count, sheets)}
              </Text>
            ) : null}

            <Pressable
              onPress={download}
              disabled={!sel || busy}
              style={{
                marginTop: spacing.md, paddingVertical: spacing.lg, borderRadius: radius.lg, alignItems: 'center',
                backgroundColor: !sel || busy ? c.textMuted : c.primary, flexDirection: 'row', justifyContent: 'center',
              }}
            >
              {busy ? <ActivityIndicator color="#fff" style={{ marginRight: spacing.sm }} /> : null}
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>{busy ? s.generating : s.download}</Text>
            </Pressable>

            {section(s.tips)}
            {s.tipsList.map((tip) => (
              <Text key={tip} style={{ color: c.textSecondary, marginBottom: spacing.xs }}>• {tip}</Text>
            ))}
          </>
        )}
      </ScrollView>
      <BackBar fallback="/(app)/dashboard" />
    </ScreenContainer>
  );
}
