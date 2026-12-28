// Profil ekranındaki yuvarlak: resim varsa gösterir, dokununca galeriden yeni resim seçtirir.
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'lucide-react-native';
import { authApi } from '@/api/auth';
import { useAuth } from '@/store/auth';
import { useLocale } from '@/i18n';
import { avatarT } from '@/i18n/avatarStrings';
import { getErrorMessage } from '@/utils/errors';

export function AvatarPicker({ initial, style, textStyle }: { initial: string; style: StyleProp<ViewStyle>; textStyle: StyleProp<TextStyle> }) {
  const { user, updateUser } = useAuth();
  const { locale } = useLocale();
  const s = avatarT(locale);
  const [busy, setBusy] = useState(false);
  const url = user?.avatar_url;

  // Giriş yanıtında resim adresi gelmeyebilir ya da başka cihazda değişmiş olabilir.
  useEffect(() => {
    authApi
      .getMe()
      .then((me) => updateUser({ avatar_url: me.avatar_url ?? null }))
      .catch(() => {});
  }, [updateUser]);

  const run = async (action: () => Promise<string | null>) => {
    setBusy(true);
    try {
      updateUser({ avatar_url: await action() });
    } catch (err) {
      Alert.alert(s.fail, getErrorMessage(err, s.fail));
    } finally {
      setBusy(false);
    }
  };

  const pick = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (perm.status !== 'granted') {
      Alert.alert(s.add, s.permission);
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    const asset = result.canceled ? undefined : result.assets?.[0];
    if (!asset) return;
    await run(() => authApi.uploadAvatar({ uri: asset.uri, name: asset.fileName || 'avatar.jpg', type: asset.mimeType || 'image/jpeg' }));
  };

  return (
    <View style={{ alignItems: 'center' }}>
      <Pressable onPress={pick} disabled={busy} accessibilityRole="button" accessibilityLabel={url ? s.change : s.add}>
        <View style={style}>
          {url ? <Image source={{ uri: url }} style={{ width: '100%', height: '100%', borderRadius: 999 }} /> : <Text style={textStyle}>{initial}</Text>}
        </View>
        <View style={{ position: 'absolute', right: -4, bottom: 0, width: 26, height: 26, borderRadius: 13, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
          {busy ? <ActivityIndicator size="small" color="#378ADD" /> : <Camera size={14} color="#378ADD" />}
        </View>
      </Pressable>
      {!!url && (
        <Pressable disabled={busy} onPress={() => run(async () => { await authApi.removeAvatar(); return null; })} hitSlop={8}>
          <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 11, textDecorationLine: 'underline', marginBottom: 4 }}>{s.remove}</Text>
        </Pressable>
      )}
    </View>
  );
}
