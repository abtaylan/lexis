import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Linking, Modal, Pressable, RefreshControl, ScrollView, Share, StyleSheet, Switch, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Sparkles, Star, Save, X, Trash2, Plus, Check, CalendarClock,
  Flame, Zap, Coffee, Headphones, BookOpen, GraduationCap, User as UserIcon,
  Tv, RotateCcw, Search as SearchIcon, CalendarDays, Bell, CalendarPlus,
  AlertTriangle, CheckCircle2, Map as MapIcon,
} from 'lucide-react-native';
import { router } from 'expo-router';
import { useLocale, upperT } from '@/i18n';
import { scheduleApi } from '@/api/schedule';
import { examReminderApi } from '@/api/examReminders';
import type { ScheduleCreate, ScheduleItem, ScheduleTemplate, ExamReminder, ScheduleMiss } from '@/api/types';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useThemeMode } from '@/store/theme';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { Card } from '@/components/ui/Card';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { ChipSelect } from '@/components/ui/ChipSelect';
import { EmptyState } from '@/components/ui/EmptyState';
import { CalendarView } from '@/components/schedule/CalendarView';

// Pazartesi'den başlayan görüntüleme sırası — day_of_week 0=Pazar..6=Cumartesi
// (bkz. web/src/lib/scheduleTemplates.ts yorumu ve backend study_schedule şeması).
const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

// ── Hazır program şablonları — web'deki app/(app)/schedule/page.tsx'teki
// TEMPLATES/TASK_LINKS ile birebir aynı veri (aktivite adları kasıtlı olarak
// çevrilmiyor, bkz. web'deki yorum: i18n sistemine dahil değiller). ──
const TASK_LINKS: Record<string, string> = {
  'Teknik Makale': 'https://medium.com/tag/english-learning',
  'Haber Okuma': 'https://www.bbc.co.uk/learningenglish',
  'LingoClip': 'https://lingoclip.com/',
  'Video Analizi': 'https://www.youtube.com/@TEDEd',
  'Genel Tekrar': 'https://quizlet.com/',
  'Kelime Tekrarı': '',
  'Dizi/Film': 'https://www.netflix.com/',
  'Podcast': 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english',
  'WordBox English': '',
  'News in Levels': 'https://www.newsinlevels.com/',
  'More to Read': '',
  'Max and Mia Podcast': 'https://learnenglish.britishcouncil.org/general-english/audio-series/max-and-mia',
  'YÖKDİL Sözlük Kitabı': '',
  'Voice of America': 'https://learningenglish.voanews.com/',
  "Luke's English Podcast": 'https://teacherluke.co.uk/',
  // Aşama 6: "YDS'den Nasıl 96 Aldım?" videosundaki tavsiyelere göre
  // hazırlanan taktik sınav şablonu (bkz. TEMPLATES altındaki 'ydstaktik').
  'Çıkmış Soru Analizi': '',
  'Taktik Kaynak Kitap': '',
};

function link(activity: string): string {
  return TASK_LINKS[activity] ?? '';
}

// 27 Eylül 2026 — "Sıralama - Çalışma Programı - Profil sayfalarını yapalım"
// isteğiyle her aktivite satırına anlamlı bir ikon eklendi (kullanıcı serbest
// metin de girebildiği için TASK_LINKS anahtarlarına değil, anahtar kelime
// eşleşmesine dayanıyor — Kelimeler sayfasındaki renkli vurgu-çubuğu deseninin
// bu ekrandaki karşılığı). Eşleşme yoksa BookOpen'a düşer.
function activityIcon(activity: string): React.ComponentType<{ color?: string; size?: number }> {
  const a = activity.toLowerCase();
  if (a.includes('podcast') || a.includes('voa') || a.includes('luke')) return Headphones;
  if (a.includes('video') || a.includes('dizi') || a.includes('film') || a.includes('ted')) return Tv;
  if (a.includes('kelime') || a.includes('tekrar')) return RotateCcw;
  if (a.includes('soru') || a.includes('analiz')) return SearchIcon;
  if (a.includes('sınav') || a.includes('yökdil') || a.includes('yds')) return GraduationCap;
  return BookOpen;
}

interface Template {
  id: string;
  name: string;
  desc: string;
  IconComp: React.ComponentType<{ color?: string; size?: number }>;
  accent: string;
  items: ScheduleCreate[];
}

// 25 Eylül 2026 -- Bento Modern/Gamified canvas'ı canlıya alınırken bulunan
// gerçek bug: bu 7 şablon rengi (TEMPLATES[].accent) hep açık temaya göre
// ayarlanmış koyu/doygun tonlardı (badge arka planı %10 opaklıkla bu rengi
// kullanıyor) -- koyu temada koyu kart üzerine %10 opaklıkla bindirilince
// neredeyse görünmez oluyorlardı. Her şablon için koyu temada daha canlı/
// açık bir eşleniği eklendi (constants/theme.ts'teki dark palet mantığıyla
// aynı desen: aynı renk ailesi, daha yüksek parlaklık).
const DARK_ACCENTS: Record<string, string> = {
  yogun: '#F0B549',
  orta: '#4E9CEE',
  hafif: '#7BC24B',
  podcast: '#F0935B',
  okuma: '#34D399',
  yokdil: '#A78BFA',
  ydstaktik: '#FB923C',
};

