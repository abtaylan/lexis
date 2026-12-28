'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AxiosError } from 'axios';
import { User, Save, CheckCircle, Lock, Mail, AtSign, Eye, EyeOff, Globe, GraduationCap, Plus, Ban, Trash2, RotateCcw, Gift, Copy, Check, Target, UserRound } from 'lucide-react';
import { Mascot } from '@/components/Mascot';
import { GameStyles } from '@/components/lexo/GameStyles';
import { authApi, languagesApi, userLanguagesApi, socialApi, referralsApi } from '@/lib/api';
import { useAuth } from '@/store/auth';
import { useLocale, LOCALE_META, type Locale } from '@/lib/i18n';
import { BadgeShowcase } from '@/components/layout/BadgeShowcase';
import { AvatarPicker } from '@/components/profile/AvatarPicker';
import type { User as UserType, Language, UserLanguage, UserCard, ReferralsSummary } from '@/types';

// backend HTTPException'ların { detail: string } gövdesini `any` kullanmadan
// okumak için — dosyadaki tüm catch bloklarında (legacy dahil) bu yardımcı
// kullanılıyor, friends/page.tsx'teki desenle aynı.
function errorDetail(err: unknown): string | undefined {
  if (err instanceof AxiosError) {
    return (err.response?.data as { detail?: string } | undefined)?.detail;
  }
  return undefined;
}

// Madde 6, Faz 2 — Engellenenler bölümü. Merkezi i18n.tsx sözlüğüne
// dokunmadan yerel çeviri (Sidebar.tsx/friends/page.tsx'teki desenle aynı).
const BLOCK_LABELS: Record<
  Locale,
  {
    title: string;
    loading: string;
    empty: string;
    emptySub: string;
    unblockBtn: string;
    unblockConfirm: string;
    error: string;
    levelPrefix: string;
  }
> = {
  tr: { title: 'Engellenenler', loading: 'Yükleniyor…', empty: 'Kimseyi engellemedin.', emptySub: 'Engellediğin kullanıcılar burada listelenir.', unblockBtn: 'Engeli kaldır', unblockConfirm: 'Bu kişinin engelini kaldırmak istediğine emin misin?', error: 'İşlem başarısız oldu.', levelPrefix: 'Sv.' },
  en: { title: 'Blocked users', loading: 'Loading…', empty: "You haven't blocked anyone.", emptySub: 'Users you block will be listed here.', unblockBtn: 'Unblock', unblockConfirm: 'Are you sure you want to unblock this person?', error: 'The action failed.', levelPrefix: 'Lv.' },
  ko: { title: '차단한 사용자', loading: '불러오는 중…', empty: "차단한 사용자가 없습니다.", emptySub: '차단한 사용자가 여기에 표시됩니다.', unblockBtn: '차단 해제', unblockConfirm: '이 사람의 차단을 해제할까요?', error: '작업에 실패했습니다.', levelPrefix: 'Lv.' },
  zh: { title: '已屏蔽的用户', loading: '加载中…', empty: "你还没有屏蔽任何人。", emptySub: '你屏蔽的用户会列在这里。', unblockBtn: '取消屏蔽', unblockConfirm: '确定要取消屏蔽这个人吗？', error: '操作失败。', levelPrefix: 'Lv.' },
  nl: { title: "Geblokkeerde gebruikers", loading: "Laden…", empty: "Je hebt niemand geblokkeerd.", emptySub: "Gebruikers die je blokkeert, worden hier weergegeven.", unblockBtn: "Deblokkeren", unblockConfirm: "Weet je zeker dat je deze persoon wilt deblokkeren?", error: "De actie is mislukt.", levelPrefix: "Nv." },
  de: { title: 'Blockierte Nutzer', loading: 'Lädt…', empty: 'Du hast niemanden blockiert.', emptySub: 'Von dir blockierte Nutzer werden hier aufgelistet.', unblockBtn: 'Blockierung aufheben', unblockConfirm: 'Möchtest du die Blockierung dieser Person wirklich aufheben?', error: 'Aktion fehlgeschlagen.', levelPrefix: 'Lvl.' },
  fr: { title: 'Utilisateurs bloqués', loading: 'Chargement…', empty: "Tu n'as bloqué personne.", emptySub: 'Les utilisateurs que tu bloques apparaîtront ici.', unblockBtn: 'Débloquer', unblockConfirm: 'Veux-tu vraiment débloquer cette personne ?', error: "L'action a échoué.", levelPrefix: 'Niv.' },
  es: { title: 'Usuarios bloqueados', loading: 'Cargando…', empty: 'No has bloqueado a nadie.', emptySub: 'Los usuarios que bloquees aparecerán aquí.', unblockBtn: 'Desbloquear', unblockConfirm: '¿Seguro que quieres desbloquear a esta persona?', error: 'La acción falló.', levelPrefix: 'Niv.' },
  it: { title: 'Utenti bloccati', loading: 'Caricamento…', empty: 'Non hai bloccato nessuno.', emptySub: 'Gli utenti che blocchi verranno elencati qui.', unblockBtn: 'Sblocca', unblockConfirm: 'Sei sicuro di voler sbloccare questa persona?', error: "L'azione non è riuscita.", levelPrefix: 'Liv.' },
  ar: { title: 'المستخدمون المحظورون', loading: 'جارٍ التحميل…', empty: 'لم تحظر أي شخص.', emptySub: 'سيتم إدراج المستخدمين الذين تحظرهم هنا.', unblockBtn: 'إلغاء الحظر', unblockConfirm: 'هل أنت متأكد أنك تريد إلغاء حظر هذا الشخص؟', error: 'فشل الإجراء.', levelPrefix: 'مستوى' },
  ru: { title: 'Заблокированные', loading: 'Загрузка…', empty: 'Вы никого не заблокировали.', emptySub: 'Заблокированные вами пользователи появятся здесь.', unblockBtn: 'Разблокировать', unblockConfirm: 'Вы уверены, что хотите разблокировать этого человека?', error: 'Действие не выполнено.', levelPrefix: 'Ур.' },
  ja: { title: 'ブロック中のユーザー', loading: '読み込み中…', empty: '誰もブロックしていません。', emptySub: 'ブロックしたユーザーがここに表示されます。', unblockBtn: 'ブロック解除', unblockConfirm: 'このユーザーのブロックを解除してもよろしいですか?', error: '操作に失敗しました。', levelPrefix: 'Lv.' },
  pt: { title: 'Utilizadores bloqueados', loading: 'A carregar…', empty: 'Não bloqueaste ninguém.', emptySub: 'Os utilizadores que bloqueares aparecerão aqui.', unblockBtn: 'Desbloquear', unblockConfirm: 'Tens a certeza de que queres desbloquear esta pessoa?', error: 'A ação falhou.', levelPrefix: 'Nív.' },
};

// Arayüz (UI) çevirisi olmayan diller ana dil seçeneği olarak sunulmamalı —
// aksi halde LocaleProvider sessizce Türkçe'ye düşüyor (bkz. Bug 2, Ağustos 2026).
const UI_SUPPORTED_CODES = new Set<string>(LOCALE_META.map((l) => l.code));

