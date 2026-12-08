// components/DownloadQr.tsx — makale sonu: site adresi + uygulama indirme QR kodu (/indir).
import React from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { radius, spacing } from '@/constants/theme';
import { DOWNLOAD_URL, QR_N, QR_PATH } from '@/constants/qr';
import { ARTICLES_SITE } from '@/constants/weeklyArticle';

export function DownloadQr() {
  return (
    <View style={{ borderRadius: radius.lg, backgroundColor: '#0F1F4D', padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <Pressable onPress={() => Linking.openURL(DOWNLOAD_URL)} accessibilityLabel="Uygulamayı indir (QR kod)" style={{ backgroundColor: '#fff', borderRadius: 12, padding: 6 }}>
        <Svg width={84} height={84} viewBox={`0 0 ${QR_N} ${QR_N}`}>
          <Rect width={QR_N} height={QR_N} fill="#fff" />
          <Path d={QR_PATH} fill="#0F172A" />
        </Svg>
      </Pressable>
      <View style={{ flex: 1 }}>
        <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>Lexis</Text>
        <Text style={{ color: '#C7D2FE', fontSize: 12, marginTop: 2 }}>Her hafta seviyene göre yeni makale.</Text>
        <Text style={{ color: '#FCD34D', fontWeight: '800', marginTop: 4 }}>{ARTICLES_SITE}</Text>
      </View>
    </View>
  );
}