const TEMPLATES: Template[] = [
  {
    id: 'yogun',
    name: 'Yoğun',
    desc: 'Her gün, sabah + akşam · ~hızlı ilerleme',
    IconComp: Flame,
    accent: '#854F0B',
    items: [
      { day_of_week: 1, time_slot: '08:00', activity: 'Teknik Makale', duration_min: 30, link_url: link('Teknik Makale') },
      { day_of_week: 1, time_slot: '20:00', activity: 'LingoClip', duration_min: 20, link_url: link('LingoClip') },
      { day_of_week: 2, time_slot: '08:00', activity: 'Haber Okuma', duration_min: 30, link_url: link('Haber Okuma') },
      { day_of_week: 2, time_slot: '20:00', activity: 'Video Analizi', duration_min: 25, link_url: link('Video Analizi') },
      { day_of_week: 3, time_slot: '08:00', activity: 'Teknik Makale', duration_min: 30, link_url: link('Teknik Makale') },
      { day_of_week: 3, time_slot: '20:00', activity: 'Podcast', duration_min: 20, link_url: link('Podcast') },
      { day_of_week: 4, time_slot: '08:00', activity: 'Haber Okuma', duration_min: 30, link_url: link('Haber Okuma') },
      { day_of_week: 4, time_slot: '20:00', activity: 'Video Analizi', duration_min: 25, link_url: link('Video Analizi') },
      { day_of_week: 5, time_slot: '08:00', activity: 'Teknik Makale', duration_min: 30, link_url: link('Teknik Makale') },
      { day_of_week: 5, time_slot: '20:00', activity: 'LingoClip', duration_min: 20, link_url: link('LingoClip') },
      { day_of_week: 6, time_slot: '10:00', activity: 'Dizi/Film', duration_min: 45, link_url: link('Dizi/Film') },
      { day_of_week: 0, time_slot: '10:00', activity: 'Genel Tekrar', duration_min: 45, link_url: link('Genel Tekrar') },
    ],
  },
  {
    id: 'orta',
    name: 'Dengeli',
    desc: 'Hafta içi günde 1 oturum · sürdürülebilir',
    IconComp: Zap,
    accent: '#185FA5',
    items: [
      { day_of_week: 1, time_slot: '19:00', activity: 'Teknik Makale', duration_min: 30, link_url: link('Teknik Makale') },
      { day_of_week: 2, time_slot: '19:00', activity: 'Haber Okuma', duration_min: 30, link_url: link('Haber Okuma') },
      { day_of_week: 3, time_slot: '19:00', activity: 'Video Analizi', duration_min: 25, link_url: link('Video Analizi') },
      { day_of_week: 4, time_slot: '19:00', activity: 'LingoClip', duration_min: 20, link_url: link('LingoClip') },
      { day_of_week: 5, time_slot: '19:00', activity: 'Genel Tekrar', duration_min: 30, link_url: link('Genel Tekrar') },
    ],
  },
  {
    id: 'hafif',
    name: 'Hafif',
    desc: 'Haftada 3 gün · yoğun programa alternatif',
    IconComp: Coffee,
    accent: '#3B6D11',
    items: [
      { day_of_week: 1, time_slot: '20:00', activity: 'Kelime Tekrarı', duration_min: 20, link_url: '' },
      { day_of_week: 3, time_slot: '20:00', activity: 'Video Analizi', duration_min: 25, link_url: link('Video Analizi') },
      { day_of_week: 6, time_slot: '11:00', activity: 'Genel Tekrar', duration_min: 40, link_url: link('Genel Tekrar') },
    ],
  },
  {
    id: 'podcast',
    name: 'Podcast Ağırlıklı',
    desc: 'Dinleme becerisine odaklı · haftada 4 oturum',
    IconComp: Headphones,
    accent: '#B7451B',
    items: [
      { day_of_week: 1, time_slot: '20:00', activity: 'Voice of America', duration_min: 20, link_url: link('Voice of America') },
      { day_of_week: 2, time_slot: '20:00', activity: "Luke's English Podcast", duration_min: 30, link_url: link("Luke's English Podcast") },
      { day_of_week: 4, time_slot: '20:00', activity: 'Max and Mia Podcast', duration_min: 15, link_url: link('Max and Mia Podcast') },
      { day_of_week: 6, time_slot: '11:00', activity: 'LingoClip', duration_min: 20, link_url: link('LingoClip') },
    ],
  },
  {
    id: 'okuma',
    name: 'Okuma Ağırlıklı',
    desc: 'Okuma-kelime dağarcığı odaklı · haftada 4 oturum',
    IconComp: BookOpen,
    accent: '#0F6E56',
    items: [
      { day_of_week: 1, time_slot: '19:30', activity: 'News in Levels', duration_min: 20, link_url: link('News in Levels') },
      { day_of_week: 3, time_slot: '19:30', activity: 'More to Read', duration_min: 25, link_url: link('More to Read') },
      { day_of_week: 5, time_slot: '19:30', activity: 'Teknik Makale', duration_min: 25, link_url: link('Teknik Makale') },
      { day_of_week: 0, time_slot: '11:00', activity: 'WordBox English', duration_min: 20, link_url: link('WordBox English') },
    ],
  },
  {
    id: 'yokdil',
    name: 'YÖKDİL Hazırlık',
    desc: 'Sınav odaklı · yoğun kelime + okuma',
    IconComp: GraduationCap,
    accent: '#6D1B7B',
    items: [
      { day_of_week: 1, time_slot: '08:00', activity: 'YÖKDİL Sözlük Kitabı', duration_min: 30, link_url: link('YÖKDİL Sözlük Kitabı') },
      { day_of_week: 2, time_slot: '08:00', activity: 'Teknik Makale', duration_min: 25, link_url: link('Teknik Makale') },
      { day_of_week: 3, time_slot: '08:00', activity: 'YÖKDİL Sözlük Kitabı', duration_min: 30, link_url: link('YÖKDİL Sözlük Kitabı') },
      { day_of_week: 4, time_slot: '08:00', activity: 'News in Levels', duration_min: 20, link_url: link('News in Levels') },
      { day_of_week: 5, time_slot: '08:00', activity: 'YÖKDİL Sözlük Kitabı', duration_min: 30, link_url: link('YÖKDİL Sözlük Kitabı') },
      { day_of_week: 6, time_slot: '10:00', activity: 'Genel Tekrar', duration_min: 45, link_url: link('Genel Tekrar') },
    ],
  },
  {
    id: 'ydstaktik',
    name: 'Sınav Taktiği (YDS/YÖKDİL)',
    desc: 'Çıkmış soru analizi + düzenli okuma · video tavsiyesi',
    IconComp: GraduationCap,
    accent: '#9A3412',
    items: [
      { day_of_week: 1, time_slot: '08:00', activity: 'Taktik Kaynak Kitap', duration_min: 30, link_url: link('Taktik Kaynak Kitap') },
      { day_of_week: 1, time_slot: '20:00', activity: 'Kelime Tekrarı', duration_min: 20, link_url: '' },
      { day_of_week: 2, time_slot: '08:00', activity: 'Çıkmış Soru Analizi', duration_min: 40, link_url: link('Çıkmış Soru Analizi') },
      { day_of_week: 3, time_slot: '08:00', activity: 'Haber Okuma', duration_min: 30, link_url: link('Haber Okuma') },
      { day_of_week: 3, time_slot: '20:00', activity: 'Kelime Tekrarı', duration_min: 20, link_url: '' },
      { day_of_week: 4, time_slot: '08:00', activity: 'Çıkmış Soru Analizi', duration_min: 40, link_url: link('Çıkmış Soru Analizi') },
      { day_of_week: 5, time_slot: '08:00', activity: 'Video Analizi', duration_min: 25, link_url: link('Video Analizi') },
      { day_of_week: 6, time_slot: '10:00', activity: 'Genel Tekrar', duration_min: 60, link_url: link('Genel Tekrar') },
      { day_of_week: 0, time_slot: '11:00', activity: 'Kelime Tekrarı', duration_min: 20, link_url: '' },
    ],
  },
];