// Referans/Davet Programı (V2 öncelik #8, 12 Eylül 2026) — BLOCK_LABELS'teki
// aynı yerel-i18n deseni (merkezi i18n.tsx'e dokunmadan). Ödül: davet eden
// +30 XP + 3 gün ücretsiz Premium, davet edilen +15 XP — davet edilen
// kullanıcı 3 günlük seriye ulaşınca (bkz. process_referral_rewards.py).
const REFERRAL_LABELS: Record<
  Locale,
  {
    title: string;
    desc: string;
    yourCodeLabel: string;
    copyBtn: string;
    copiedLabel: string;
    linkLabel: string;
    invitedStatTpl: (n: number) => string;
    rewardedStatTpl: (n: number) => string;
    listEmpty: string;
    listEmptySub: string;
    pendingStatus: string;
    rewardedStatus: string;
    loading: string;
    anonymousUser: string;
  }
> = {
  tr: {
    title: 'Arkadaşını Davet Et',
    desc: 'Kodunu paylaş: arkadaşın 3 günlük seriye ulaşınca sana +30 XP ve 3 gün ücretsiz Premium, ona +15 XP verilir.',
    yourCodeLabel: 'Davet Kodun',
    copyBtn: 'Kopyala',
    copiedLabel: 'Kopyalandı!',
    linkLabel: 'Davet Linki',
    invitedStatTpl: (n) => `${n} kişi davet edildi`,
    rewardedStatTpl: (n) => `${n} ödül kazanıldı`,
    listEmpty: 'Henüz kimseyi davet etmedin.',
    listEmptySub: 'Linkini paylaştığında davet ettiğin kişiler burada listelenir.',
    pendingStatus: 'Bekliyor',
    rewardedStatus: 'Ödüllendirildi',
    loading: 'Yükleniyor…',
    anonymousUser: 'İsimsiz kullanıcı',
  },
  en: {
    title: 'Invite a Friend',
    desc: "Share your code: once your friend hits a 3-day streak, you get +30 XP and 3 days of free Premium, they get +15 XP.",
    yourCodeLabel: 'Your Invite Code',
    copyBtn: 'Copy',
    copiedLabel: 'Copied!',
    linkLabel: 'Invite Link',
    invitedStatTpl: (n) => `${n} people invited`,
    rewardedStatTpl: (n) => `${n} rewards earned`,
    listEmpty: "You haven't invited anyone yet.",
    listEmptySub: 'People you invite will be listed here once you share your link.',
    pendingStatus: 'Pending',
    rewardedStatus: 'Rewarded',
    loading: 'Loading…',
    anonymousUser: 'Anonymous user',
  },
  ko: {
    title: '친구 초대',
    desc: "코드를 공유하세요: 친구가 3일 연속 학습을 달성하면 나는 +30 XP와 프리미엄 3일 무료, 친구는 +15 XP를 받습니다.",
    yourCodeLabel: '내 초대 코드',
    copyBtn: '복사',
    copiedLabel: '복사됨!',
    linkLabel: '초대 링크',
    invitedStatTpl: (n) => `${n}명 초대함`,
    rewardedStatTpl: (n) => `보상 ${n}회 획득`,
    listEmpty: "아직 아무도 초대하지 않았습니다.",
    listEmptySub: '링크를 공유하면 초대한 사람이 여기에 표시됩니다.',
    pendingStatus: '대기 중',
    rewardedStatus: '보상 완료',
    loading: '불러오는 중…',
    anonymousUser: '익명 사용자',
  },
  zh: {
    title: '邀请好友',
    desc: "分享你的邀请码：好友连续学习满 3 天后，你将获得 +30 XP 和 3 天免费高级会员，好友获得 +15 XP。",
    yourCodeLabel: '我的邀请码',
    copyBtn: '复制',
    copiedLabel: '已复制！',
    linkLabel: '邀请链接',
    invitedStatTpl: (n) => `已邀请 ${n} 人`,
    rewardedStatTpl: (n) => `已获得 ${n} 次奖励`,
    listEmpty: "你还没有邀请任何人。",
    listEmptySub: '分享链接后，你邀请的人会列在这里。',
    pendingStatus: '待处理',
    rewardedStatus: '已奖励',
    loading: '加载中…',
    anonymousUser: '匿名用户',
  },
  nl: { title: "Een vriend uitnodigen", desc: "Deel je code: zodra je vriend een reeks van 3 dagen haalt, krijg jij +30 XP en 3 dagen gratis Premium, en je vriend +15 XP.", yourCodeLabel: "Jouw uitnodigingscode", copyBtn: "Kopiëren", copiedLabel: "Gekopieerd!", linkLabel: "Uitnodigingslink", invitedStatTpl: (n) => `${n} personen uitgenodigd`, rewardedStatTpl: (n) => `${n} beloningen verdiend`, listEmpty: "Je hebt nog niemand uitgenodigd.", listEmptySub: "Mensen die je uitnodigt, worden hier weergegeven zodra je je link deelt.", pendingStatus: "In afwachting", rewardedStatus: "Beloond", loading: "Laden…", anonymousUser: "Anonieme gebruiker" },
  de: {
    title: 'Freund einladen',
    desc: 'Teile deinen Code: Sobald dein Freund eine 3-Tage-Serie erreicht, erhältst du +30 XP und 3 Tage kostenloses Premium, er/sie +15 XP.',
    yourCodeLabel: 'Dein Einladungscode',
    copyBtn: 'Kopieren',
    copiedLabel: 'Kopiert!',
    linkLabel: 'Einladungslink',
    invitedStatTpl: (n) => `${n} Personen eingeladen`,
    rewardedStatTpl: (n) => `${n} Belohnungen erhalten`,
    listEmpty: 'Du hast noch niemanden eingeladen.',
    listEmptySub: 'Eingeladene Personen erscheinen hier, sobald du deinen Link teilst.',
    pendingStatus: 'Ausstehend',
    rewardedStatus: 'Belohnt',
    loading: 'Lädt…',
    anonymousUser: 'Anonymer Nutzer',
  },
  fr: {
    title: 'Invite un ami',
    desc: 'Partage ton code : quand ton ami atteint une série de 3 jours, tu reçois +30 XP et 3 jours de Premium gratuit, il/elle reçoit +15 XP.',
    yourCodeLabel: "Ton code d'invitation",
    copyBtn: 'Copier',
    copiedLabel: 'Copié !',
    linkLabel: "Lien d'invitation",
    invitedStatTpl: (n) => `${n} personnes invitées`,
    rewardedStatTpl: (n) => `${n} récompenses obtenues`,
    listEmpty: "Tu n'as invité personne pour l'instant.",
    listEmptySub: 'Les personnes que tu invites apparaîtront ici une fois ton lien partagé.',
    pendingStatus: 'En attente',
    rewardedStatus: 'Récompensé',
    loading: 'Chargement…',
    anonymousUser: 'Utilisateur anonyme',
  },
  es: {
    title: 'Invita a un amigo',
    desc: 'Comparte tu código: cuando tu amigo llegue a una racha de 3 días, tú recibes +30 XP y 3 días de Premium gratis, y él/ella +15 XP.',
    yourCodeLabel: 'Tu código de invitación',
    copyBtn: 'Copiar',
    copiedLabel: '¡Copiado!',
    linkLabel: 'Enlace de invitación',
    invitedStatTpl: (n) => `${n} personas invitadas`,
    rewardedStatTpl: (n) => `${n} recompensas obtenidas`,
    listEmpty: 'Todavía no has invitado a nadie.',
    listEmptySub: 'Las personas que invites aparecerán aquí en cuanto compartas tu enlace.',
    pendingStatus: 'Pendiente',
    rewardedStatus: 'Recompensado',
    loading: 'Cargando…',
    anonymousUser: 'Usuario anónimo',
  },
  it: {
    title: 'Invita un amico',
    desc: "Condividi il tuo codice: quando il tuo amico raggiunge una serie di 3 giorni, tu ricevi +30 XP e 3 giorni di Premium gratis, lui/lei +15 XP.",
    yourCodeLabel: 'Il tuo codice invito',
    copyBtn: 'Copia',
    copiedLabel: 'Copiato!',
    linkLabel: 'Link di invito',
    invitedStatTpl: (n) => `${n} persone invitate`,
    rewardedStatTpl: (n) => `${n} premi ottenuti`,
    listEmpty: 'Non hai ancora invitato nessuno.',
    listEmptySub: 'Le persone che inviti verranno elencate qui una volta condiviso il link.',
    pendingStatus: 'In attesa',
    rewardedStatus: 'Premiato',
    loading: 'Caricamento…',
    anonymousUser: 'Utente anonimo',
  },
  ar: {
    title: 'ادعُ صديقًا',
    desc: 'شارك رمزك: عندما يصل صديقك إلى سلسلة 3 أيام، تحصل أنت على +30 نقطة خبرة و3 أيام بريميوم مجانًا، ويحصل هو/هي على +15 نقطة خبرة.',
    yourCodeLabel: 'رمز الدعوة الخاص بك',
    copyBtn: 'نسخ',
    copiedLabel: 'تم النسخ!',
    linkLabel: 'رابط الدعوة',
    invitedStatTpl: (n) => `تمت دعوة ${n} شخص`,
    rewardedStatTpl: (n) => `تم الحصول على ${n} مكافأة`,
    listEmpty: 'لم تدعُ أحدًا بعد.',
    listEmptySub: 'سيتم إدراج الأشخاص الذين تدعوهم هنا بمجرد مشاركة رابطك.',
    pendingStatus: 'قيد الانتظار',
    rewardedStatus: 'تمت المكافأة',
    loading: 'جارٍ التحميل…',
    anonymousUser: 'مستخدم مجهول',
  },
  ru: {
    title: 'Пригласи друга',
    desc: 'Поделись своим кодом: когда у твоего друга серия достигнет 3 дней, ты получишь +30 XP и 3 дня бесплатного Premium, а он/она — +15 XP.',
    yourCodeLabel: 'Твой код приглашения',
    copyBtn: 'Копировать',
    copiedLabel: 'Скопировано!',
    linkLabel: 'Ссылка-приглашение',
    invitedStatTpl: (n) => `Приглашено: ${n}`,
    rewardedStatTpl: (n) => `Наград получено: ${n}`,
    listEmpty: 'Вы пока никого не пригласили.',
    listEmptySub: 'Приглашённые вами люди появятся здесь после того, как вы поделитесь ссылкой.',
    pendingStatus: 'Ожидание',
    rewardedStatus: 'Награждён',
    loading: 'Загрузка…',
    anonymousUser: 'Анонимный пользователь',
  },
  ja: {
    title: '友達を招待',
    desc: 'コードをシェアしよう:友達が3日連続の記録を達成すると、あなたに+30 XPと3日間の無料プレミアム、友達に+15 XPが付与されます。',
    yourCodeLabel: 'あなたの招待コード',
    copyBtn: 'コピー',
    copiedLabel: 'コピーしました!',
    linkLabel: '招待リンク',
    invitedStatTpl: (n) => `${n}人を招待済み`,
    rewardedStatTpl: (n) => `${n}件の報酬を獲得`,
    listEmpty: 'まだ誰も招待していません。',
    listEmptySub: 'リンクをシェアすると、招待した人がここに表示されます。',
    pendingStatus: '保留中',
    rewardedStatus: '報酬付与済み',
    loading: '読み込み中…',
    anonymousUser: '匿名ユーザー',
  },
  pt: {
    title: 'Convida um Amigo',
    desc: 'Partilha o teu código: quando o teu amigo atingir uma sequência de 3 dias, tu ganhas +30 XP e 3 dias de Premium grátis, e ele/ela ganha +15 XP.',
    yourCodeLabel: 'O teu Código de Convite',
    copyBtn: 'Copiar',
    copiedLabel: 'Copiado!',
    linkLabel: 'Link de Convite',
    invitedStatTpl: (n) => `${n} pessoas convidadas`,
    rewardedStatTpl: (n) => `${n} recompensas ganhas`,
    listEmpty: 'Ainda não convidaste ninguém.',
    listEmptySub: 'As pessoas que convidares aparecerão aqui assim que partilhares o teu link.',
    pendingStatus: 'Pendente',
    rewardedStatus: 'Recompensado',
    loading: 'A carregar…',
    anonymousUser: 'Utilizador anónimo',
  },
};

