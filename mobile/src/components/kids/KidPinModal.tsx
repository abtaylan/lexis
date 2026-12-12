// src/components/kids/KidPinModal.tsx — ebeveyn PIN penceresi (12 Aralık 2026). Web: components/kids/KidPinDialog.tsx.
// mode='create': PIN belirle + tekrar; mode='verify': çıkış için PIN sor (+ "PIN'imi unuttum").
import React, { useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { useLocale } from '@/i18n';
import { kidT } from '@/lib/kidStrings';
import { useKidMode } from '@/store/kidMode';
import { useAuth } from '@/store/auth';

export function KidPinModal({ mode, onDone, onCancel }: { mode: 'create' | 'verify'; onDone: () => void; onCancel: () => void }) {
  const { locale } = useLocale();
  const t = kidT(locale);
  const { setPin, verifyPin, resetKidMode } = useKidMode();
  const { logout } = useAuth();
  const [value, setValue] = useState('');
  const [first, setFirst] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [forgotAsk, setForgotAsk] = useState(false);

  async function submit(v: string) {
    if (mode === 'create') {
      if (first === null) {
        setFirst(v);
        setValue('');
        return;
      }
      if (first !== v) {
        setFirst(null);
        setValue('');
        setError(t.pinMismatch);
        return;
      }
      await setPin(v);
      onDone();
      return;
    }
    if (await verifyPin(v)) {
      onDone();
    } else {
      setValue('');
      setError(t.pinWrong);
    }
  }

  function onChange(raw: string) {
    const v = raw.replace(/\D/g, '').slice(0, 4);
    setValue(v);
    setError(null);
    if (v.length === 4) void submit(v);
  }

  const title = mode === 'create' ? (first === null ? t.pinCreateTitle : t.pinConfirmTitle) : t.pinEnterTitle;
  const desc = mode === 'create' ? t.pinCreateDesc : t.pinEnterDesc;

  return (
    <Modal transparent animationType="fade" visible onRequestClose={onCancel} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <View style={{ width: '100%', maxWidth: 360, borderRadius: 24, backgroundColor: '#fff', padding: 24 }}>
          <Text accessibilityRole="header" style={{ fontSize: 18, fontWeight: '800', color: '#14286E', textAlign: 'center' }}>
            {forgotAsk ? t.forgot : title}
          </Text>
          {forgotAsk ? (
            <>
              <Text style={{ marginTop: 8, fontSize: 14, color: '#475569', textAlign: 'center' }}>{t.forgotConfirm}</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 20 }}>
                <Pressable onPress={() => setForgotAsk(false)} style={{ flex: 1, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', paddingVertical: 12, alignItems: 'center' }}>
                  <Text style={{ fontWeight: '700', color: '#475569' }}>{t.cancel}</Text>
                </Pressable>
                <Pressable
                  onPress={async () => {
                    await resetKidMode();
                    await logout();
                  }}
                  style={{ flex: 1, borderRadius: 12, backgroundColor: '#EF4444', paddingVertical: 12, alignItems: 'center' }}
                >
                  <Text style={{ fontWeight: '700', color: '#fff' }}>{t.logout}</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <Text style={{ marginTop: 4, fontSize: 14, color: '#64748B', textAlign: 'center' }}>{desc}</Text>
              <TextInput
                autoFocus
                secureTextEntry
                keyboardType="number-pad"
                maxLength={4}
                value={value}
                onChangeText={onChange}
                accessibilityLabel={title}
                style={{ marginTop: 16, borderRadius: 16, borderWidth: 2, borderColor: '#4C6FFF66', backgroundColor: '#F8FAFC', paddingVertical: 12, textAlign: 'center', fontSize: 30, fontWeight: '800', letterSpacing: 12, color: '#14286E' }}
              />
              <Text accessibilityRole="alert" style={{ marginTop: 8, minHeight: 20, textAlign: 'center', fontSize: 14, fontWeight: '600', color: '#EF4444' }}>{error}</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
                <Pressable onPress={onCancel} style={{ paddingHorizontal: 12, paddingVertical: 8 }}>
                  <Text style={{ fontWeight: '700', color: '#64748B' }}>{t.cancel}</Text>
                </Pressable>
                {mode === 'verify' && (
                  <Pressable onPress={() => setForgotAsk(true)} style={{ paddingHorizontal: 12, paddingVertical: 8 }}>
                    <Text style={{ fontWeight: '700', color: '#4C6FFF' }}>{t.forgot}</Text>
                  </Pressable>
                )}
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}
