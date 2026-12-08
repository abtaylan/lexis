import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useIAP, ErrorCode, type Purchase } from 'expo-iap';
import { Crown, Check, X, RefreshCw } from 'lucide-react-native';
import { subscriptionApi } from '@/api/subscription';
import type { SubscriptionStatus } from '@/api/types';
import { useLocale } from '@/i18n';
import { useAuth } from '@/store/auth';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { BackBar } from '@/components/lexo/BackBar';
import { PremiumProgramSection } from '@/components/premium/PremiumProgramSection';

// ── Premium — web'deki app/(app)/premium/page.tsx'in mobil karşılığı.
// KULLANICI KARARI (bkz. backlog Bölüm 1/2): web'de iyzico kalıyor, mobilde
// store kuralları (App Store/Play Store dijital abonelik politikası) native
// Apple/Google IAP'ı zorunlu kılıyor — bu yüzden bu ekran artık web'in
// iyzico checkout akışını DEĞİL, `expo-iap` (StoreKit2/Play Billing sarmalayıcısı,
// bkz. https://openiap.dev) ile native satın alma akışını kullanıyor.
// Backend Apple/Google sunucularına sorarak doğruluyor (bkz.
// app/services/apple_appstore.py / google_play.py) — istemciden geleni
// asla doğrudan güvenmiyor.
//
// ÖNEMLİ — bu ekran şu an CANLI TEST EDİLEMEZ: App Store Connect/Play
// Console'da henüz gerçek ürün tanımlanmadı (Apple Developer Program 26
// Ağustos'ta aktive edilecek). Ürün ID'leri aşağıda PLACEHOLDER'dır — store
// panellerinde TAM OLARAK bu ID'lerle abonelik ürünü oluşturulmalı, aksi
// halde fetchProducts boş döner.
// Seviye x periyot ürünleri (Aralık 2026). Mağaza panellerinde TAM bu ID'lerle açılır.
// Hedef fiyatlar (TL): Bronz 69,99 / 599,99 · Gümüş 99,99 / 899,99 · Altın 149,99 / 1.299,99
const TIERS = ['bronze', 'silver', 'gold'] as const;
type TierKey = (typeof TIERS)[number];
// Altın = mevcut (onaylı, aktif abonelerin kullandığı) eski ürünler; Bronz/Gümüş yeni ürünler.
const sku = (tier: TierKey, per: 'monthly' | 'yearly') =>
  tier === 'gold' ? `app.lexis.mobile.premium.${per}` : `app.lexis.mobile.premium.${tier}.${per}`;
const PRODUCT_IDS = TIERS.flatMap((tier) => [sku(tier, 'monthly'), sku(tier, 'yearly')]);
const TIER_RANK: Record<string, number> = { bronze: 1, silver: 2, gold: 3 };
const TIER_UI: Record<TierKey, { tr: string; en: string; trLines: string[]; enLines: string[] }> = {
  bronze: { tr: 'Bronz', en: 'Bronze', trLines: ['2 kat günlük limit', 'Reklamsız', 'Tüm seviyelerde makale + arşiv', 'Özel lig kurma'], enLines: ['2x daily limits', 'No ads', 'All article levels + archive', 'Create private leagues'] },
  silver: { tr: 'Gümüş', en: 'Silver', trLines: ['4 kat günlük limit', 'Görsel Tara', 'Tam deneme sınavları', 'Bronz’un tüm özellikleri'], enLines: ['4x daily limits', 'Scan Image', 'Full mock exams', 'Everything in Bronze'] },
  gold: { tr: 'Altın', en: 'Gold', trLines: ['Sınırsız kullanım', 'Diyalog (yapay zekâ)', 'Gümüş’ün tüm özellikleri'], enLines: ['Unlimited use', 'AI Roleplay', 'Everything in Silver'] },
};

// Store'un kendi abonelik yönetim sayfası — gerçek iptal işlemi APP'TEN
// DEĞİL, buradan yapılır (Apple/Google kuralı). "Aboneliği İptal Et" butonu
// backend'e cancel isteği ATMIYOR (o endpoint iyzico'ya özgü), sadece bu
// sayfayı açıyor.
function openStoreSubscriptionSettings() {
  const url = Platform.OS === 'ios'
    ? 'itms-apps://apps.apple.com/account/subscriptions'
    : 'https://play.google.com/store/account/subscriptions?package=app.lexis.mobile';
  Linking.openURL(url).catch(() => {});
}

