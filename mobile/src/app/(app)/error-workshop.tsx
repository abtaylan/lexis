// src/app/(app)/error-workshop.tsx — Hata Atölyesi (web: app/(app)/error-workshop/page.tsx ile aynı içerik ve akış).
// Altta Geri çubuğu ScreenContainer tarafından otomatik eklenir (lib/navParent.ts AUTO_BACK_SCREENS).
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocale } from '@/i18n';
import { isExamLocale } from '@/i18n/examSoon';
import { ComingSoon } from '@/components/exams/ComingSoon';
import { workshopApi } from '@/api/mock';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Card } from '@/components/ui/Card';

const CATS_TR: Record<string, string> = {
  vocab: 'Kelime', vocabulary: 'Kelime', grammar: 'Dil bilgisi', vocab_grammar: 'Kelime ve dil bilgisi', cloze: 'Cloze test', sentence_completion: 'Cümle tamamlama',
  translation_en_tr: 'Çeviri (Yabancı→TR)', translation_tr_en: 'Çeviri (TR→Yabancı)', reading: 'Okuduğunu anlama', dialogue: 'Diyalog tamamlama',
  close_meaning: 'Yakın anlamlı cümle', paragraph_completion: 'Paragraf tamamlama', irrelevant_sentence: 'Anlam bütünlüğünü bozan cümle',
};
const CATS_EN: Record<string, string> = {
  vocab: 'Vocabulary', vocabulary: 'Vocabulary', grammar: 'Grammar', vocab_grammar: 'Vocabulary & grammar', cloze: 'Cloze test', sentence_completion: 'Sentence completion',
  translation_en_tr: 'Translation (foreign→TR)', translation_tr_en: 'Translation (TR→foreign)', reading: 'Reading', dialogue: 'Dialogue completion',
  close_meaning: 'Closest meaning', paragraph_completion: 'Paragraph completion', irrelevant_sentence: 'Irrelevant sentence',
};
const STATUS = ['pending', 'fixed', 'repeat'] as const;
type St = (typeof STATUS)[number];
const BLUE = '#378ADD';

