// src/app/(app)/character.tsx — Karakterim (14 Aralık 2026), web app/(app)/character/page.tsx'in mobil karşılığı.
// Önizleme üstte SABİT, seçenekler altta kayar. Geri standardı: altta mavi BackBar (bir üst ekran = Birlikte Çalış).
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocale } from '@/i18n';
import { CHARACTER_STRINGS } from '@/i18n/characterStrings';
import { characterApi } from '@/api/focus';
import { DEFAULT_CONFIG, OPTIONS, SLOTS, type CharacterConfig, type Slot } from '@/lib/character';
import { CharacterAvatar } from '@/components/focus/CharacterAvatar';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';

export default function CharacterScreen() {
  const { locale } = useLocale();
  const c = useThemeColors();
  const t = CHARACTER_STRINGS[locale] ?? CHARACTER_STRINGS.en;
  const [cfg, setCfg] = useState<CharacterConfig>(DEFAULT_CONFIG);
  const [xp, setXp] = useState(0);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  useEffect(() => {
    characterApi.get().then((r) => { setCfg({ ...DEFAULT_CONFIG, ...r.config } as CharacterConfig); setXp(r.total_xp); }).catch(() => setStatus('error'));
  }, []);

  const pick = (slot: Slot, id: string) => { setCfg((x) => ({ ...x, [slot]: id })); setStatus('idle'); };
  const save = async () => {
    setStatus('saving');
    try { await characterApi.save(cfg as unknown as Record<string, string>); setStatus('saved'); } catch { setStatus('error'); }
  };

  return (
    <ScreenContainer>
      <View style={{ alignItems: 'center', paddingBottom: spacing.xs, backgroundColor: c.background }}>
        <Text style={{ color: c.text, fontSize: 20, fontWeight: '800' }}>{t.title}</Text>
        <View style={{ marginTop: 4, borderRadius: radius.lg, backgroundColor: c.primarySoft as string, paddingHorizontal: 40, paddingTop: 8 }}>
          <CharacterAvatar name="preview" outfit={cfg} size={118} />
        </View>
        <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 4 }}>{t.yourXp.replace('{n}', String(xp))}</Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.lg, gap: spacing.md }}>
        {SLOTS.map((slot) => (
          <View key={slot}>
            <Text style={{ color: c.text, fontSize: 13, fontWeight: '700', marginBottom: 6 }}>{t.slots[slot]}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {OPTIONS[slot].map((o) => {
                const locked = o.minXp > xp;
                const selected = cfg[slot] === o.id;
                const isColor = o.label.startsWith('#');
                return (
                  <Pressable key={o.id} disabled={locked} onPress={() => pick(slot, o.id)} accessibilityLabel={`${t.slots[slot]} ${o.id}`}
                    style={{ width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: selected ? c.primary : c.border, backgroundColor: isColor ? o.label : c.surface, opacity: locked ? 0.45 : 1 }}>
                    {!isColor && <Text style={{ fontSize: 22 }}>{o.label}</Text>}
                    {locked && <Text style={{ position: 'absolute', bottom: -6, fontSize: 9, fontWeight: '800', color: '#fff', backgroundColor: '#1f2937', paddingHorizontal: 3, borderRadius: 4 }}>🔒{o.minXp}</Text>}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, marginBottom: spacing.sm }}>
        <Text style={{ flex: 1, fontSize: 13, fontWeight: '600', color: status === 'saved' ? '#059669' : status === 'error' ? '#DC2626' : c.textMuted }}>
          {status === 'saved' ? '✓ ' + t.saved.replace(' ✓', '') : status === 'error' ? t.error : status === 'saving' ? t.saving : ''}
        </Text>
        <Pressable onPress={save} disabled={status === 'saving'} style={{ backgroundColor: '#4F46E5', borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 28, opacity: status === 'saving' ? 0.6 : 1 }}>
          {status === 'saving' ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '800' }}>{t.save}</Text>}
        </Pressable>
      </View>
      <BackBar fallback="/(app)/focus" />
    </ScreenContainer>
  );
}