// KULLANICI İSTEĞİ (8 Eylül 2026): "sınav hatırlatıcısı ekleyelim mobil
// uygulama ve web uygulama sayfasına (tüm yabancı dil sınavları için
// olmalı)". ÖSYM sınav takvimi zamanla değişebildiği için tarihleri burada
// SABİT KOD OLARAK TUTMUYORUZ — kullanıcı kendi başvurduğu sınavın tarihini
// giriyor, biz sadece ÖSYM'nin resmi takvim sayfasına bağlantı veriyoruz.
// Native bir tarih seçici (DateTimePicker) proje bağımlılıklarında henüz
// yok — yeni bir native modül eklemek yeni bir native build gerektirir,
// bu yüzden bilinçli olarak basit metin girişi (YYYY-AA-GG) kullanıldı.
function daysUntilExam(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function MissedThisWeekCard() {
  const c = useThemeColors();
  const qc = useQueryClient();

  const { data: missed, isLoading } = useQuery({
    queryKey: ['schedule-missed'],
    queryFn: scheduleApi.getMissed,
  });

  const resolveMutation = useMutation({
    mutationFn: (id: string) => scheduleApi.resolveMissed(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['schedule-missed'] }),
  });

  if (isLoading || !missed || missed.length === 0) return null;

  return (
    <Card style={{ marginBottom: spacing.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm }}>
        <View style={{ width: 34, height: 34, borderRadius: radius.md, backgroundColor: c.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
          <AlertTriangle color={c.danger} size={18} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontSize: 14, fontWeight: '700' }}>Bu Hafta Kaçırdıkların</Text>
          <Text style={{ color: c.textMuted, fontSize: 11 }}>Tamamladığında işaretle, yoksa haftalık genel tekrar gününe telafi olarak ekle</Text>
        </View>
      </View>
      <View style={{ gap: spacing.xs }}>
        {missed.map((m: ScheduleMiss) => (
          <View
            key={m.id}
            style={{
              flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm,
              backgroundColor: c.dangerSoft, borderRadius: radius.md, paddingVertical: spacing.xs + 2, paddingHorizontal: spacing.sm,
            }}
          >
            <Text style={{ color: c.danger, fontWeight: '600', fontSize: 12, flex: 1 }}>{m.activity_snapshot}</Text>
            <Pressable
              onPress={() => resolveMutation.mutate(m.id)}
              disabled={resolveMutation.isPending}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFFFFF', borderRadius: radius.sm, paddingVertical: 6, paddingHorizontal: 8 }}
            >
              <CheckCircle2 color={c.danger} size={13} />
              <Text style={{ color: c.danger, fontSize: 11, fontWeight: '700' }}>Tamamladım</Text>
            </Pressable>
          </View>
        ))}
      </View>
    </Card>
  );
}

function ExamRemindersCard() {
  const c = useThemeColors();
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [dateVal, setDateVal] = useState('');
  const [error, setError] = useState('');

  const { data: exams, isLoading } = useQuery({
    queryKey: ['exam-reminders'],
    queryFn: examReminderApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: examReminderApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['exam-reminders'] });
      setName(''); setDateVal(''); setShowAdd(false); setError('');
    },
    onError: () => setError('Sınav hatırlatıcısı eklenemedi. Tarihi YYYY-AA-GG biçiminde girdiğinden emin ol.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => examReminderApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['exam-reminders'] }),
  });

  const handleAdd = () => {
    if (!name.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(dateVal)) {
      setError('Sınav adı ve tarihi (YYYY-AA-GG) gerekli.');
      return;
    }
    createMutation.mutate({ exam_name: name.trim(), exam_date: dateVal });
  };

  return (
    <Card style={{ marginBottom: spacing.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 }}>
          <View style={{ width: 34, height: 34, borderRadius: radius.md, backgroundColor: c.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
            <CalendarClock color={c.danger} size={18} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.text, fontSize: 14, fontWeight: '700' }}>Sınav Hatırlatıcıları</Text>
            <Text style={{ color: c.textMuted, fontSize: 11 }}>YDS, YÖKDİL, TOEFL, IELTS — herhangi bir sınav</Text>
          </View>
        </View>
        <Pressable onPress={() => setShowAdd((s) => !s)} style={[styles.pillBtn, { backgroundColor: c.dangerSoft }]}>
          <Plus color={c.danger} size={14} />
          <Text style={{ color: c.danger, fontWeight: '700', fontSize: 12 }}>Ekle</Text>
        </Pressable>
      </View>

      <Pressable onPress={() => Linking.openURL('https://www.osym.gov.tr')}>
        <Text style={{ color: c.textMuted, fontSize: 11, textDecorationLine: 'underline', marginBottom: spacing.sm }}>
          ÖSYM sınav takvimini görüntüle ↗
        </Text>
      </Pressable>

      {showAdd && (
        <View style={{ marginBottom: spacing.sm, gap: spacing.xs }}>
          <TextField placeholder="Sınav adı (Örn. YDS, YÖKDİL, TOEFL)" value={name} onChangeText={setName} />
          <TextField placeholder="Sınav tarihi (YYYY-AA-GG)" value={dateVal} onChangeText={setDateVal} keyboardType="numbers-and-punctuation" />
          {!!error && <Text style={{ color: c.danger, fontSize: 11 }}>{error}</Text>}
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <View style={{ flex: 1 }}>
              <Button title={createMutation.isPending ? '...' : 'Kaydet'} onPress={handleAdd} loading={createMutation.isPending} />
            </View>
            <Pressable onPress={() => { setShowAdd(false); setError(''); }} style={{ paddingHorizontal: spacing.md, justifyContent: 'center' }}>
              <Text style={{ color: c.textMuted, fontSize: 13 }}>Vazgeç</Text>
            </Pressable>
          </View>
        </View>
      )}

      {isLoading ? (
        <Text style={{ color: c.textMuted, fontSize: 12 }}>Yükleniyor…</Text>
      ) : !exams || exams.length === 0 ? (
        <Text style={{ color: c.textMuted, fontSize: 12 }}>
          Henüz eklenmiş bir sınav yok. Sınav tarihini eklersen 30/14/7/3/1 gün kala ve sınav günü hatırlatma alırsın.
        </Text>
      ) : (
        <View style={{ gap: spacing.xs }}>
          {exams.map((exam: ExamReminder) => {
            const days = daysUntilExam(exam.exam_date);
            const urgent = days <= 7;
            return (
              <View
                key={exam.id}
                style={{
                  flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                  backgroundColor: urgent ? c.dangerSoft : 'transparent',
                  borderWidth: urgent ? 0 : 1, borderColor: c.border, borderRadius: radius.md,
                  paddingVertical: spacing.xs + 2, paddingHorizontal: spacing.sm,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flex: 1 }}>
                  <Text style={{ color: urgent ? c.danger : c.text, fontWeight: '700', fontSize: 12 }}>{exam.exam_name}</Text>
                  <Text style={{ color: c.textMuted, fontSize: 11 }}>{exam.exam_date.split('-').reverse().join('.')}</Text>
                  <Text style={{ color: urgent ? c.danger : c.textSecondary, fontSize: 11, fontWeight: '600' }}>
                    {days > 0 ? `${days} gün kaldı` : days === 0 ? 'Bugün!' : 'Geçti'}
                  </Text>
                </View>
                <Pressable onPress={() => deleteMutation.mutate(exam.id)} hitSlop={6}>
                  <X color={c.textMuted} size={14} />
                </Pressable>
              </View>
            );
          })}
        </View>
      )}
    </Card>
  );
}