function Inner() {
  const { locale } = useLocale();
  const c = useThemeColors();
  const tr = locale === 'tr';
  const L = (a: string, b: string) => (tr ? a : b);
  const cats = tr ? CATS_TR : CATS_EN;
  const [lang, setLang] = useState('en');
  useEffect(() => { AsyncStorage.getItem('mock_lang').then((v) => { if (v) setLang(v); }).catch(() => undefined); }, []);
  const [status, setStatus] = useState<St>('pending');
  const [cat, setCat] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const { data: sum } = useQuery({ queryKey: ['ws-sum', lang], queryFn: () => workshopApi.summary(lang) });
  const { data: list, isLoading } = useQuery({ queryKey: ['ws-list', lang, status, cat], queryFn: () => workshopApi.list({ lang, status, category: cat, limit: 100 }) });
  const { data: det, isLoading: detLoading } = useQuery({ queryKey: ['ws-det', open], queryFn: () => workshopApi.detail(open!), enabled: !!open });

  const maxP = Math.max(1, ...(sum?.categories.map((x) => x.pending + x.fixed) ?? [1]));
  const go = (params: Record<string, string>, type = 'yds') => { setOpen(null); router.push({ pathname: '/(app)/mock', params: { type, ws: '1', lang, ...params } } as never); };
  const when = (iso: string) => new Date(iso).toLocaleDateString(tr ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short' });
  const Btn = ({ title, onPress, outline }: { title: string; onPress: () => void; outline?: boolean }) => (
    <Pressable onPress={onPress} style={{ borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: outline ? 'transparent' : BLUE, borderWidth: outline ? 1 : 0, borderColor: BLUE }}>
      <Text style={{ color: outline ? BLUE : '#fff', fontWeight: '800', fontSize: 13 }}>{title}</Text>
    </Pressable>
  );

  const kpis: [string, string | number, string][] = [
    [L('Bekleyen', 'Pending'), sum?.pending ?? '–', '#DC2626'],
    [L('Düzelen', 'Fixed'), sum?.fixed ?? '–', '#059669'],
    [L('Düzelme oranı', 'Fix rate'), sum ? `%${sum.fix_rate}` : '–', BLUE],
    [L('Seri', 'Streak'), sum ? `${sum.streak_days} ${L('gün', 'd')}` : '–', '#D97706'],
  ];

  return (
    <ScreenContainer>
      <Text style={{ color: c.text, fontSize: 22, fontWeight: '900' }}>🛠️ {L('Hata Atölyesi', 'Mistake Workshop')}</Text>
      <Text style={{ color: c.textMuted, fontSize: 13, marginTop: 4 }}>{L('Yanlış yaptığın soruları incele, nedenini anla ve doğru yapana kadar tekrar çöz.', 'Review the questions you got wrong, understand why, and retry until you get them right.')}</Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md, justifyContent: 'space-between' }}>
        {kpis.map(([l, v, col]) => (
          <Card key={l} style={{ width: '48%', padding: 12 }}>
            <Text style={{ color: c.textMuted, fontSize: 11 }}>{l}</Text>
            <Text style={{ color: col, fontSize: 22, fontWeight: '900' }}>{v}</Text>
          </Card>
        ))}
      </View>

      {sum && sum.categories.length > 0 ? (
        <Card style={{ marginTop: spacing.md }}>
          <Text style={{ color: c.text, fontWeight: '800', fontSize: 14 }}>{L('Hataların soru türüne göre dağılımı', 'Mistakes by question type')}</Text>
          {sum.categories.map((x) => (
            <Pressable key={x.category} onPress={() => setCat(cat === x.category ? null : x.category)} style={{ marginTop: 10 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: cat === x.category ? BLUE : c.text, fontWeight: '700', fontSize: 12 }}>{cats[x.category] ?? x.category}</Text>
                <Text style={{ color: c.textMuted, fontSize: 12 }}>{x.pending} / {x.fixed}</Text>
              </View>
              <View style={{ flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', backgroundColor: '#E5E7EB', marginTop: 4 }}>
                <View style={{ width: `${(x.pending / maxP) * 100}%`, backgroundColor: '#F87171' }} />
                <View style={{ width: `${(x.fixed / maxP) * 100}%`, backgroundColor: '#34D399' }} />
              </View>
            </Pressable>
          ))}
          <Text style={{ color: c.textMuted, fontSize: 10, marginTop: 6 }}>{L('Kırmızı = bekleyen, yeşil = düzelen', 'Red = pending, green = fixed')}</Text>
          {sum.suggest_category ? (
            <View style={{ marginTop: 10, padding: 12, borderRadius: 12, backgroundColor: '#EFF6FF' }}>
              <Text style={{ color: '#1E3A8A', fontSize: 13 }}>💡 <Text style={{ fontWeight: '800' }}>{cats[sum.suggest_category] ?? sum.suggest_category}</Text> {L('türünde en çok bekleyen hatan var.', 'has the most pending mistakes.')}</Text>
              <View style={{ marginTop: 8, alignSelf: 'flex-start' }}><Btn title={L('Bu türü çalış', 'Practice this type')} onPress={() => go({ status: 'pending', cat: sum.suggest_category! })} /></View>
            </View>
          ) : null}
        </Card>
      ) : null}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md }}>
        {STATUS.map((s) => (
          <Pressable key={s} onPress={() => setStatus(s)} style={{ borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: status === s ? BLUE : '#F3F4F6' }}>
            <Text style={{ color: status === s ? '#fff' : '#4B5563', fontWeight: '800', fontSize: 12 }}>
              {s === 'pending' ? L('Bekleyenler', 'Pending') : s === 'fixed' ? L('Düzelenler', 'Fixed') : L('Tekrar tekrar yanlış', 'Repeated mistakes')}
            </Text>
          </Pressable>
        ))}
        {cat ? (
          <Pressable onPress={() => setCat(null)} style={{ borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: '#FEF3C7' }}>
            <Text style={{ color: '#B45309', fontWeight: '800', fontSize: 12 }}>{cats[cat] ?? cat} ✕</Text>
          </Pressable>
        ) : null}
      </View>

      {status !== 'fixed' && (list?.total ?? 0) > 0 ? (
        <View style={{ marginTop: spacing.md }}>
          <Btn title={`▶ ${L('Bekleyenlerden 10 soru çöz', 'Solve 10 pending questions')}`} onPress={() => go({ status: status === 'repeat' ? 'repeat' : 'pending', ...(cat ? { cat } : {}) })} />
        </View>
      ) : null}

      <View style={{ marginTop: spacing.md, gap: 8 }}>
        {isLoading ? <ActivityIndicator color={BLUE} /> : !list?.items.length ? (
          <Card><Text style={{ color: c.textMuted, textAlign: 'center', fontSize: 13 }}>{status === 'pending' ? L('Bekleyen hata yok 👏 Yeni deneme çözdükçe yanlışların burada toplanır.', 'No pending mistakes 👏 They will collect here as you take mocks.') : L('Bu listede soru yok.', 'No questions here.')}</Text></Card>
        ) : list.items.map((x) => (
          <Pressable key={x.id} onPress={() => setOpen(x.id)}>
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <Text style={{ color: c.textMuted, fontSize: 11, flex: 1 }}>{x.exam_type === 'yds' ? 'YDS' : 'YÖKDİL'}{x.mock_no ? ` #${x.mock_no}` : ''} · {cats[x.category] ?? x.category}{x.position ? ` · ${L('Soru', 'Q')} ${x.position}` : ''}</Text>
                <Text style={{ fontSize: 11, fontWeight: '800', color: x.status === 'fixed' ? '#047857' : '#DC2626' }}>{x.status === 'fixed' ? L('Düzeldi', 'Fixed') : `${x.wrong_count}× ${L('yanlış', 'wrong')}`}</Text>
              </View>
              <Text numberOfLines={2} style={{ color: c.text, fontWeight: '700', fontSize: 14, marginTop: 4 }}>{x.question_text}</Text>
              <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 4 }}>{L('Son çözüm', 'Last attempt')}: {when(x.last_at)}</Text>
            </Card>
          </Pressable>
        ))}
      </View>

      <Modal visible={!!open} animationType="slide" transparent onRequestClose={() => setOpen(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }}>
          <View style={{ maxHeight: '90%', backgroundColor: c.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18 }}>
            {detLoading || !det ? <ActivityIndicator color={BLUE} style={{ margin: 30 }} /> : (
              <ScrollView>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: c.textMuted, fontSize: 11, flex: 1 }}>{det.exam_type === 'yds' ? 'YDS' : 'YÖKDİL'}{det.mock_no ? ` #${det.mock_no}` : ''} · {cats[det.category] ?? det.category}</Text>
                  <Pressable onPress={() => setOpen(null)}><Text style={{ color: c.textMuted, fontSize: 16 }}>✕</Text></Pressable>
                </View>
                {det.passage ? <Text style={{ marginTop: 8, padding: 10, borderRadius: 12, backgroundColor: '#F3F4F6', color: '#374151', fontSize: 12, lineHeight: 18 }}>{det.passage}</Text> : null}
                <Text style={{ color: c.text, fontWeight: '800', fontSize: 14, marginTop: 10, lineHeight: 21 }}>{det.question_text}</Text>
                {Object.entries(det.options).map(([k, v]) => {
                  const mine = det.history.length ? det.history[det.history.length - 1].selected : null;
                  const good = k === det.correct_option;
                  const bad = !good && k === mine;
                  return (
                    <View key={k} style={{ marginTop: 6, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: good ? '#6EE7B7' : bad ? '#FCA5A5' : '#E5E7EB', backgroundColor: good ? '#ECFDF5' : bad ? '#FEF2F2' : 'transparent' }}>
                      <Text style={{ color: c.text, fontSize: 13 }}><Text style={{ fontWeight: '900' }}>{k.toUpperCase()}) </Text>{v}</Text>
                      {good ? <Text style={{ color: '#059669', fontWeight: '800', fontSize: 11, marginTop: 2 }}>✓ {L('Doğru', 'Correct')}</Text> : null}
                      {bad ? <Text style={{ color: '#DC2626', fontWeight: '800', fontSize: 11, marginTop: 2 }}>✗ {L('Son cevabın', 'Your last answer')}</Text> : null}
                    </View>
                  );
                })}
                {det.explanation ? (
                  <View style={{ marginTop: 10, padding: 12, borderRadius: 12, backgroundColor: '#EFF6FF' }}>
                    <Text style={{ fontWeight: '800', color: '#1E3A8A' }}>{L('Neden doğru?', 'Why is it correct?')}</Text>
                    <Text style={{ color: '#1E3A8A', marginTop: 4, fontSize: 13 }}>{det.explanation}</Text>
                  </View>
                ) : null}
                <View style={{ marginTop: 10, padding: 12, borderRadius: 12, backgroundColor: '#FFFBEB' }}>
                  <Text style={{ fontWeight: '800', color: '#92400E' }}>{L('Neden yanlış yaptın?', 'Why did you miss it?')}</Text>
                  <Text style={{ color: '#92400E', marginTop: 4, fontSize: 13 }}>{det.pattern ?? L(`${det.wrong_count} kez yanlış yaptın.`, `You missed it ${det.wrong_count} time(s).`)}</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                    {det.history.map((h, i) => (
                      <Text key={i} style={{ fontSize: 11, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, overflow: 'hidden', color: h.is_correct ? '#047857' : '#DC2626', backgroundColor: h.is_correct ? '#D1FAE5' : '#FEE2E2' }}>
                        {when(h.at)} · {h.source} · {h.selected ? h.selected.toUpperCase() : L('boş', 'blank')}
                      </Text>
                    ))}
                  </View>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14, marginBottom: 8 }}>
                  <Btn title={L('Bu soruyu tekrar çöz', 'Retry this question')} onPress={() => go({ status: 'pending', ids: det.id }, det.exam_type)} />
                  <Btn outline title={L('Benzer soru getir', 'Similar questions')} onPress={() => go({ sim: det.id }, det.exam_type)} />
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

export default function ErrorWorkshopScreen() {
  const { locale } = useLocale();
  return isExamLocale(locale) ? <Inner /> : <ComingSoon name="Mistake Workshop" />;
}