// İlerleme sıfırlama (3 Kasım 2026 kullanıcı isteği) — DELETE_ACCOUNT_LABELS
// ile AYNI yerel-i18n deseni, ayrı bir "tehlikeli bölge" kutusu (hesabı
// SİLMEZ, sadece ilerlemeyi sıfırlar, bkz. backend reset_progress).
const RESET_PROGRESS_LABELS: Record<
  Locale,
  { title: string; desc: string; button: string; confirm: string; error: string; success: string }
> = {
  tr: { title: 'İlerlemeyi Sıfırla', desc: 'Kelime havuzunu, seviyeni, çalışma programını ve çalışma notlarını baştan başlat. Hesabın, aboneliğin ve arkadaşların silinmez — bu işlem geri alınamaz.', button: 'Tüm Verilerimi Sıfırla', confirm: 'Kelime havuzun, seviyen, çalışma programın ve çalışma notların kalıcı olarak silinecek. Hesabın silinmeyecek ama bu işlem GERİ ALINAMAZ. Devam etmek istiyor musun?', error: 'Sıfırlama işlemi tamamlanamadı, lütfen tekrar dene.', success: 'Tüm ilerleme verilerin sıfırlandı.' },
  en: { title: 'Reset Progress', desc: 'Start your word pool, level, study program and study notes from scratch. Your account, subscription and friends are kept — this cannot be undone.', button: 'Reset All My Data', confirm: 'Your word pool, level, study program and study notes will be permanently deleted. Your account will NOT be deleted, but this cannot be undone. Continue?', error: 'Could not reset your progress, please try again.', success: 'All your progress has been reset.' },
  ko: { title: '진행 상황 초기화', desc: '단어 풀, 레벨, 학습 프로그램, 학습 노트를 처음부터 다시 시작합니다. 계정, 구독, 친구는 유지됩니다 — 되돌릴 수 없습니다.', button: '내 모든 데이터 초기화', confirm: '단어 풀, 레벨, 학습 프로그램, 학습 노트가 영구적으로 삭제됩니다. 계정은 삭제되지 않지만 되돌릴 수 없습니다. 계속할까요?', error: '진행 상황을 초기화하지 못했습니다. 다시 시도해 주세요.', success: '모든 진행 상황이 초기화되었습니다.' },
  zh: { title: '重置进度', desc: '从头开始你的词库、等级、学习计划和学习笔记。你的账号、订阅和好友会保留——此操作无法撤销。', button: '重置我的所有数据', confirm: '你的词库、等级、学习计划和学习笔记将被永久删除。你的账号不会被删除，但此操作无法撤销。继续吗？', error: '无法重置你的进度，请重试。', success: '你的所有进度已重置。' },
  nl: { title: "Voortgang resetten", desc: "Begin je woordenpool, niveau, studieprogramma en studienotities helemaal opnieuw. Je account, abonnement en vrienden blijven behouden — dit kan niet ongedaan worden gemaakt.", button: "Al mijn gegevens resetten", confirm: "Je woordenpool, niveau, studieprogramma en studienotities worden definitief verwijderd. Je account wordt NIET verwijderd, maar dit kan niet ongedaan worden gemaakt. Doorgaan?", error: "Je voortgang kon niet worden gereset, probeer het opnieuw.", success: "Al je voortgang is gereset." },
  de: { title: 'Fortschritt zurücksetzen', desc: 'Setze deinen Wortpool, dein Niveau, deinen Lernplan und deine Lernnotizen zurück. Konto, Abo und Freunde bleiben erhalten — dies kann nicht rückgängig gemacht werden.', button: 'Alle meine Daten zurücksetzen', confirm: 'Dein Wortpool, Niveau, Lernplan und deine Lernnotizen werden dauerhaft gelöscht. Dein Konto wird NICHT gelöscht, aber dies kann nicht rückgängig gemacht werden. Fortfahren?', error: 'Fortschritt konnte nicht zurückgesetzt werden, bitte versuche es erneut.', success: 'Dein gesamter Fortschritt wurde zurückgesetzt.' },
  fr: { title: 'Réinitialiser la progression', desc: 'Repars de zéro pour ta liste de mots, ton niveau, ton programme d\'étude et tes notes d\'étude. Ton compte, ton abonnement et tes amis sont conservés — cette action est irréversible.', button: 'Réinitialiser toutes mes données', confirm: 'Ta liste de mots, ton niveau, ton programme et tes notes d\'étude seront définitivement supprimés. Ton compte ne sera PAS supprimé, mais cette action est irréversible. Continuer ?', error: 'Impossible de réinitialiser la progression, réessaie.', success: 'Toute ta progression a été réinitialisée.' },
  es: { title: 'Restablecer progreso', desc: 'Empieza de cero tu lista de palabras, tu nivel, tu programa de estudio y tus notas de estudio. Tu cuenta, suscripción y amigos se mantienen — esta acción no se puede deshacer.', button: 'Restablecer todos mis datos', confirm: 'Tu lista de palabras, nivel, programa y notas de estudio se eliminarán permanentemente. Tu cuenta NO se eliminará, pero esto no se puede deshacer. ¿Continuar?', error: 'No se pudo restablecer el progreso, inténtalo de nuevo.', success: 'Se ha restablecido todo tu progreso.' },
  it: { title: 'Ripristina progressi', desc: 'Ricomincia da zero il tuo elenco parole, livello, programma di studio e note di studio. Account, abbonamento e amici vengono mantenuti — questa azione è irreversibile.', button: 'Ripristina tutti i miei dati', confirm: 'Il tuo elenco parole, livello, programma e note di studio verranno eliminati permanentemente. Il tuo account NON verrà eliminato, ma questa azione non può essere annullata. Continuare?', error: 'Impossibile ripristinare i progressi, riprova.', success: 'Tutti i tuoi progressi sono stati ripristinati.' },
  ar: { title: 'إعادة تعيين التقدم', desc: 'ابدأ من جديد في مخزون الكلمات ومستواك وبرنامج دراستك وملاحظات دراستك. يتم الاحتفاظ بحسابك واشتراكك وأصدقائك — لا يمكن التراجع عن هذا الإجراء.', button: 'إعادة تعيين جميع بياناتي', confirm: 'سيتم حذف مخزون كلماتك ومستواك وبرنامج دراستك وملاحظات دراستك نهائيًا. لن يتم حذف حسابك، لكن لا يمكن التراجع عن هذا. هل تريد المتابعة؟', error: 'تعذرت إعادة تعيين التقدم، حاول مرة أخرى.', success: 'تمت إعادة تعيين كل تقدمك.' },
  ru: { title: 'Сбросить прогресс', desc: 'Начни заново свой словарный запас, уровень, программу обучения и учебные заметки. Аккаунт, подписка и друзья сохраняются — это действие необратимо.', button: 'Сбросить все мои данные', confirm: 'Твой словарный запас, уровень, программа обучения и учебные заметки будут безвозвратно удалены. Аккаунт удалён НЕ будет, но это действие необратимо. Продолжить?', error: 'Не удалось сбросить прогресс, попробуйте снова.', success: 'Весь твой прогресс сброшен.' },
  ja: { title: '進捗をリセット', desc: '単語プール、レベル、学習プログラム、学習メモを最初からやり直します。アカウント、サブスクリプション、友達は保持されます — この操作は取り消せません。', button: 'すべてのデータをリセット', confirm: '単語プール、レベル、学習プログラム、学習メモが完全に削除されます。アカウントは削除されませんが、この操作は取り消せません。続けますか?', error: '進捗をリセットできませんでした。もう一度お試しください。', success: 'すべての進捗がリセットされました。' },
  pt: { title: 'Repor Progresso', desc: 'Recomeça do zero a tua lista de palavras, nível, programa de estudo e notas de estudo. A tua conta, subscrição e amigos são mantidos — esta ação não pode ser desfeita.', button: 'Repor Todos os Meus Dados', confirm: 'A tua lista de palavras, nível, programa e notas de estudo serão eliminados permanentemente. A tua conta NÃO será eliminada, mas isto não pode ser desfeito. Continuar?', error: 'Não foi possível repor o progresso, tenta novamente.', success: 'Todo o teu progresso foi reposto.' },
};