// Bu iki metin henüz merkezi 9-dilli sözlükte yok (mağaza entegrasyonu bu
// oturumda eklendi) — kapsamı dar tutmak için şimdilik Türkçe sabit
// bırakıldı, tıpkı admin panelindeki "iç kullanım" metinleri gibi. İleride
// merkezi sözlüğe taşınabilir.
const IAP_UI = {
  restoreBtn: 'Satın Alımları Geri Yükle',
  notConfigured: 'Premium satın alma mağaza tarafında henüz aktif değil, kısa süre sonra tekrar deneyin.',
  manageBtn: 'Mağazadan Yönet',
};

export default function PremiumScreen() {
  const { t, locale } = useLocale();
  const { updateUser, user } = useAuth();
  const c = useThemeColors();


  const [subStatus, setSubStatus] = useState<SubscriptionStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [purchasingSku, setPurchasingSku] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [error, setError] = useState('');

  const loadStatus = async () => {
    try {
      const statusRes = await subscriptionApi.getStatus();
      setSubStatus(statusRes);
      await updateUser({ is_premium: statusRes.is_premium, premium_until: statusRes.premium_until });
    } catch {
      setError(t('premiumPlansLoadError'));
    } finally {
      setLoadingStatus(false);
    }
  };

  // purchase.purchaseToken alanı expo-iap'te platform bağımsız birleşik bir
  // alan: iOS'ta StoreKit2 JWS'i, Android'de gerçek purchaseToken'ı taşır
  // (bkz. openiap PurchaseCommon tipi) — backend'e olduğu gibi iletiliyor.
  const verifyAndFinish = async (purchase: Purchase) => {
    setError('');
    try {
      const res = await subscriptionApi.verifyPurchase({
        platform: Platform.OS === 'ios' ? 'ios' : 'android',
        product_id: purchase.productId,
        transaction_id: purchase.transactionId ?? purchase.id,
        purchase_token: purchase.purchaseToken ?? '',
      });
      setSubStatus(res);
      await updateUser({ is_premium: res.is_premium, premium_until: res.premium_until });
      // Doğrulama backend'de başarılıysa transaction'ı bitiriyoruz — bunu
      // yapmadan iOS aynı transaction'ı tekrar tekrar teslim eder.
      await finishTransaction({ purchase, isConsumable: false });
    } catch (err) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      setError(status === 501 ? IAP_UI.notConfigured : t('premiumCheckoutStartError'));
      // Doğrulama başarısız olduysa transaction BİTİRİLMEZ — bir sonraki
      // getAvailablePurchases/restore çağrısında tekrar denenebilir olsun.
    } finally {
      setPurchasingSku(null);
      setRestoring(false);
    }
  };

  const { connected, subscriptions, fetchProducts, requestPurchase, finishTransaction, getAvailablePurchases } = useIAP({
    onPurchaseSuccess: verifyAndFinish,
    onPurchaseError: (e) => {
      setPurchasingSku(null);
      setRestoring(false);
      // Kullanıcı satın almayı kendisi iptal ettiyse (ör. sistem
      // diyaloğunu kapattıysa) hata göstermiyoruz — bu normal bir akış.
      if (e.code !== ErrorCode.UserCancelled) setError(t('premiumCheckoutStartError'));
    },
  });

  useEffect(() => {
    loadStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (connected) fetchProducts({ skus: PRODUCT_IDS, type: 'subs' });
  }, [connected, fetchProducts]);

  const handleSubscribe = async (sku: string) => {
    setError('');
    setPurchasingSku(sku);
    try {
      await requestPurchase({
        request: { apple: { sku }, google: { skus: [sku] } },
        type: 'subs',
      });
      // Sonuç onPurchaseSuccess/onPurchaseError callback'lerine düşer.
    } catch {
      setPurchasingSku(null);
      setError(t('premiumCheckoutStartError'));
    }
  };

  const handleRestore = async () => {
    setError('');
    setRestoring(true);
    try {
      await getAvailablePurchases();
      // Bulunan satın alımlar varsa onPurchaseSuccess ile aynı yoldan
      // (purchaseUpdatedListener) doğrulanır — expo-iap bunu otomatik tetikler.
    } catch {
      setRestoring(false);
      setError(t('premiumCheckoutStartError'));
    }
  };

  const isPremium = !!subStatus?.is_premium;
  const currentRank = isPremium ? (TIER_RANK[user?.premium_tier ?? 'gold'] ?? 3) : 0;

  if (loadingStatus) {
    return (
      <ScreenContainer>
        <ScreenNavBar />
        <View style={{ alignItems: 'center', paddingTop: spacing.xxl }}>
          <ActivityIndicator color={c.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenNavBar />
      <View style={styles.headerRow}>
        <View style={[styles.headerIcon, { backgroundColor: c.warningSoft }]}>
          <Crown color={c.warning} size={18} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontSize: 20, fontWeight: '700' }}>Lexis Premium</Text>
          <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 1 }}>{t('premiumPageSubtitle')}</Text>
        </View>
      </View>

      {error ? (
        <Card style={{ backgroundColor: c.dangerSoft, borderColor: c.dangerSoft, marginBottom: spacing.md }}>
          <Text style={{ color: c.danger, fontSize: 12 }}>{error}</Text>
        </Card>
      ) : null}

      {isPremium && (
        <Card style={{ marginBottom: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md }}>
            <View style={[styles.crownAvatar, { backgroundColor: c.warningSoft }]}>
              <Crown color={c.warning} size={20} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: c.text, fontSize: 15, fontWeight: '700' }}>{t('premiumActive')}</Text>
              {subStatus?.premium_until ? (
                <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2 }}>
                  {t('premiumPeriodEndTpl').replace('{date}', new Date(subStatus.premium_until).toLocaleDateString(locale))}
                </Text>
              ) : null}
            </View>
          </View>
          <Button title={IAP_UI.manageBtn} variant="secondary" onPress={openStoreSubscriptionSettings} />
        </Card>
      )}

      {(!isPremium || currentRank < TIER_RANK.gold) && (
        <>
          <View style={styles.plansGrid}>
            {TIERS.filter((tier) => TIER_RANK[tier] > currentRank).map((tier) => {
              const ui = TIER_UI[tier];
              const lines = locale === 'tr' ? ui.trLines : ui.enLines;
              const monthly = subscriptions.find((p) => p.id === sku(tier, 'monthly'));
              const yearly = subscriptions.find((p) => p.id === sku(tier, 'yearly'));
              return (
                <Card key={tier} style={styles.planCard}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: spacing.xs }}>
                    <Crown color={tier === 'gold' ? c.warning : c.textMuted} size={14} />
                    <Text style={{ color: c.text, fontSize: 16, fontWeight: '800' }}>{locale === 'tr' ? ui.tr : ui.en}</Text>
                  </View>
                  {lines.map((l) => (
                    <View key={l} style={styles.featureRow}>
                      <Check color={c.success} size={14} style={{ marginTop: 1 }} />
                      <Text style={{ color: c.textSecondary, fontSize: 12.5, flex: 1 }}>{l}</Text>
                    </View>
                  ))}
                  <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
                    {yearly && (
                      <Button
                        title={`${locale === 'tr' ? 'Yıllık' : 'Yearly'} · ${yearly.displayPrice}`}
                        loading={purchasingSku === yearly.id}
                        disabled={!!purchasingSku}
                        onPress={() => handleSubscribe(yearly.id)}
                      />
                    )}
                    {monthly && (
                      <Button
                        title={`${locale === 'tr' ? 'Aylık' : 'Monthly'} · ${monthly.displayPrice}`}
                        variant="secondary"
                        loading={purchasingSku === monthly.id}
                        disabled={!!purchasingSku}
                        onPress={() => handleSubscribe(monthly.id)}
                      />
                    )}
                  </View>
                </Card>
              );
            })}
            {connected && subscriptions.length === 0 && (
              <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center' }}>{IAP_UI.notConfigured}</Text>
            )}
          </View>

          <Pressable onPress={handleRestore} disabled={restoring} style={styles.restoreRow}>
            {restoring ? <ActivityIndicator color={c.primary} size="small" /> : <RefreshCw color={c.primary} size={14} />}
            <Text style={{ color: c.primary, fontSize: 13, fontWeight: '600' }}>{IAP_UI.restoreBtn}</Text>
          </Pressable>
        </>
      )}

      <PremiumProgramSection />
      <BackBar fallback="/(app)/profile" />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg },
  headerIcon: { width: 34, height: 34, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  crownAvatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  plansGrid: { gap: spacing.md, marginBottom: spacing.md },
  planCard: {},
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.full },
  restoreRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: spacing.md, marginBottom: spacing.sm },
  featureRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, paddingVertical: spacing.xs },
});