export default function ScheduleScreen() {
  const { t } = useLocale();
  const c = useThemeColors();
  const qc = useQueryClient();

  // Kullanıcı isteği (3 Kasım 2026): "burada sadece seçtiğim çalışma
  // programımın ilerleme yüzde grafiğini görmeliyim" -- Seviye/XP ve
  // Hedefine Giden Yol kartları Dashboard'da zaten var, burada SADECE bu
  // ekranın kendi haftalık programının ilerleme yüzdesi gösteriliyor
  // (bkz. backend schedule.py::get_schedule progress bloğu).
  const { data: progress } = useQuery({
    queryKey: ['schedule-progress'],
    queryFn: scheduleApi.getProgress,
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  // 15 Ekim 2026 kullanıcı isteği: mevcut gün listesine EK olarak
  // (yıllık/aylık/haftalık) takvim gösterimi.
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [saveTemplateOpen, setSaveTemplateOpen] = useState(false);

  const { data: items, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['schedule'],
    queryFn: scheduleApi.getAll,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) => scheduleApi.update(id, { is_active }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['schedule'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => scheduleApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['schedule'] }),
  });

  // Kaçırılan gün/etkinlik takibi (15 Ekim 2026 kullanıcı isteği) — bkz.
  // MissedThisWeekCard ve backend POST /schedule/missed.
  const markMissedMutation = useMutation({
    mutationFn: (id: string) => scheduleApi.markMissed(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['schedule-missed'] }),
  });

  // 9 Ekim 2026 -- "calisma programi telefon takvimine entegre olsun" istegi,
  // inline hatirlatma (push/e-posta -- bkz. backend send_schedule_reminders.py,
  // uzun suredir var ama mobilde secici hic gosterilmiyordu) ile ayni PATCH'i
  // kullaniyor; web'deki handleReminderChange ile birebir ayni mantik.
  const reminderMutation = useMutation({
    mutationFn: ({ id, value }: { id: string; value: string }) =>
      value ? scheduleApi.update(id, { reminder_lead: value as ScheduleItem['reminder_lead'] }) : scheduleApi.update(id, { clear_reminder: true }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['schedule'] }),
  });

  const openReminderPicker = (item: ScheduleItem) => {
    Alert.alert(t('reminderLabel'), item.activity, [
      { text: t('reminderNone'), onPress: () => reminderMutation.mutate({ id: item.id, value: '' }) },
      { text: t('reminder15Min'), onPress: () => reminderMutation.mutate({ id: item.id, value: '15min' }) },
      { text: t('reminder1Hour'), onPress: () => reminderMutation.mutate({ id: item.id, value: '1hour' }) },
      { text: t('reminderDayStart'), onPress: () => reminderMutation.mutate({ id: item.id, value: 'day_start' }) },
      { text: t('cancelBtn'), style: 'cancel' },
    ]);
  };

  // Gercek Google/Apple Calendar OAuth yerine webcal/ics "URL ile abone ol"
  // yöntemi (bkz. backend/app/api/routes/schedule.py basindaki yorum) --
  // hicbir native izin/EAS rebuild gerektirmiyor. iOS genelde webcal:// linkini
  // doğrudan Takvim uygulamasina acar; bu basarisiz olursa (ör. Android'de çoğu
  // zaman webcal: semasi kayitli degil) https linki paylasim menüsüne düşürülüyor
  // ki kullanici masaüstü Google Calendar'da "URL ile ekle"ye yapıştırabilsin.
  const calendarMutation = useMutation({
    mutationFn: () => scheduleApi.getCalendarFeed(),
    onSuccess: async ({ feed_url, webcal_url }) => {
      try {
        const canOpen = await Linking.canOpenURL(webcal_url);
        if (canOpen) {
          await Linking.openURL(webcal_url);
          return;
        }
      } catch {
        // devam, asagidaki paylasim yedegine dus
      }
      Alert.alert(t('calendarSyncBtn'), t('calendarSyncHelp'));
      Share.share({ message: feed_url }).catch(() => {});
    },
    onError: () => Alert.alert(t('calendarSyncBtn'), t('calendarSyncError')),
  });

  const applyTemplateMutation = useMutation({
    mutationFn: async ({ templateItems, replace }: { templateItems: ScheduleCreate[]; replace: boolean }) => {
      if (replace && items && items.length > 0) {
        await Promise.all(items.map((it) => scheduleApi.delete(it.id).catch(() => {})));
      }
      for (const it of templateItems) {
        // BUG FIX (14 Ekim 2026, kullanici bildirimi -- "calisma programi ekli
        // oldugu halde neden bildirim gelmiyor"): hazir sablonlardaki
        // (TEMPLATES) maddeler reminder_lead alanini hic icermiyordu, bu
        // yuzden "Sablon Uygula" ile eklenen programlar backend'deki
        // send_schedule_reminders.py cron'u tarafindan SESSIZCE atlaniyordu
        // (o script sadece reminder_lead IS NOT NULL olan satirlari isliyor).
        // Artik sablonda ayrica belirtilmemisse varsayilan olarak 1 saat
        // once hatirlatma ayarlaniyor.
        await scheduleApi.create({ ...it, reminder_lead: it.reminder_lead ?? '1hour' }).catch(() => {});
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['schedule'] }),
  });

  const weekdays = t('weekdayLabels').split(',');
  const todayDow = new Date().getDay(); // 0=Pazar..6=Cumartesi, backend ile aynı kural

  // Verilen gün indeksinin (0=Pazar..6=Cumartesi) İÇİNDE BULUNULAN HAFTADAKİ
  // gerçek takvim tarihini döner — 15 Ekim 2026 kullanıcı isteği: sadece
  // bugünün değil, her günün etiketinde o günün tarihi görünsün ("hangi
  // tarihte ne çalıştık, neyi çalışmadık görelim").
  const fmtDayDate = (dayIdx: number): string => {
    const now = new Date();
    const sunday = new Date(now);
    sunday.setDate(now.getDate() - now.getDay());
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + dayIdx);
    return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
  };

  // 15 Ekim 2026 kullanıcı geri bildirimi -- "bugün başlangıç olduğu için
  // bugünden önceki günler burada boş liste olmalı": study_schedule haftalık
  // TEKRARLI bir şablon olduğundan (gerçek tarihi yok), bir gün kutusunun
  // GERÇEK tarihini programın GERÇEK başlangıç tarihiyle (program_start_date)
  // karşılaştırıyoruz -- "bugünden önce" değil "program başlamadan önce"
  // (yoksa bu mantık her hafta geçmiş günleri yanlışlıkla boşaltırdı).
  const programStartDate = (items ?? []).find((it) => it.program_start_date)?.program_start_date ?? null;

  const isBeforeProgramStart = (dayIdx: number): boolean => {
    if (!programStartDate) return false;
    const now = new Date();
    const sunday = new Date(now);
    sunday.setDate(now.getDate() - now.getDay());
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + dayIdx);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return iso < programStartDate;
  };

  const grouped = useMemo(() => {
    const map = new Map<number, ScheduleItem[]>();
    for (const it of items ?? []) {
      if (isBeforeProgramStart(it.day_of_week)) continue;
      const arr = map.get(it.day_of_week) ?? [];
      arr.push(it);
      map.set(it.day_of_week, arr);
    }
    for (const arr of map.values()) arr.sort((a, b) => a.time_slot.localeCompare(b.time_slot));
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, programStartDate]);

  const totalItems = (items ?? []).filter((it) => it.is_active !== false).length;
  const activeDays = Array.from(grouped.values()).filter((arr) => arr.length > 0).length;
  const hasItems = !!items && items.length > 0;

  return (
    <ScreenContainer scroll={false} padded={false}>
      <ScreenNavBar />

      {/* 27 Eylül 2026 — Kelimeler ve Sıralama sayfalarındaki gradient hero
          panel deseni buraya da taşındı: başlık + aktif gün/aktivite özeti +
          cam görünümlü aksiyon çipleri (Şablon Kaydet/Şablonlar/Ekle). */}
      <LinearGradient colors={[c.primary, c.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.heroIconWrap}>
            <CalendarDays color="#FFFFFF" size={20} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>{t('scheduleTitle')}</Text>
            {hasItems ? (
              <Text style={styles.heroSubtitle}>
                {t('activeDaysStatsTpl', { days: String(activeDays), items: String(totalItems) })}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.actionsRow}>
          {hasItems && (
            <Pressable onPress={() => setSaveTemplateOpen(true)} style={styles.pillBtnGhost}>
              <Save color="#FFFFFF" size={13} />
              <Text style={styles.pillBtnGhostText}>{t('saveAsTemplateBtn')}</Text>
            </Pressable>
          )}
          <Pressable onPress={() => setTemplatesOpen(true)} style={styles.pillBtnGhost}>
            <Sparkles color="#FFFFFF" size={13} />
            <Text style={styles.pillBtnGhostText}>{t('templatesBtn')}</Text>
          </Pressable>
          {hasItems && (
            <Pressable onPress={() => setViewMode((m) => (m === 'list' ? 'calendar' : 'list'))} style={styles.pillBtnGhost}>
              <CalendarDays color="#FFFFFF" size={13} />
              <Text style={styles.pillBtnGhostText}>{viewMode === 'list' ? 'Takvim' : 'Liste'}</Text>
            </Pressable>
          )}
          <Pressable onPress={() => router.push('/roadmap' as any)} style={styles.pillBtnGhost}>
            <MapIcon color="#FFFFFF" size={13} />
            <Text style={styles.pillBtnGhostText}>Program Haritası</Text>
          </Pressable>
          {hasItems && (
            <Pressable onPress={() => calendarMutation.mutate()} style={styles.pillBtnGhost} disabled={calendarMutation.isPending}>
              <CalendarPlus color="#FFFFFF" size={13} />
              <Text style={styles.pillBtnGhostText}>{t('calendarSyncBtn')}</Text>
            </Pressable>
          )}
          <Pressable onPress={() => setModalOpen(true)} style={styles.pillBtnSolid}>
            <Plus color={c.primary} size={13} />
            <Text style={[styles.pillBtnSolidText, { color: c.primary }]}>{t('addActivityBtn')}</Text>
          </Pressable>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Kullanıcı isteği (3 Kasım 2026): "burada sadece seçtiğim çalışma
            programımın ilerleme yüzde grafiğini görmeliyim" -- roadmap.tsx'teki
            "Program İlerlemesi" kartıyla AYNI görsel dil, bu ekranın kendi
            haftalık programı için. */}
        {!!progress && progress.total_days > 0 && (
          <Card style={{ marginBottom: spacing.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.text, fontWeight: '700', fontSize: 14 }}>Çalışma Programı İlerlemesi</Text>
                <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2 }}>
                  {progress.done_days}/{progress.total_days} gün tamamlandı
                </Text>
              </View>
              <Text style={{ fontSize: 18, fontWeight: '800', color: progress.percent >= 100 ? c.success : c.primary }}>
                %{progress.percent}
              </Text>
            </View>
            <View style={{ marginTop: spacing.sm, height: 8, borderRadius: 999, backgroundColor: c.border, overflow: 'hidden' }}>
              <View
                style={{
                  height: '100%',
                  width: `${Math.min(100, progress.percent)}%`,
                  borderRadius: 999,
                  backgroundColor: progress.percent >= 100 ? c.success : c.primary,
                }}
              />
            </View>
          </Card>
        )}

        <ExamRemindersCard />
        <MissedThisWeekCard />

        {!isLoading && !hasItems && (
          <View>
            <EmptyState title={t('noScheduleYet')} subtitle={t('noScheduleYetSub')} />
            <View style={[styles.actionsRowCentered]}>
              <Pressable onPress={() => setTemplatesOpen(true)} style={[styles.pillBtn, { backgroundColor: c.accent }]}>
                <Sparkles color="#fff" size={14} />
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>{t('chooseTemplateBtn')}</Text>
              </Pressable>
              <Pressable onPress={() => setModalOpen(true)} style={[styles.pillBtn, styles.pillBtnOutline, { borderColor: c.border }]}>
                <Plus color={c.textSecondary} size={14} />
                <Text style={{ color: c.textSecondary, fontWeight: '700', fontSize: 12 }}>{t('manualAddBtn')}</Text>
              </Pressable>
            </View>
          </View>
        )}

        {hasItems && viewMode === 'calendar' && (
          <Card style={{ marginBottom: spacing.lg }}>
            <CalendarView items={items ?? []} />
          </Card>
        )}

        {viewMode === 'list' && DISPLAY_ORDER.map((dayIdx) => {
          const dayItems = grouped.get(dayIdx);
          if (!dayItems || dayItems.length === 0) return null;
          return (
            <View key={dayIdx} style={{ marginBottom: spacing.lg }}>
              <View style={[styles.dayPill, { backgroundColor: c.primarySoft, flexDirection: 'row', alignItems: 'center', gap: 6 }]}>
                <Text style={{ color: c.primary, fontWeight: '800', fontSize: 12 }}>
                  {weekdays[dayIdx] ?? dayIdx}
                </Text>
                <View style={{ backgroundColor: dayIdx === todayDow ? c.primary : c.border, borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 1 }}>
                  <Text style={{ color: dayIdx === todayDow ? '#FFFFFF' : c.textSecondary, fontWeight: '700', fontSize: 10 }}>
                    {dayIdx === todayDow ? 'Bugün · ' : ''}{fmtDayDate(dayIdx)}
                  </Text>
                </View>
              </View>
              {dayItems.map((item) => {
                const IconComp = activityIcon(item.activity);
                const active = item.is_active;
                return (
                  <Card
                    key={item.id}
                    style={[styles.itemCard, { shadowColor: '#000000', overflow: 'hidden', opacity: active ? 1 : 0.55 }]}
                  >
                    <View style={[styles.itemAccent, { backgroundColor: active ? c.primary : c.textMuted }]} />
                    <View style={[styles.itemIconWrap, { backgroundColor: active ? c.primarySoft : c.background }]}>
                      <IconComp color={active ? c.primary : c.textMuted} size={17} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: c.text, fontWeight: '600', fontSize: 14 }}>
                        {item.topic_number ? `${item.topic_number}. ` : ''}{item.activity}
                      </Text>
                      {/* 15 Ekim 2026 -- "+N konu daha" yer tutucusu yerine her ek
                          konu kendi adı + kendi linkiyle ayrı bir çip olarak gösteriliyor.
                          16 Ekim 2026, kullanıcı isteği -- bunların sadece referans değil,
                          GERÇEK ek müfredat konusu olduğu açıkça belirtiliyor + numaralandı. */}
                      {item.related_topics && item.related_topics.length > 0 && (
                        <View style={{ marginTop: 4 }}>
                          <Text style={{ color: c.textMuted, fontSize: 9, fontWeight: '700', marginBottom: 2 }}>
                            Bu hafta bunları da çalışmalısın:
                          </Text>
                          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
                            {item.related_topics.map((rt) => (
                              <Pressable
                                key={rt.slug}
                                onPress={() => router.push(rt.link_url as any)}
                                style={{ backgroundColor: c.background, borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 2 }}
                              >
                                <Text style={{ color: c.textMuted, fontSize: 10, fontWeight: '600' }} numberOfLines={1}>
                                  {rt.topic_number ? `${rt.topic_number}. ` : ''}{rt.title}
                                </Text>
                              </Pressable>
                            ))}
                          </View>
                        </View>
                      )}
                      <View style={styles.itemMetaRow}>
                        <Text style={{ color: c.textSecondary, fontSize: 12, fontWeight: '600' }}>{item.time_slot}</Text>
                        <View style={[styles.durationPill, { backgroundColor: c.background }]}>
                          <Text style={{ color: c.textMuted, fontSize: 10, fontWeight: '700' }}>{item.duration_min} dk</Text>
                        </View>
                      </View>
                      <Pressable onPress={() => openReminderPicker(item)} hitSlop={6} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
                        <Bell color={c.textMuted} size={11} />
                        <Text style={{ color: c.textMuted, fontSize: 11 }}>
                          {item.reminder_lead === '15min' ? t('reminder15Min') : item.reminder_lead === '1hour' ? t('reminder1Hour') : item.reminder_lead === 'day_start' ? t('reminderDayStart') : t('reminderNone')}
                        </Text>
                      </Pressable>
                    </View>
                    <Switch
                      value={item.is_active}
                      onValueChange={(v) => toggleMutation.mutate({ id: item.id, is_active: v })}
                      trackColor={{ true: c.primary }}
                    />
                    {active && (
                      <Pressable
                        onPress={() => markMissedMutation.mutate(item.id)}
                        disabled={markMissedMutation.isPending}
                        hitSlop={10}
                        style={{ marginLeft: spacing.sm }}
                      >
                        <AlertTriangle color={c.textMuted} size={15} />
                      </Pressable>
                    )}
                    <Pressable
                      onPress={() =>
                        Alert.alert(t('deleteScheduleConfirm'), '', [
                          { text: t('cancelBtn'), style: 'cancel' },
                          { text: t('saveBtn'), style: 'destructive', onPress: () => deleteMutation.mutate(item.id) },
                        ])
                      }
                      hitSlop={10}
                      style={{ marginLeft: spacing.sm }}
                    >
                      <Text style={{ color: c.danger, fontSize: 15 }}>✕</Text>
                    </Pressable>
                  </Card>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      <AddActivityModal visible={modalOpen} onClose={() => setModalOpen(false)} onCreated={() => { setModalOpen(false); qc.invalidateQueries({ queryKey: ['schedule'] }); }} weekdays={weekdays} />

      <TemplateModal
        visible={templatesOpen}
        hasExisting={hasItems}
        applying={applyTemplateMutation.isPending}
        onApply={(templateItems, replace) => {
          applyTemplateMutation.mutate(
            { templateItems, replace },
            { onSuccess: () => setTemplatesOpen(false) }
          );
        }}
        onClose={() => setTemplatesOpen(false)}
      />

      <SaveTemplateModal
        visible={saveTemplateOpen}
        items={items ?? []}
        onSaved={() => setSaveTemplateOpen(false)}
        onClose={() => setSaveTemplateOpen(false)}
      />
    </ScreenContainer>
  );
}

function AddActivityModal({
  visible,
  onClose,
  onCreated,
  weekdays,
}: {
  visible: boolean;
  onClose: () => void;
  onCreated: () => void;
  weekdays: string[];
}) {
  const { t } = useLocale();
  const c = useThemeColors();
  const [dayOfWeek, setDayOfWeek] = useState('1');
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [activity, setActivity] = useState('');
  const [duration, setDuration] = useState('30');
  const [reminderLead, setReminderLead] = useState('');
  const [error, setError] = useState('');

  const createMutation = useMutation({
    mutationFn: () =>
      scheduleApi.create({
        day_of_week: Number(dayOfWeek),
        time_slot: timeSlot,
        activity: activity.trim(),
        duration_min: Number(duration) || 30,
        reminder_lead: (reminderLead || undefined) as ScheduleCreate['reminder_lead'],
      }),
    onSuccess: () => {
      setActivity('');
      setReminderLead('');
      onCreated();
    },
    onError: () => setError(t('saveScheduleFailed')),
  });

  const dayOptions = DISPLAY_ORDER_FOR_FORM.map((d) => ({ value: String(d), label: weekdays[d] ?? String(d) }));
  const reminderOptions = [
    { value: '', label: t('reminderNone') },
    { value: '15min', label: t('reminder15Min') },
    { value: '1hour', label: t('reminder1Hour') },
    { value: 'day_start', label: t('reminderDayStart') },
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <ScrollView style={[styles.modalCard, { backgroundColor: c.surface }]} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
          <Text style={[styles.modalTitle, { color: c.text }]}>{t('addActivityModalTitle')}</Text>

          <Text style={{ color: c.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: spacing.sm }}>{t('dayLabel')}</Text>
          <ChipSelect options={dayOptions} value={dayOfWeek} onChange={setDayOfWeek} />

          <View style={{ height: spacing.md }} />
          <TextField label={t('timeLabel')} value={timeSlot} onChangeText={setTimeSlot} placeholder="09:00" />
          <TextField label={t('activityLabel')} value={activity} onChangeText={setActivity} />
          <TextField label={t('durationLabel')} value={duration} onChangeText={setDuration} keyboardType="number-pad" />

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: spacing.sm }}>
            <Bell color={c.textSecondary} size={13} />
            <Text style={{ color: c.textSecondary, fontSize: 13, fontWeight: '600' }}>{t('reminderLabel')}</Text>
          </View>
          <ChipSelect options={reminderOptions} value={reminderLead} onChange={setReminderLead} />
          <View style={{ height: spacing.md }} />

          {error ? <Text style={{ color: c.danger, fontSize: 12, marginBottom: spacing.sm }}>{error}</Text> : null}

          <View style={styles.modalActions}>
            <View style={{ flex: 1 }}>
              <Button title={t('cancelBtn')} variant="ghost" onPress={onClose} />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                title={t('saveBtn')}
                loading={createMutation.isPending}
                onPress={() => {
                  if (!activity.trim()) {
                    setError(t('activityRequired'));
                    return;
                  }
                  setError('');
                  createMutation.mutate();
                }}
              />
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

// ── Hazır şablon seçici — web'deki TemplateModal'ın mobil karşılığı ──
function TemplateModal({
  visible,
  hasExisting,
  applying,
  onApply,
  onClose,
}: {
  visible: boolean;
  hasExisting: boolean;
  applying: boolean;
  onApply: (items: ScheduleCreate[], replace: boolean) => void;
  onClose: () => void;
}) {
  const { t } = useLocale();
  const c = useThemeColors();
  const { scheme } = useThemeMode();
  const isDark = scheme === 'dark';
  const [replace, setReplace] = useState(true);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [customTemplates, setCustomTemplates] = useState<ScheduleTemplate[]>([]);
  const [loadingCustom, setLoadingCustom] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setLoadingCustom(true);
    scheduleApi
      .getTemplates()
      .then(setCustomTemplates)
      .catch(() => setCustomTemplates([]))
      .finally(() => setLoadingCustom(false));
  }, [visible]);

  const apply = (id: string, items: ScheduleCreate[]) => {
    setApplyingId(id);
    onApply(items, replace);
  };

  useEffect(() => {
    if (!applying) setApplyingId(null);
  }, [applying]);

  const removeCustom = (tpl: ScheduleTemplate) => {
    Alert.alert(t('deleteTemplateConfirm'), '', [
      { text: t('cancelBtn'), style: 'cancel' },
      {
        text: t('saveBtn'),
        style: 'destructive',
        onPress: async () => {
          setDeletingId(tpl.id);
          try {
            await scheduleApi.deleteTemplate(tpl.id);
            setCustomTemplates((prev) => prev.filter((x) => x.id !== tpl.id));
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <ScrollView style={[styles.modalCard, { backgroundColor: c.surface }]} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
          <View style={styles.templateHeader}>
            <View style={styles.templateHeaderLeft}>
              <View style={[styles.iconBadgeSm, { backgroundColor: c.accentSoft }]}>
                <Sparkles color={c.accent} size={16} />
              </View>
              <Text style={[styles.modalTitle, { color: c.text, marginBottom: 0 }]}>{t('templatesModalTitle')}</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <X color={c.textMuted} size={20} />
            </Pressable>
          </View>

          <Text style={{ color: c.textMuted, fontSize: 13, marginTop: spacing.sm, marginBottom: spacing.md }}>
            {t('templatesModalDesc')}
          </Text>

          {hasExisting && (
            <View style={[styles.replaceRow, { backgroundColor: c.warningSoft, borderColor: c.warningSoft }]}>
              <Switch value={replace} onValueChange={setReplace} trackColor={{ true: c.warning }} />
              <Text style={{ color: c.textSecondary, fontSize: 12, flex: 1 }}>{t('replaceExistingLabel')}</Text>
            </View>
          )}

          {TEMPLATES.map((tpl) => {
            const activeAccent = isDark ? (DARK_ACCENTS[tpl.id] ?? tpl.accent) : tpl.accent;
            return (
              <View key={tpl.id} style={[styles.templateCard, { borderColor: c.border }]}>
                <View style={styles.templateCardRow}>
                  <View style={styles.templateCardLeft}>
                    <View style={[styles.iconBadge, { backgroundColor: `${activeAccent}${isDark ? '29' : '1a'}` }]}>
                      <tpl.IconComp color={activeAccent} size={20} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: c.text, fontWeight: '700', fontSize: 14 }}>{tpl.name}</Text>
                      <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2 }}>{tpl.desc}</Text>
                      <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2, opacity: 0.8 }}>
                        {t('perWeekTpl', { n: String(tpl.items.length) })}
                      </Text>
                    </View>
                  </View>
                  <Pressable
                    disabled={applyingId !== null}
                    onPress={() => apply(tpl.id, tpl.items)}
                    style={[styles.applyBtn, { backgroundColor: activeAccent, opacity: applyingId !== null ? 0.6 : 1 }]}
                  >
                    <Check color="#fff" size={14} />
                    <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>{t('applyBtn')}</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}

          <View style={{ marginTop: spacing.md }}>
            <View style={styles.customHeader}>
              <UserIcon color={c.textMuted} size={14} />
              <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '700', textTransform: upperT(), letterSpacing: 0.4 }}>
                {t('myTemplatesLabel')}
              </Text>
            </View>

            {loadingCustom ? (
              <Text style={{ color: c.textMuted, fontSize: 13, paddingVertical: spacing.sm }}>{t('loading')}</Text>
            ) : customTemplates.length === 0 ? (
              <Text style={{ color: c.textMuted, fontSize: 12, paddingVertical: spacing.sm }}>{t('noCustomTemplates')}</Text>
            ) : (
              customTemplates.map((tpl) => (
                <View key={tpl.id} style={[styles.templateCard, { borderColor: c.border }]}>
                  <View style={styles.templateCardRow}>
                    <View style={styles.templateCardLeft}>
                      <View style={[styles.iconBadge, { backgroundColor: c.warningSoft }]}>
                        <Star color={c.warning} size={18} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: c.text, fontWeight: '700', fontSize: 14 }}>{tpl.name}</Text>
                        <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2 }}>
                          {t('perWeekTpl', { n: String(tpl.items.length) })}
                        </Text>
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                      <Pressable
                        disabled={deletingId === tpl.id}
                        onPress={() => removeCustom(tpl)}
                        style={[styles.iconBtnSm, { backgroundColor: c.dangerSoft, opacity: deletingId === tpl.id ? 0.5 : 1 }]}
                      >
                        <Trash2 color={c.danger} size={14} />
                      </Pressable>
                      <Pressable
                        disabled={applyingId !== null}
                        onPress={() => apply(tpl.id, tpl.items)}
                        style={[styles.applyBtn, { backgroundColor: c.warning, opacity: applyingId !== null ? 0.6 : 1 }]}
                      >
                        <Check color="#fff" size={14} />
                        <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>{t('applyBtn')}</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

// ── Şu anki programı şablon olarak kaydet — web'deki SaveTemplateModal'ın
// mobil karşılığı. ──
function SaveTemplateModal({
  visible,
  items,
  onSaved,
  onClose,
}: {
  visible: boolean;
  items: ScheduleItem[];
  onSaved: () => void;
  onClose: () => void;
}) {
  const { t } = useLocale();
  const c = useThemeColors();
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const saveMutation = useMutation({
    mutationFn: () =>
      scheduleApi.createTemplate({
        name: name.trim(),
        items: items
          .filter((it) => it.is_active !== false)
          .map((it) => ({
            day_of_week: it.day_of_week,
            time_slot: it.time_slot,
            activity: it.activity,
            duration_min: it.duration_min,
            link_url: it.link_url,
          })),
      }),
    onSuccess: () => {
      setName('');
      onSaved();
    },
    onError: () => setError(t('saveTemplateFailed')),
  });

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <ScrollView style={[styles.modalCard, { backgroundColor: c.surface }]} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
          <View style={styles.templateHeader}>
            <View style={styles.templateHeaderLeft}>
              <View style={[styles.iconBadgeSm, { backgroundColor: c.warningSoft }]}>
                <Star color={c.warning} size={16} />
              </View>
              <Text style={[styles.modalTitle, { color: c.text, marginBottom: 0 }]}>{t('saveTemplateModalTitle')}</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <X color={c.textMuted} size={20} />
            </Pressable>
          </View>

          <Text style={{ color: c.textMuted, fontSize: 12, marginTop: spacing.sm, marginBottom: spacing.md }}>
            {t('saveTemplateDesc')}
          </Text>

          <TextField
            label={t('templateNameLabel')}
            value={name}
            onChangeText={setName}
            placeholder="örn. Benim Sınav Programım"
            autoFocus
          />

          {error ? <Text style={{ color: c.danger, fontSize: 12, marginBottom: spacing.sm }}>{error}</Text> : null}

          <View style={styles.modalActions}>
            <View style={{ flex: 1 }}>
              <Button title={t('cancelBtn')} variant="ghost" onPress={onClose} />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                title={t('saveBtn')}
                icon={<Save color="#fff" size={16} />}
                loading={saveMutation.isPending}
                onPress={() => {
                  if (!name.trim()) {
                    setError(t('templateNameRequired'));
                    return;
                  }
                  setError('');
                  saveMutation.mutate();
                }}
              />
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const DISPLAY_ORDER_FOR_FORM = [1, 2, 3, 4, 5, 6, 0];

const styles = StyleSheet.create({
  hero: {
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: radius.xl + 4,
    borderBottomRightRadius: radius.xl + 4,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  heroIconWrap: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  heroSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 2, fontWeight: '600' },
  scrollContent: { padding: spacing.lg, paddingBottom: spacing.xxl },
  dayPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    marginBottom: spacing.sm,
  },
  itemAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  itemIconWrap: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  itemMetaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: 3 },
  durationPill: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: radius.full },
  actionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md },
  actionsRowCentered: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center', marginTop: spacing.sm },
  pillBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.full },
  pillBtnOutline: { borderWidth: 1.5, backgroundColor: 'transparent' },
  pillBtnGhost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  pillBtnGhostText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  pillBtnSolid: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  pillBtnSolidText: { fontWeight: '700', fontSize: 12 },
  itemCard: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, paddingVertical: spacing.md },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg, maxHeight: '85%' },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: spacing.md },
  modalActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  templateHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  templateHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  iconBadgeSm: { width: 32, height: 32, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  iconBadge: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  iconBtnSm: { width: 32, height: 32, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  replaceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.lg, borderWidth: 1, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, marginBottom: spacing.md },
  templateCard: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.sm },
  templateCardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  templateCardLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 },
  applyBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm, borderRadius: radius.md },
  customHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: spacing.sm },
});