// Hesap silme (Google Play Data Safety / Apple hesap silme politikası) —
// BLOCK_LABELS'teki aynı yerel-i18n deseni (merkezi i18n.tsx'e dokunmadan).
const DELETE_ACCOUNT_LABELS: Record<
  Locale,
  { title: string; desc: string; button: string; confirm: string; error: string }
> = {
  tr: { title: 'Tehlikeli Bölge', desc: 'Hesabını ve tüm verilerini (kelimeler, ilerleme, mesajlar) kalıcı olarak sil. Bu işlem geri alınamaz.', button: 'Hesabımı Sil', confirm: 'Hesabını kalıcı olarak silmek istediğine emin misin? Bu işlem GERİ ALINAMAZ.', error: 'Hesap silinemedi, lütfen tekrar dene.' },
  en: { title: 'Danger Zone', desc: 'Permanently delete your account and all your data (words, progress, messages). This cannot be undone.', button: 'Delete My Account', confirm: 'Are you sure you want to permanently delete your account? This CANNOT be undone.', error: 'Could not delete your account, please try again.' },
  ko: { title: '위험 구역', desc: '계정과 모든 데이터(단어, 진행 상황, 메시지)를 영구적으로 삭제합니다. 되돌릴 수 없습니다.', button: '내 계정 삭제', confirm: '계정을 영구적으로 삭제할까요? 되돌릴 수 없습니다.', error: '계정을 삭제하지 못했습니다. 다시 시도해 주세요.' },
  zh: { title: '危险区域', desc: '永久删除你的账号和所有数据（单词、进度、消息）。此操作无法撤销。', button: '删除我的账号', confirm: '确定要永久删除你的账号吗？此操作无法撤销。', error: '无法删除你的账号，请重试。' },
  nl: { title: "Gevarenzone", desc: "Verwijder je account en al je gegevens (woorden, voortgang, berichten) definitief. Dit kan niet ongedaan worden gemaakt.", button: "Mijn account verwijderen", confirm: "Weet je zeker dat je je account definitief wilt verwijderen? Dit kan NIET ongedaan worden gemaakt.", error: "Je account kon niet worden verwijderd, probeer het opnieuw." },
  de: { title: 'Gefahrenzone', desc: 'Lösche dein Konto und alle deine Daten (Wörter, Fortschritt, Nachrichten) dauerhaft. Dies kann nicht rückgängig gemacht werden.', button: 'Konto löschen', confirm: 'Möchtest du dein Konto wirklich dauerhaft löschen? Dies kann NICHT rückgängig gemacht werden.', error: 'Konto konnte nicht gelöscht werden, bitte versuche es erneut.' },
  fr: { title: 'Zone de danger', desc: 'Supprime définitivement ton compte et toutes tes données (mots, progression, messages). Cette action est irréversible.', button: 'Supprimer mon compte', confirm: 'Es-tu sûr de vouloir supprimer définitivement ton compte ? Cette action est IRRÉVERSIBLE.', error: "Impossible de supprimer le compte, réessaie." },
  es: { title: 'Zona de peligro', desc: 'Elimina permanentemente tu cuenta y todos tus datos (palabras, progreso, mensajes). Esta acción no se puede deshacer.', button: 'Eliminar mi cuenta', confirm: '¿Seguro que quieres eliminar tu cuenta permanentemente? Esto NO se puede deshacer.', error: 'No se pudo eliminar la cuenta, inténtalo de nuevo.' },
  it: { title: 'Zona pericolosa', desc: 'Elimina definitivamente il tuo account e tutti i tuoi dati (parole, progressi, messaggi). Questa azione è irreversibile.', button: 'Elimina il mio account', confirm: 'Sei sicuro di voler eliminare definitivamente il tuo account? Questa azione NON può essere annullata.', error: "Impossibile eliminare l'account, riprova." },
  ar: { title: 'منطقة الخطر', desc: 'احذف حسابك وجميع بياناتك (الكلمات، التقدم، الرسائل) نهائيًا. لا يمكن التراجع عن هذا الإجراء.', button: 'حذف حسابي', confirm: 'هل أنت متأكد أنك تريد حذف حسابك نهائيًا؟ لا يمكن التراجع عن هذا.', error: 'تعذر حذف الحساب، حاول مرة أخرى.' },
  ru: { title: 'Опасная зона', desc: 'Безвозвратно удалите свой аккаунт и все данные (слова, прогресс, сообщения). Это действие нельзя отменить.', button: 'Удалить аккаунт', confirm: 'Вы уверены, что хотите безвозвратно удалить аккаунт? Это действие НЕЛЬЗЯ отменить.', error: 'Не удалось удалить аккаунт, попробуйте снова.' },
  ja: { title: '危険ゾーン', desc: 'アカウントとすべてのデータ(単語、進捗、メッセージ)を完全に削除します。この操作は取り消せません。', button: 'アカウントを削除', confirm: '本当にアカウントを完全に削除しますか?この操作は取り消せません。', error: 'アカウントを削除できませんでした。もう一度お試しください。' },
  pt: { title: 'Zona de Perigo', desc: 'Elimina permanentemente a tua conta e todos os teus dados (palavras, progresso, mensagens). Esta ação não pode ser desfeita.', button: 'Eliminar a Minha Conta', confirm: 'Tens a certeza de que queres eliminar permanentemente a tua conta? Esta ação NÃO PODE ser desfeita.', error: 'Não foi possível eliminar a conta, tenta novamente.' },
};

export default function ProfilePage() {
  const { t, locale } = useLocale();
  const bt = BLOCK_LABELS[locale] ?? BLOCK_LABELS.en;
  const dt = DELETE_ACCOUNT_LABELS[locale] ?? DELETE_ACCOUNT_LABELS.en;
  const rpt = RESET_PROGRESS_LABELS[locale] ?? RESET_PROGRESS_LABELS.en;
  const rt = REFERRAL_LABELS[locale] ?? REFERRAL_LABELS.en;
  const router = useRouter();
  const { updateUser, logout } = useAuth();
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState('');
  const [resettingProgress, setResettingProgress] = useState(false);
  const [resetProgressError, setResetProgressError] = useState('');
  const [resetProgressDone, setResetProgressDone] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [dailyGoal, setDailyGoal] = useState(10);
  const [nativeLang, setNativeLang] = useState('tr');
  const [learningLang, setLearningLang] = useState('en');
  const [languages, setLanguages] = useState<Language[]>([]);
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [langError, setLangError] = useState('');

  // ── Öğrenilen diller (Kullanıcı Madde 2: çoklu dil öğrenme) ──
  const [userLangs, setUserLangs] = useState<UserLanguage[]>([]);
  const [langsLoading, setLangsLoading] = useState(true);
  const [showAddLangModal, setShowAddLangModal] = useState(false);
  const [addLangCode, setAddLangCode] = useState('');
  const [langActionError, setLangActionError] = useState('');
  const [langActionLoading, setLangActionLoading] = useState(false);

  // ── Engellenenler (Madde 6, Faz 2) ──
  const [blockedUsers, setBlockedUsers] = useState<UserCard[]>([]);
  const [blockedLoading, setBlockedLoading] = useState(true);
  const [blockedActionError, setBlockedActionError] = useState('');
  const [unblockBusyId, setUnblockBusyId] = useState<string | null>(null);

  // ── Referans/Davet Programı (V2 öncelik #8) ──
  const [referrals, setReferrals] = useState<ReferralsSummary | null>(null);
  const [referralsLoading, setReferralsLoading] = useState(true);
  const [copiedField, setCopiedField] = useState<'code' | 'link' | null>(null);

  useEffect(() => {
    authApi.getMe()
      .then((u) => {
        setUser(u);
        setDisplayName(u.display_name ?? '');
        setUsername(u.username ?? '');
        setEmail(u.email ?? '');
        setDailyGoal(u.daily_goal ?? 10);
        setNativeLang(u.native_lang ?? 'tr');
        setLearningLang(u.learning_lang ?? 'en');
      })
      .catch(() => setError(t('profileLoadError')))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    languagesApi.getAll()
      .then(setLanguages)
      .catch(() => setLanguages([
        { code: 'en', name_native: 'English', name_en: 'English', flag_emoji: '🇬🇧', is_active: true },
        { code: 'tr', name_native: 'Türkçe', name_en: 'Turkish', flag_emoji: '🇹🇷', is_active: true },
      ]));
  }, []);

  const loadUserLangs = () => {
    setLangsLoading(true);
    userLanguagesApi.getAll()
      .then(setUserLangs)
      .catch(() => {})
      .finally(() => setLangsLoading(false));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mount/parametre değişiminde veri çekme (fetch-on-effect) deseni; senkron setState çağrısı kasıtlı, davranış değiştirilmedi
    loadUserLangs();
  }, []);

  const loadBlocked = () => {
    setBlockedLoading(true);
    socialApi.getBlockedUsers()
      .then(setBlockedUsers)
      .catch(() => {})
      .finally(() => setBlockedLoading(false));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mount/parametre değişiminde veri çekme (fetch-on-effect) deseni; senkron setState çağrısı kasıtlı, davranış değiştirilmedi
    loadBlocked();
  }, []);

  useEffect(() => {
    referralsApi.getMine()
      .then(setReferrals)
      .catch(() => {})
      .finally(() => setReferralsLoading(false));
  }, []);

  const referralLink = referrals?.referral_code && typeof window !== 'undefined'
    ? `${window.location.origin}/register?ref=${referrals.referral_code}`
    : '';

  const handleCopyReferral = async (field: 'code' | 'link') => {
    const value = field === 'code' ? (referrals?.referral_code ?? '') : referralLink;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Panoya erişim engellenmişse (izin yok, http vb.) sessizce yok say —
      // kullanıcı kodu/linki yine de gözle kopyalayabilir.
    }
  };

  const handleUnblock = async (card: UserCard) => {
    if (!window.confirm(bt.unblockConfirm)) return;
    setUnblockBusyId(card.id);
    setBlockedActionError('');
    try {
      await socialApi.unblockUser(card.id);
      loadBlocked();
    } catch (err) {
      setBlockedActionError(errorDetail(err) || bt.error);
    } finally {
      setUnblockBusyId(null);
    }
  };

  // İlerleme sıfırlama — hesap SİLİNMİYOR (handleDeleteAccount'tan farklı
  // olarak logout/yönlendirme yok), sadece backend reset-progress çağrılıp
  // sayfa reload edilerek tüm sorgu cache'leri (XP/CEFR/kelime havuzu vb.)
  // tazeleniyor.
  const handleResetProgress = async () => {
    if (!window.confirm(rpt.confirm)) return;
    setResettingProgress(true);
    setResetProgressError('');
    try {
      await authApi.resetProgress();
      setResetProgressDone(true);
      setTimeout(() => window.location.reload(), 1200);
    } catch (err) {
      setResetProgressError(errorDetail(err) || rpt.error);
      setResettingProgress(false);
    }
  };

  // Hesap silme — geri alınamaz olduğu için sayfadaki diğer yıkıcı işlemlerle
  // (handleUnblock) aynı window.confirm deseni kullanılıyor. Backend zaten
  // Supabase auth kullanıcısını silip tüm ilişkili verileri temizliyor
  // (bkz. backend/app/api/routes/auth.py delete_account); burada sadece
  // yerel oturumu temizleyip login'e yönlendirmek yeterli.
  const handleDeleteAccount = async () => {
    if (!window.confirm(dt.confirm)) return;
    setDeletingAccount(true);
    setDeleteAccountError('');
    try {
      await authApi.deleteAccount();
      logout();
      router.replace('/login');
    } catch (err) {
      setDeleteAccountError(errorDetail(err) || dt.error);
      setDeletingAccount(false);
    }
  };

  const handleSetActiveLang = async (code: string) => {
    setLangActionError('');
    setLangActionLoading(true);
    try {
      await userLanguagesApi.setActive(code);
      loadUserLangs();
      const me = await authApi.getMe();
      setUser(me);
      setLearningLang(me.learning_lang ?? code);
      updateUser(me);
    } catch (err) {
      setLangActionError(errorDetail(err) || t('setActiveFailed'));
    } finally {
      setLangActionLoading(false);
    }
  };

  const handleRemoveLang = async (lang: UserLanguage) => {
    setLangActionError('');
    if (lang.is_active) {
      setLangActionError(t('cannotRemoveActiveLanguageError'));
      return;
    }
    if (!window.confirm(t('removeLanguageConfirm'))) return;
    setLangActionLoading(true);
    try {
      await userLanguagesApi.remove(lang.learning_lang);
      loadUserLangs();
    } catch (err) {
      setLangActionError(errorDetail(err) || t('removeLanguageFailed'));
    } finally {
      setLangActionLoading(false);
    }
  };

  const handleAddLang = async () => {
    if (!addLangCode) return;
    setLangActionError('');
    if (userLangs.some((l) => l.learning_lang === addLangCode)) {
      setLangActionError(t('languageAlreadyAddedError'));
      return;
    }
    setLangActionLoading(true);
    try {
      await userLanguagesApi.add(addLangCode);
      setShowAddLangModal(false);
      setAddLangCode('');
      loadUserLangs();
    } catch (err) {
      setLangActionError(errorDetail(err) || t('addLanguageFailed'));
    } finally {
      setLangActionLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLangError('');

    if (nativeLang === learningLang) {
      setLangError(t('sameLangError'));
      return;
    }

    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        display_name: displayName.trim() || undefined,
        daily_goal: dailyGoal,
      };
      // Sadece değişenleri gönder
      if (username.trim() && username.trim() !== user?.username) payload.username = username.trim();
      if (email.trim() && email.trim() !== user?.email) payload.email = email.trim();
      if (password.trim()) payload.password = password.trim();
      if (nativeLang !== user?.native_lang) payload.native_lang = nativeLang;
      if (learningLang !== user?.learning_lang) payload.learning_lang = learningLang;

      const updated = await authApi.updateProfile(payload);
      setUser(updated);
      setPassword('');
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);

      // Auth store'u güncelle — LocaleProvider user.native_lang'i buradan okuyor,
      // böylece arayüz dili sayfa yenilemeden anında değişir.
      updateUser(updated);
      loadUserLangs();
    } catch (err) {
      setError(errorDetail(err) || t('saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-6 text-sm text-gray-400">{t('loading')}</div>;

  const inputCls = "w-full h-11 border border-gray-200 dark:border-slate-700 bg-gray-50/70 dark:bg-slate-800 text-gray-900 dark:text-slate-100 rounded-xl px-3.5 text-sm placeholder:text-gray-400 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-[#378ADD] focus:border-transparent transition";
  const selectCls = inputCls + " appearance-auto";
  const cardCls = "rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-5 md:p-6";
  const titleCls = "flex items-center gap-2 text-sm font-bold text-gray-800 dark:text-slate-100";
  const iconBox = (c: string) => `w-8 h-8 rounded-lg flex items-center justify-center ${c}`;
  const labelCls = "flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1.5";
  const shownName = displayName.trim() || user?.display_name || user?.username || '';
  const initial = (shownName || user?.email || '?').charAt(0).toUpperCase();

  return (
    <div className="mx-auto w-full max-w-6xl p-4 md:p-6 space-y-6 pb-10">
      <GameStyles />

      {/* Kimlik şeridi (16 Aralık 2026 yeniden tasarım) */}
      <div className="relative overflow-hidden rounded-3xl p-5 md:p-7 text-white shadow-md" style={{ background: 'linear-gradient(120deg,#378ADD 0%,#6D5BD0 60%,#8B5CF6 100%)' }}>
        <div className="flex flex-wrap items-center gap-4 md:gap-5">
          <AvatarPicker
            url={user?.avatar_url}
            initial={initial}
            onChange={(avatar_url) => {
              setUser((u) => (u ? { ...u, avatar_url } : u));
              updateUser({ avatar_url });
            }}
          />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl md:text-3xl font-extrabold leading-tight truncate">{shownName || t('profile')}</h1>
            <p className="text-sm text-white/85 truncate">{user?.username ? `@${user.username} · ` : ''}{user?.email}</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold capitalize">{t('roleLabel')}: {user?.role ?? '—'}</span>
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">{t('memberSinceLabel')}: {user?.created_at ? new Date(user.created_at).toLocaleDateString(locale) : '—'}</span>
            </div>
          </div>
          <div className="hidden md:flex -space-x-3 shrink-0">
            <Mascot who="lexo" pose="merhaba" size={80} className="lx-float" />
            <Mascot who="lexa" pose="mutlu" size={80} className="lx-float" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Sol: düzenleme formu + rozetler */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSave} className={`${cardCls} space-y-6`}>
            <h2 className={titleCls}><span className={iconBox('bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300')}><UserRound className="w-4 h-4" /></span>{t('accountInfoTitle')}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}><User className="w-3.5 h-3.5" />{t('displayNameLabel')}</label>
                <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Ahmet Yılmaz" maxLength={60} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}><AtSign className="w-3.5 h-3.5" />{t('usernameLabel')}</label>
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="kullaniciadi" maxLength={50} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}><Mail className="w-3.5 h-3.5" />{t('emailLabel')}</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ornek@email.com" className={inputCls} />
                <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-1">{t('emailChangeHint')}</p>
              </div>
              <div>
                <label className={labelCls}><Lock className="w-3.5 h-3.5" />{t('newPasswordLabel')}</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('newPasswordPlaceholder')} className={`${inputCls} pr-10`} />
                  <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Dil tercihleri — arayüz dili (native_lang) + öğrenme dili (learning_lang) */}
            <div className="border-t border-gray-100 dark:border-slate-800 pt-5">
              <h3 className={`${titleCls} mb-3`}><span className={iconBox('bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300')}><Globe className="w-4 h-4" /></span>{t('interfaceLanguageLabel')}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}><Globe className="w-3.5 h-3.5" />{t('nativeLangSelectLabel')}</label>
                  <select value={nativeLang} onChange={(e) => setNativeLang(e.target.value)} className={selectCls}>
                    {/* Mevcut değer listede kalsın (ör. daha önce ja/pt seçmiş kullanıcı için) */}
                    {languages.filter((l) => UI_SUPPORTED_CODES.has(l.code) || l.code === nativeLang).map((l) => (
                      <option key={l.code} value={l.code}>{l.flag_emoji} {l.name_native}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}><GraduationCap className="w-3.5 h-3.5" />{t('learningLangSelectLabel')}</label>
                  <select value={learningLang} onChange={(e) => setLearningLang(e.target.value)} className={selectCls}>
                    {languages.map((l) => (
                      <option key={l.code} value={l.code}>{l.flag_emoji} {l.name_native}</option>
                    ))}
                  </select>
                </div>
              </div>
              {langError && <p className="text-xs text-red-600 mt-2">{langError}</p>}
            </div>

            {/* Günlük hedef */}
            <div className="border-t border-gray-100 dark:border-slate-800 pt-5">
              <h3 className={`${titleCls} mb-3`}><span className={iconBox('bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300')}><Target className="w-4 h-4" /></span>{t('dailyGoalLabel')}</h3>
              <div className="flex items-center gap-4">
                <span className="text-xs text-gray-400 w-4 text-right">1</span>
                <input type="range" min={1} max={50} value={dailyGoal} onChange={(e) => setDailyGoal(Number(e.target.value))} className="flex-1 h-2 accent-[#378ADD]" />
                <span className="text-xs text-gray-400 w-5">50</span>
                <span className="w-16 text-center text-xl font-extrabold text-white rounded-xl py-1.5" style={{ background: 'linear-gradient(135deg,#378ADD,#6D5BD0)' }}>{dailyGoal}</span>
              </div>
            </div>

            {error && <p className="text-sm text-red-600 bg-red-50 dark:bg-red-500/10 rounded-xl px-3 py-2">{error}</p>}

            <button type="submit" disabled={saving} className="w-full h-12 flex items-center justify-center gap-2 disabled:opacity-50 text-white rounded-xl text-sm font-bold shadow-sm hover:brightness-110 transition" style={{ background: 'linear-gradient(120deg,#378ADD,#6D5BD0)' }}>
              {saved ? <><CheckCircle className="w-4 h-4" /> {t('savedLabel')}</> : <><Save className="w-4 h-4" />{saving ? t('savingBtn') : t('saveBtn')}</>}
            </button>
          </form>

          <BadgeShowcase />
        </div>

        {/* Sağ: diller, davet, engellenenler */}
        <div className="space-y-6">
          {/* Dillerim — birden fazla öğrenme dili yönetimi (Kullanıcı Madde 2) */}
          <div className={`${cardCls} space-y-4`}>
            <div className="flex items-center justify-between gap-2">
              <h2 className={titleCls}><span className={iconBox('bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300')}><GraduationCap className="w-4 h-4" /></span>{t('myLanguagesTitle')}</h2>
              <button
                type="button"
                onClick={() => { setAddLangCode(''); setLangActionError(''); setShowAddLangModal(true); }}
                className="text-xs font-semibold text-[#378ADD] hover:text-[#2d73c4] flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-500/10 px-3 py-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> {t('addLanguageBtn')}
              </button>
            </div>

            {langsLoading ? (
              <p className="text-sm text-gray-400">{t('loading')}</p>
            ) : (
              <ul className="space-y-2">
                {userLangs.map((lang) => {
                  const meta = languages.find((l) => l.code === lang.learning_lang);
                  return (
                    <li key={lang.id} className={`rounded-xl border px-3 py-2.5 ${lang.is_active ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/10' : 'border-gray-100 dark:border-slate-800'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-sm font-medium text-gray-800 dark:text-slate-200 min-w-0">
                          <span className="text-lg leading-none">{meta?.flag_emoji}</span>
                          <span className="truncate">{meta?.name_native ?? lang.learning_lang}</span>
                          {lang.is_active && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 dark:bg-emerald-500/20 dark:text-emerald-300 rounded-full px-2 py-0.5">{t('activeBadgeLabel')}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          {!lang.is_active && (
                            <button type="button" disabled={langActionLoading} onClick={() => handleSetActiveLang(lang.learning_lang)} className="text-xs font-semibold text-[#378ADD] hover:text-[#2d73c4] disabled:opacity-50">{t('setActiveBtn')}</button>
                          )}
                          <button type="button" disabled={langActionLoading} onClick={() => handleRemoveLang(lang)} className="text-xs font-semibold text-red-500 hover:text-red-600 disabled:opacity-50">{t('removeLanguageBtn')}</button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {langActionError && <p className="text-xs text-red-600">{langActionError}</p>}
          </div>

          {/* Referans/Davet Programı — V2 öncelik #8, 12 Eylül 2026 */}
          <div className="rounded-2xl p-5 md:p-6 text-white shadow-sm space-y-4" style={{ background: 'linear-gradient(135deg,#7B5CD6,#534AB7)' }}>
            <h2 className="flex items-center gap-2 text-sm font-bold"><span className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center"><Gift className="w-4 h-4" /></span>{rt.title}</h2>
            <p className="text-xs text-white/85 leading-relaxed">{rt.desc}</p>

            {referralsLoading ? (
              <p className="text-sm text-white/70">{rt.loading}</p>
            ) : referrals?.referral_code ? (
              <>
                <div>
                  <label className="block text-[11px] font-semibold text-white/80 mb-1">{rt.yourCodeLabel}</label>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 rounded-xl px-3 py-2 text-sm font-mono tracking-widest bg-white/15 border border-white/20 text-white text-center">{referrals.referral_code}</code>
                    <button type="button" onClick={() => handleCopyReferral('code')} className="shrink-0 flex items-center gap-1.5 text-xs font-bold text-[#534AB7] bg-white hover:bg-white/90 rounded-xl px-3 py-2 transition-colors">
                      {copiedField === 'code' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedField === 'code' ? rt.copiedLabel : rt.copyBtn}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-white/80 mb-1">{rt.linkLabel}</label>
                  <div className="flex items-center gap-2">
                    <input type="text" readOnly value={referralLink} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 rounded-xl px-3 py-2 text-xs bg-white/15 border border-white/20 text-white/90 truncate" />
                    <button type="button" onClick={() => handleCopyReferral('link')} className="shrink-0 flex items-center gap-1.5 text-xs font-bold text-[#534AB7] bg-white hover:bg-white/90 rounded-xl px-3 py-2 transition-colors">
                      {copiedField === 'link' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedField === 'link' ? rt.copiedLabel : rt.copyBtn}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-white/20 px-3 py-1 font-semibold">{rt.invitedStatTpl(referrals.total_invited)}</span>
                  <span className="rounded-full bg-emerald-400/30 px-3 py-1 font-semibold">{rt.rewardedStatTpl(referrals.total_rewarded)}</span>
                </div>

                {referrals.items.length === 0 ? (
                  <div className="text-center py-1">
                    <p className="text-sm text-white/85">{rt.listEmpty}</p>
                    <p className="text-xs text-white/60 mt-1">{rt.listEmptySub}</p>
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {referrals.items.map((item, idx) => {
                      const name = item.display_name || item.username || rt.anonymousUser;
                      return (
                        <li key={`${item.created_at}-${idx}`} className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold shrink-0">{name.charAt(0).toUpperCase()}</div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold truncate">{name}</p>
                              {item.username && <p className="text-xs text-white/70 truncate">@{item.username}</p>}
                            </div>
                          </div>
                          <span className={`text-[10px] font-bold rounded-full px-2 py-0.5 shrink-0 ${item.status === 'rewarded' ? 'bg-emerald-400/30 text-emerald-50' : 'bg-amber-300/30 text-amber-50'}`}>
                            {item.status === 'rewarded' ? rt.rewardedStatus : rt.pendingStatus}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </>
            ) : null}
          </div>

          {/* Engellenenler — Madde 6, Faz 2 */}
          <div className={`${cardCls} space-y-4`}>
            <h2 className={titleCls}><span className={iconBox('bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300')}><Ban className="w-4 h-4" /></span>{bt.title}</h2>

            {blockedLoading ? (
              <p className="text-sm text-gray-400">{bt.loading}</p>
            ) : blockedUsers.length === 0 ? (
              <div className="text-center py-2">
                <p className="text-sm text-gray-500 dark:text-slate-400">{bt.empty}</p>
                <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{bt.emptySub}</p>
              </div>
            ) : (
              <ul className="space-y-2">
                {blockedUsers.map((card) => {
                  const name = card.display_name || card.username || '?';
                  return (
                    <li key={card.id} className="flex items-center justify-between rounded-xl border border-gray-100 dark:border-slate-800 px-3 py-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-semibold text-gray-500 shrink-0">{name.charAt(0).toUpperCase()}</div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-700 dark:text-slate-200 truncate">{name}</p>
                          {card.username && <p className="text-xs text-gray-400 truncate">@{card.username}</p>}
                        </div>
                      </div>
                      <button type="button" disabled={unblockBusyId === card.id} onClick={() => handleUnblock(card)} className="text-xs font-semibold text-[#378ADD] hover:text-[#2d73c4] disabled:opacity-50 shrink-0">{bt.unblockBtn}</button>
                    </li>
                  );
                })}
              </ul>
            )}

            {blockedActionError && <p className="text-xs text-red-600">{blockedActionError}</p>}
          </div>
        </div>
      </div>

      {showAddLangModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowAddLangModal(false)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-6 w-full max-w-sm space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-sm font-bold text-gray-800 dark:text-slate-100">{t('addLanguageModalTitle')}</h3>
            <div>
              <label className={labelCls}>{t('selectLanguageLabel')}</label>
              <select value={addLangCode} onChange={(e) => setAddLangCode(e.target.value)} className={selectCls}>
                <option value="">—</option>
                {languages
                  .filter((l) => !userLangs.some((ul) => ul.learning_lang === l.code))
                  .map((l) => (
                    <option key={l.code} value={l.code}>{l.flag_emoji} {l.name_native}</option>
                  ))}
              </select>
            </div>
            {langActionError && <p className="text-xs text-red-600">{langActionError}</p>}
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setShowAddLangModal(false)} className="text-xs font-semibold text-gray-500 hover:text-gray-700 dark:hover:text-slate-300 px-3 py-2">{t('cancelBtn')}</button>
              <button type="button" disabled={!addLangCode || langActionLoading} onClick={handleAddLang} className="text-xs font-bold text-white disabled:opacity-50 rounded-xl px-5 py-2" style={{ background: 'linear-gradient(120deg,#378ADD,#6D5BD0)' }}>{t('saveBtn')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Tehlikeli işlemler: ilerleme sıfırlama + hesap silme */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-amber-50 dark:bg-amber-500/10 rounded-2xl border border-amber-100 dark:border-amber-500/20 p-5 space-y-3">
          <h2 className="text-xs font-bold text-amber-600 dark:text-amber-300 uppercase tracking-wide">{rpt.title}</h2>
          <p className="text-sm text-amber-700 dark:text-amber-200/90">{rpt.desc}</p>
          {resetProgressError && <p className="text-xs text-red-600">{resetProgressError}</p>}
          {resetProgressDone && <p className="text-xs text-amber-700 dark:text-amber-200">{rpt.success}</p>}
          <button type="button" disabled={resettingProgress} onClick={handleResetProgress} className="inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50 rounded-xl px-4 py-2">
            <RotateCcw className="w-4 h-4" />
            {rpt.button}
          </button>
        </div>

        <div className="bg-red-50 dark:bg-red-500/10 rounded-2xl border border-red-100 dark:border-red-500/20 p-5 space-y-3">
          <h2 className="text-xs font-bold text-red-500 dark:text-red-300 uppercase tracking-wide">{dt.title}</h2>
          <p className="text-sm text-red-700 dark:text-red-200/90">{dt.desc}</p>
          {deleteAccountError && <p className="text-xs text-red-600">{deleteAccountError}</p>}
          <button type="button" disabled={deletingAccount} onClick={handleDeleteAccount} className="inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-xl px-4 py-2">
            <Trash2 className="w-4 h-4" />
            {dt.button}
          </button>
        </div>
      </div>
    </div>
  );
}
