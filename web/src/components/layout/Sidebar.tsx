'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, BookOpen, Layers, HelpCircle, Gamepad2,
  CalendarDays, ShieldCheck, LogOut, User, BarChart3, Crown,
  Menu, X, Users, GraduationCap, ClipboardCheck, ClipboardList,
  Radio, FileText, Swords, Trophy, Map, Award, FileBarChart2,
  Building2, MessagesSquare, Route, NotebookPen, ScanText, ChevronDown, Printer, Clapperboard, BookMarked, Sparkles, Newspaper, Share2, Timer, UserRound, Wrench, PenLine,
} from 'lucide-react';
import { FOCUS_STRINGS } from '@/lib/focusStrings';
import { CHARACTER_STRINGS } from '@/lib/characterStrings';
import { useAuth } from '@/store/auth';
import { organizationsApi } from '@/lib/api';
import { teachApi } from '@/lib/teachApi';
import { teachT } from '@/lib/teachStrings';
import { useLocale, type Locale } from '@/lib/i18n';
import { examSoon } from '@/lib/examSoon';
import { WORD_CARDS_NAV_LABEL } from '@/lib/wordCardsLocale';
import { XPBar } from '@/components/layout/XPBar';
import { ThemeSwitch } from '@/components/ui';
import { stickerT } from '@/lib/stickerPacks';
import { essayT } from '@/lib/essayStrings';
import { socialT } from '@/lib/socialLinks';
import { wordLabT } from '@/lib/wordLabStrings';
import { wordSetT } from '@/lib/wordSetStrings';
import { WLCardIcon, WLGhostIcon, WLGroupIcon, WLMapIcon, WLRadioIcon, WLTeachIcon } from '@/components/wordlab/WLIcons';

// Merkezi i18n.tsx sözlüğüne dokunmadan yerel çeviri (forgot-password/reset-password/
// verify-otp sayfalarında kullanılan güvenli desenle aynı yaklaşım).
const GAME_LABEL: Record<Locale, string> = {
  tr: 'Kelime Oyunu',
  en: 'Word Game',
  ko: '단어 게임',
  zh: '单词游戏',
  nl: "Woordenspel",
  ar: 'لعبة الكلمات',
  ru: 'Игра слов',
  de: 'Wortspiel',
  fr: 'Jeu de mots',
  es: 'Juego de palabras',
  it: 'Gioco di parole',
  ja: '単語ゲーム',
  pt: 'Jogo de Palavras',
};

// Canlı "Program Haritası" — 20 haftalık yol haritası (15 Ekim 2026 kullanıcı isteği)
const ROADMAP_LABEL: Record<Locale, string> = {
  tr: 'Program Haritası',
  en: 'Program Roadmap',
  ko: '프로그램 로드맵',
  zh: '计划路线图',
  nl: "Programmaroute",
  ar: 'خارطة البرنامج',
  ru: 'Карта программы',
  de: 'Programm-Fahrplan',
  fr: 'Feuille de route',
  es: 'Hoja de ruta',
  it: 'Tabella di marcia',
  ja: 'プログラムロードマップ',
  pt: 'Roteiro do Programa',
};

// "Çalışma Notlarım" — Takvimde Yapıldı işaretlenen günler için Gemini/
// NotebookLM ile çıkarılan konu özetlerinin saklandığı sayfa (15 Ekim 2026
// kullanıcı isteği).
const STUDY_NOTES_LABEL: Record<Locale, string> = {
  tr: 'Çalışma Notlarım',
  en: 'My Study Notes',
  ko: '내 학습 노트',
  zh: '我的学习笔记',
  nl: "Mijn studienotities",
  ar: 'ملاحظات دراستي',
  ru: 'Мои заметки',
  de: 'Meine Lernnotizen',
  fr: 'Mes notes d\'étude',
  es: 'Mis notas de estudio',
  it: 'I miei appunti',
  ja: '学習ノート',
  pt: 'Minhas Notas de Estudo',
};

// Madde 6, Faz 1 — Arkadaşlık + Takip + Profil görüntüleme
const FRIENDS_LABEL: Record<Locale, string> = {
  tr: 'Arkadaşlar',
  en: 'Friends',
  ko: '친구',
  zh: '好友',
  nl: "Vrienden",
  ar: 'الأصدقاء',
  ru: 'Друзья',
  de: 'Freunde',
  fr: 'Amis',
  es: 'Amigos',
  it: 'Amici',
  ja: '友達',
  pt: 'Amigos',
};

// V2 §6.3 Faz 3 — Gerçek Zamanlı Düello / Lig / Görev Haritası navigasyon
// etiketleri (yerel çeviri deseni — merkezi i18n.tsx'e dokunmadan, GAME_LABEL/
// FRIENDS_LABEL ile aynı yaklaşım).
const DUELS_LABEL: Record<Locale, string> = {
  tr: 'Düello', en: 'Duel',
  ko: '듀얼',
  zh: '对决',
  nl: "Duel", ar: 'مبارزة', ru: 'Дуэль', de: 'Duell',
  fr: 'Duel', es: 'Duelo', it: 'Duello', ja: 'デュエル', pt: 'Duelo',
};
const LEAGUE_LABEL: Record<Locale, string> = {
  tr: 'Lig', en: 'League',
  ko: '리그',
  zh: '联赛',
  nl: "Competitie", ar: 'الدوري', ru: 'Лига', de: 'Liga',
  fr: 'Ligue', es: 'Liga', it: 'Lega', ja: 'リーグ', pt: 'Liga',
};
const QUESTS_LABEL: Record<Locale, string> = {
  tr: 'Görev Haritası', en: 'Quest Map',
  ko: '퀘스트 맵',
  zh: '任务地图',
  nl: "Opdrachtenkaart", ar: 'خريطة المهام', ru: 'Карта заданий', de: 'Aufgabenkarte',
  fr: 'Carte des Quêtes', es: 'Mapa de Misiones', it: 'Mappa delle Missioni', ja: 'クエストマップ', pt: 'Mapa de Missões',
};

// "Roleplay/diyalog botu" (24 Eylül 2026, Madde 2 — ikinci seçim). Aynı
// yerel çeviri deseni (DUELS_LABEL/QUESTS_LABEL ile aynı).
const ROLEPLAY_LABEL: Record<Locale, string> = {
  tr: 'Diyalog Pratiği', en: 'Roleplay',
  ko: '롤플레이',
  zh: '角色扮演',
  nl: "Rollenspel", ar: 'لعب الأدوار', ru: 'Ролевая игра', de: 'Rollenspiel',
  fr: 'Jeu de rôle', es: 'Juego de roles', it: 'Gioco di ruolo', ja: 'ロールプレイ', pt: 'Roleplay',
};

// V2 öncelik #2 (11 Eylül 2026) — Rozetler ve Ödüller tam katalog sayfası
// (app/(app)/rewards/page.tsx). Aynı yerel çeviri deseni.
const REWARDS_LABEL: Record<Locale, string> = {
  tr: 'Rozetler ve Ödüller', en: 'Badges & Rewards',
  ko: '배지와 보상',
  zh: '徽章与奖励',
  nl: "Badges & beloningen", ar: 'الأوسمة والمكافآت', ru: 'Значки и награды', de: 'Abzeichen & Belohnungen',
  fr: 'Badges et récompenses', es: 'Insignias y recompensas', it: 'Badge e ricompense', ja: 'バッジと報酬', pt: 'Insígnias e Recompensas',
};

// İstatistik & Raporlama V2 öncelik #3, madde A (11 Eylül 2026) — "Raporum"
// (Kullanıcı Raporu) sayfası (app/(app)/report/page.tsx). Aynı yerel çeviri
// deseni. Mevcut /stats (grafikler) sayfasından farklı — bu sayfa dönemsel
// (bu hafta/ay) % değişim özetine odaklanıyor.
const REPORT_LABEL: Record<Locale, string> = {
  tr: 'Raporum', en: 'My Report',
  ko: '내 리포트',
  zh: '我的报告',
  nl: "Mijn rapport", ar: 'تقريري', ru: 'Мой отчёт', de: 'Mein Bericht',
  fr: 'Mon rapport', es: 'Mi informe', it: 'Il mio report', ja: 'マイレポート', pt: 'Meu Relatório',
};

// V2 öncelik #4 (12 Eylül 2026) — "B2B Kurumsal Lig Arayüzü": kurum
// oluşturma/listeleme/üye yönetimi (app/(app)/organizations/page.tsx +
// [orgId]/page.tsx). Aynı yerel çeviri deseni. Bu, kurum raporu/onay
// sayfalarının artık gerçek bir giriş noktası — onlar bu sayfadan link
// alıyor (bkz. [orgId]/page.tsx).
const ORGANIZATIONS_LABEL: Record<Locale, string> = {
  tr: 'Kurumlarım', en: 'My Organizations',
  ko: '내 조직',
  zh: '我的组织',
  nl: "Mijn organisaties", ar: 'مؤسساتي', ru: 'Мои организации', de: 'Meine Organisationen',
  fr: 'Mes organisations', es: 'Mis organizaciones', it: 'Le mie organizzazioni', ja: '所属組織', pt: 'Minhas Organizações',
};

// V2 Yol Haritası §1.1 (9 Eylül 2026) — Sınav Hazırlık Alanı navigasyon
// etiketi. Bu alan sadece native_lang=tr + learning_lang=en kullanıcılarına
// gösteriliyor (bkz. exam-prep/page.tsx), o yüzden sadece tr/en dolduruldu —
// diğer diller için useLocale zaten tr'ye düşer, bu kullanıcılar sayfayı
// açtığında "disabled" ekranını görür (nav etiketi görünmez bile, aşağıda
// filtreleniyor).
const EXAM_PREP_LABEL: Record<Locale, string> = {
  tr: 'Sınav Hazırlık', en: 'Exam Prep',
  ko: '시험 준비',
  zh: '考试备考',
  nl: "Examentraining", ar: 'Sınav Hazırlık', ru: 'Sınav Hazırlık',
  de: 'Sınav Hazırlık', fr: 'Sınav Hazırlık', es: 'Sınav Hazırlık', it: 'Sınav Hazırlık',
  ja: 'Sınav Hazırlık', pt: 'Sınav Hazırlık',
};

// Görsel Tara — premium özellik (10 Kasım 2026 kullanıcı isteği): bir
// görseldeki metni okur, çevirir ve kelime listesi çıkarır (bkz.
// app/(app)/image-scan/page.tsx, backend image_scan.py). Aynı yerel çeviri
// deseni (STUDY_NOTES_LABEL ile aynı).
const IMAGE_SCAN_LABEL: Record<Locale, string> = {
  tr: 'Görsel Tara',
  en: 'Scan Image',
  ko: '이미지 스캔',
  zh: '扫描图片',
  nl: "Afbeelding scannen",
  ar: 'مسح الصورة',
  ru: 'Сканировать изображение',
  de: 'Bild scannen',
  fr: 'Scanner une image',
  es: 'Escanear imagen',
  it: 'Scansiona immagine',
  ja: '画像をスキャン',
  pt: 'Escanear Imagem',
};


// Açık/koyu tema seçici etiketi — aynı yerel çeviri deseni (bkz. yukarısı).
const THEME_LABEL: Record<Locale, string> = {
  tr: 'Tema',
  en: 'Theme',
  ko: '테마',
  zh: '主题',
  nl: "Thema",
  ar: 'المظهر',
  ru: 'Тема',
  de: 'Thema',
  fr: 'Thème',
  es: 'Tema',
  it: 'Tema',
  ja: 'テーマ',
  pt: 'Tema',
};

// 24 Kasım 2026 (sol menü sadeleştirme, Behçet'in kullanıcı isteği): "sol
// paneldeki menüler çok, bu da sistemi karmaşıklaştırıyor ... ortak
// başlıklara tıklayınca alt menü başlıklarını görelim". 19 düz linkten
// Dashboard (her zaman tek başına görünür ana giriş noktası) + 5 ortak
// başlık grubuna indirildi -- toplam 6 üst seviye satır. Aynı yerel çeviri
// deseni (diğer *_LABEL sözlükleriyle AYNI).
const LEARN_GROUP_LABEL: Record<Locale, string> = {
  tr: 'Öğren', en: 'Learn',
  ko: '학습',
  zh: '学习',
  nl: "Leren", ar: 'تعلم', ru: 'Учиться', de: 'Lernen',
  fr: 'Apprendre', es: 'Aprender', it: 'Impara', ja: '学ぶ', pt: 'Aprender',
};
const EXAM_GROUP_LABEL: Record<Locale, string> = {
  tr: 'Sınav Çalışmaları', en: 'Exam Studies',
  ko: '시험 학습',
  zh: '考试学习',
  nl: "Examenvoorbereiding", ar: 'دراسات الامتحان', ru: 'Подготовка к экзамену', de: 'Prüfungsvorbereitung',
  fr: "Préparation à l'examen", es: 'Preparación de examen', it: 'Preparazione esame', ja: '試験対策', pt: 'Preparação para Exame',
};
// "Sınavlar" grubu (15 Aralık 2026): Sınav Çalışmaları ile İlerleme arasında; YDS/YÖKDİL denemeleri, diğer sınavlar, canlı sınavlar, sonuç analizi.
const EXAMS_GROUP_LABEL: Record<Locale, string> = {
  tr: 'Sınavlar', en: 'Exams', ko: '시험', zh: '考试', nl: 'Examens', ar: 'الامتحانات', ru: 'Экзамены', de: 'Prüfungen',
  fr: 'Examens', es: 'Exámenes', it: 'Esami', ja: '試験', pt: 'Exames',
};
const OTHER_EXAMS_LABEL: Record<Locale, string> = {
  tr: 'Diğer Sınavlar', en: 'Other Exams', ko: '기타 시험', zh: '其他考试', nl: 'Andere examens', ar: 'امتحانات أخرى',
  ru: 'Другие экзамены', de: 'Weitere Prüfungen', fr: 'Autres examens', es: 'Otros exámenes', it: 'Altri esami',
  ja: 'その他の試験', pt: 'Outros exames',
};
const SOCIAL_GROUP_LABEL: Record<Locale, string> = {
  tr: 'Sosyal & Yarışma', en: 'Social & Compete',
  ko: '소셜 및 경쟁',
  zh: '社交与竞赛',
  nl: "Sociaal & competitie", ar: 'اجتماعي ومنافسة', ru: 'Общение и соревнования', de: 'Sozial & Wettbewerb',
  fr: 'Social et compétition', es: 'Social y competencia', it: 'Sociale e competizione', ja: 'ソーシャル＆対戦', pt: 'Social e Competição',
};
// "Lexo & Lexa" grubu (3 Aralık 2026 kullanıcı isteği): çizgi film, dijital kitap, oyunlar.
const LEXO_CARTOON_LABEL: Record<Locale, string> = {
  tr: "Çizgi Film",
  en: "Cartoon",
  ko: "만화",
  zh: "动画",
  nl: "Tekenfilm",
  ar: "الكرتون",
  ru: "Мультфильм",
  de: "Zeichentrick",
  fr: "Dessin animé",
  es: "Dibujos animados",
  it: "Cartone animato",
  ja: "アニメ",
  pt: "Desenho animado",
};
const LEXO_BOOK_LABEL: Record<Locale, string> = {
  tr: "Dijital Kitap",
  en: "Digital Book",
  ko: "디지털 북",
  zh: "电子书",
  nl: "Digitaal boek",
  ar: "الكتاب الرقمي",
  ru: "Цифровая книга",
  de: "Digitales Buch",
  fr: "Livre numérique",
  es: "Libro digital",
  it: "Libro digitale",
  ja: "デジタルブック",
  pt: "Livro digital",
};
const LEXO_GAMES_LABEL: Record<Locale, string> = {
  tr: "Oyunlar",
  en: "Games",
  ko: "게임",
  zh: "游戏",
  nl: "Spellen",
  ar: "الألعاب",
  ru: "Игры",
  de: "Spiele",
  fr: "Jeux",
  es: "Juegos",
  it: "Giochi",
  ja: "ゲーム",
  pt: "Jogos",
};

const PROGRESS_GROUP_LABEL: Record<Locale, string> = {
  tr: 'İlerleme', en: 'Progress',
  ko: '진행 상황',
  zh: '进度',
  nl: "Voortgang", ar: 'التقدم', ru: 'Прогресс', de: 'Fortschritt',
  fr: 'Progrès', es: 'Progreso', it: 'Progresso', ja: '進捗', pt: 'Progresso',
};
const ACCOUNT_GROUP_LABEL: Record<Locale, string> = {
  tr: 'Hesap', en: 'Account',
  ko: '계정',
  zh: '账号',
  nl: "Account", ar: 'الحساب', ru: 'Аккаунт', de: 'Konto',
  fr: 'Compte', es: 'Cuenta', it: 'Account', ja: 'アカウント', pt: 'Conta',
};

// Grup eşleştirmesi locale'den bağımsız (href'ler sabit) -- modül
// seviyesinde tutulup pathname değişince hangi grubun otomatik açılacağını
// bulmak için kullanılıyor (bkz. aşağıdaki openGroup state'i).
const NAV_GROUP_HREFS: Record<string, string[]> = {
  learn: ['/hub/learn', '/words', '/word-cards', '/flashcards', '/quiz', '/game', '/harf', '/image-scan', '/roleplay', '/articles'],
  wordlab: ['/word-lab', '/focus', '/character'],
  exam: ['/hub/exam', '/exam-prep', '/exam-grammar', '/exam-tactics', '/exam-suggest', '/essay', '/roadmap', '/study-notes', '/schedule'],
  exams: ['/hub/exams', '/exams', '/mock', '/exam-results', '/live-exams'],
  social: ['/hub/social', '/duels', '/bluff', '/arena', '/babel', '/phone', '/gold', '/team-live', '/lava', '/escape', '/league', '/quests', '/friends'],
  lexo: ['/hub/lexo', '/lexo-lexa', '/digital-book', '/lexo-games', '/stickers'],
  progress: ['/hub/progress', '/report', '/stats', '/rewards'],
  account: ['/hub/account', '/profile', '/social', '/organizations', '/teach', '/homework', '/join'],
};

function findGroupForPath(path: string): string | null {
  for (const [id, hrefs] of Object.entries(NAV_GROUP_HREFS)) {
    if (hrefs.some((href) => path.startsWith(href))) return id;
  }
  return null;
}

// Ana menü gruplarının (Öğren, Kelime Atölyesi, Sınav Çalışmaları…) TEK tanımı.
// Hem sol menü hem de grup giriş sayfaları (app/(app)/hub/[group]/page.tsx,
// /word-lab) bunu kullanır. `hub` = grubun giriş sayfası (12 Aralık 2026,
// Behçet'in isteği): grup başlığına tıklayınca sayfa AÇILMAZ, alt menüler
// açılır; alt sayfadan Geri'ye basınca bu giriş sayfası gelir
// (bkz. lib/navParent.ts).
export function useNavGroups() {
  const { t, locale, uiLocale } = useLocale();
  const soonTag = locale === 'tr' || locale === 'en' ? '' : ` · ${examSoon(locale).soon}`;
  // "Kurumlarım" artık self-serve değil (13 Eylül 2026, B2B satış
  // paketi kapsamı netleşirken kapatıldı) — kurum oluşturma admin-only'e
  // taşındı (bkz. backend routes/organizations.py POST /organizations),
  // bu yüzden link artık SADECE kullanıcı zaten bir kurumun üyesiyse
  // gösteriliyor — aksi halde tıklanamaz bir menu maddesi olarak kalırdı.
  const [hasOrganizations, setHasOrganizations] = useState(false);
  // Lexis Teach: öğretmene "Lexis Teach", sınıfa katılmış öğrenciye "Ödevlerim".
  const [teach, setTeach] = useState({ teacher: false, student: false });

  useEffect(() => {
    teachApi.me()
      .then((me) => setTeach({ teacher: me.organizations.some((o) => ['owner', 'admin', 'teacher'].includes(o.role)), student: me.is_student }))
      .catch(() => setTeach({ teacher: false, student: false }));
  }, []);

  useEffect(() => {
    organizationsApi.list()
      .then((orgs) => setHasOrganizations(orgs.length > 0))
      .catch(() => setHasOrganizations(false));
  }, []);

  const navGroups = [
    {
      id: 'learn',
      hub: '/hub/learn',
      label: LEARN_GROUP_LABEL[locale],
      icon: Layers,
      items: [
        { href: '/words', label: t('words'), icon: BookOpen },
        { href: '/flashcards', label: t('flashcards'), icon: Layers },
        { href: '/quiz', label: t('quiz'), icon: HelpCircle },
        { href: '/game', label: GAME_LABEL[locale], icon: Gamepad2 },
        { href: '/roleplay', label: ROLEPLAY_LABEL[locale], icon: MessagesSquare },
        // Haftalık Makale (Aralık 2026) — şimdilik TR + EN etiket; diğer dillerde sayfa "yakında" gösterir.
        { href: '/articles', label: locale === 'tr' ? 'Makaleler' : 'Articles', icon: Newspaper },
        { href: '/image-scan', label: IMAGE_SCAN_LABEL[locale], icon: ScanText },
        { href: '/word-cards', label: WORD_CARDS_NAV_LABEL[locale], icon: Printer },
      ],
    },
    {
      // Kelime Atölyesi (9 Aralık 2026) -- zayıf kelimelerden 5 özellik; mobilde dashboard'daki yatay kayar menü grubu.
      id: 'wordlab',
      hub: '/word-lab',
      label: wordLabT(locale).group,
      icon: WLGroupIcon,
      items: [
        { href: '/word-lab/sets', label: wordSetT(locale).title, icon: BookMarked },
        { href: '/word-lab/teach', label: wordLabT(locale).teachTitle, icon: WLTeachIcon },
        { href: '/word-lab/map', label: wordLabT(locale).mapTitle, icon: WLMapIcon },
        { href: '/word-lab/ghost', label: wordLabT(locale).ghostTitle, icon: WLGhostIcon },
        { href: '/word-lab/radio', label: wordLabT(locale).radioTitle, icon: WLRadioIcon },
        { href: '/word-lab/card', label: wordLabT(locale).cardTitle, icon: WLCardIcon },
        { href: '/focus', label: FOCUS_STRINGS[locale].nav, icon: Timer },
        { href: '/character', label: CHARACTER_STRINGS[locale].nav, icon: UserRound },
      ],
    },
    {
      id: 'social',
      hub: '/hub/social',
      label: SOCIAL_GROUP_LABEL[locale],
      icon: Swords,
      items: [
        { href: '/duels', label: DUELS_LABEL[locale], icon: Swords },
        { href: '/league', label: LEAGUE_LABEL[locale], icon: Trophy },
        { href: '/quests', label: QUESTS_LABEL[locale], icon: Map },
        { href: '/friends', label: FRIENDS_LABEL[locale], icon: Users },
      ],
    },
    {
      // V2 Yol Haritası §1.1 (9 Eylül 2026) -- Sınav Hazırlık Alanı artık bu
      // grubun ilk maddesi (giriş noktası), Program Haritası/Çalışma
      // Notlarım/Program (Takvim) de aynı YDS/YÖKDİL hazırlık akışının
      // parçası olduğu için aynı grupta.
      id: 'exam',
      hub: '/hub/exam',
      label: EXAM_GROUP_LABEL[locale],
      icon: GraduationCap,
      items: [
        // Mantıksal sıra (27 Aralık 2026): giriş -> program (sınav tarihi + plan) -> yol haritası ->
        // notlar -> yazma pratiği.
        { href: '/exam-prep', label: EXAM_PREP_LABEL[locale], icon: GraduationCap },
        { href: '/schedule', label: t('schedule'), icon: CalendarDays },
        { href: '/roadmap', label: ROADMAP_LABEL[locale], icon: Route },
        { href: '/study-notes', label: STUDY_NOTES_LABEL[locale], icon: NotebookPen },
        { href: '/essay', label: essayT(uiLocale).title, icon: PenLine },
      ],
    },
    {
      id: 'exams',
      hub: '/hub/exams',
      label: EXAMS_GROUP_LABEL[locale],
      icon: ClipboardCheck,
      items: [
        // YDS/YÖKDİL ÖSYM sınavı: metinler tr+en hazır; diğer arayüz dillerinde "yakında" etiketiyle gösterilir (13 dil kuralı).
        { href: '/live-exams', label: locale === 'tr' ? 'Canlı Sınavlar' : `Live Exams${soonTag}`, icon: Radio },
        { href: '/mock/yds', label: locale === 'tr' ? 'YDS Deneme' : `YDS Mock${soonTag}`, icon: FileText },
        { href: '/mock/yokdil', label: locale === 'tr' ? 'YÖKDİL Deneme' : `YÖKDİL Mock${soonTag}`, icon: FileText },
        { href: '/exams', label: OTHER_EXAMS_LABEL[locale], icon: ClipboardList },
        { href: '/exam-results', label: locale === 'tr' ? 'Sınav Sonuç Analizi' : `Exam Result Analysis${soonTag}`, icon: BarChart3 },
        { href: '/error-workshop', label: locale === 'tr' ? 'Hata Atölyesi' : `Mistake Workshop${soonTag}`, icon: Wrench },
      ],
    },
    {
      id: 'progress',
      hub: '/hub/progress',
      label: PROGRESS_GROUP_LABEL[locale],
      icon: BarChart3,
      items: [
        { href: '/report', label: REPORT_LABEL[locale], icon: FileBarChart2 },
        { href: '/stats', label: t('stats'), icon: BarChart3 },
        { href: '/rewards', label: REWARDS_LABEL[locale], icon: Award },
      ],
    },
    {
      id: 'lexo',
      hub: '/hub/lexo',
      label: 'Lexo & Lexa',
      icon: Sparkles,
      items: [
        { href: '/lexo-lexa', label: LEXO_CARTOON_LABEL[locale], icon: Clapperboard },
        { href: '/digital-book', label: LEXO_BOOK_LABEL[locale], icon: BookMarked },
        { href: '/lexo-games', label: LEXO_GAMES_LABEL[locale], icon: Gamepad2 },
        { href: '/stickers', label: stickerT(locale).title, icon: Printer },
      ],
    },
    {
      id: 'account',
      hub: '/hub/account',
      label: ACCOUNT_GROUP_LABEL[locale],
      icon: User,
      items: [
        { href: '/profile', label: t('profile'), icon: User },
        { href: '/social', label: socialT(locale).title, icon: Share2 },
        ...(teach.teacher ? [{ href: '/teach', label: 'Lexis Teach', icon: GraduationCap }] : []),
        ...(teach.student ? [{ href: '/homework', label: teachT(locale).homework, icon: ClipboardList }] : []),
        // Sadece zaten bir kurumun üyesi olan kullanıcıya görünür (yukarıdaki effect).
        ...(hasOrganizations ? [{ href: '/organizations', label: ORGANIZATIONS_LABEL[locale], icon: Building2 }] : []),
      ],
    },
  ];
  return { navGroups };
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { t, locale } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Sayfa değiştiğinde mobil menüyü otomatik kapat — render sırasında state
  // ayarlama (React'ın "adjusting state during render" deseni), effect içinde
  // setState'ten kaçınmak için (bkz. react-hooks/set-state-in-effect kuralı).
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [openGroup, setOpenGroup] = useState<string | null>(() => findGroupForPath(pathname));
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
    const matchedGroup = findGroupForPath(pathname);
    if (matchedGroup) setOpenGroup(matchedGroup);
  }

  const dashboardItem = { href: '/dashboard', label: t('dashboard'), icon: LayoutDashboard };

  const { navGroups } = useNavGroups();

  const handleLogout = () => { logout(); router.push('/login'); };

  // Tanıtım turu (12 Aralık 2026): OnboardingTour, adım değiştikçe 'lexis:tour' olayıyla
  // ilgili grubu açtırır ve dar ekranda çekmeceyi (drawer) açıp kapatır.
  useEffect(() => {
    function onTour(e: Event) {
      const d = (e as CustomEvent<{ group?: string | null; drawer?: boolean }>).detail ?? {};
      if (d.group !== undefined) setOpenGroup(d.group);
      if (d.drawer !== undefined) setMobileOpen(d.drawer);
    }
    window.addEventListener('lexis:tour', onTour);
    return () => window.removeEventListener('lexis:tour', onTour);
  }, []);

  const displayName = user?.display_name || user?.username || user?.email?.split('@')[0] || 'Kullanıcı';
  const avatarLetter = displayName[0].toUpperCase();

  return (
    <>
      {/* Mobil üst çubuk — sadece md altı genişliklerde görünür */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800 flex items-center px-4 z-40">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Menüyü aç"
          className="p-2 -ml-2 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Image src="/logo-icon.png" alt="Lexis" width={24} height={24} className="ml-2" />
        <span className="ml-1.5 text-lg font-bold text-blue-600 dark:text-blue-400 tracking-tight">Lexis</span>
      </div>

      {/* Karartma — mobil menü açıkken arka planı kapatır, dışına tıklayınca menüyü kapatır */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/30 z-40"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/*
        KULLANICI RAPORU (15 Eylül 2026, mobil ekran videosu): "sol bar
        kısmı sabit kalıyor hareket etmiyor" — kök neden: bu aside `fixed`
        konumlu ama yüksekliği `min-h-screen` (yalnızca ALT sınır) idi ve
        `overflow-y-auto` YOKTU. Nav listesi (Dashboard…Çıkış Yap, ~20 madde)
        ekran yüksekliğini aştığında kutu içeriğe göre otomatik büyüyor,
        `fixed` olduğu için de taşan kısım viewport'un dışında kalıp hiçbir
        şekilde kaydırılamıyordu (sabit kalıyor, hareket etmiyor). Çözüm:
        `min-h-screen` → `h-screen` (yüksekliği viewport'a SABİTLE) +
        `overflow-y-auto` (taşan kısmı bar'ın kendi içinde kaydırılabilir
        yap). Menü artık kendi içinde parmakla/scroll ile kaydırılabiliyor,
        dışarıdaki sayfa scroll'undan etkilenmiyor.
      */}
      <aside
        className={`flex flex-col w-60 h-screen overflow-y-auto bg-white dark:bg-slate-900 border-r border-gray-100 dark:border-slate-800 px-4 py-6 fixed left-0 top-0 z-50 transition-transform duration-200 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        <div className="mb-8 px-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Image src="/logo-icon.png" alt="Lexis" width={28} height={28} />
            <span className="text-xl font-bold text-blue-600 dark:text-blue-400 tracking-tight">Lexis</span>
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Menüyü kapat"
            className="md:hidden p-1.5 text-gray-400 dark:text-slate-500 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

      <nav className="flex-1 space-y-1">
        <Link href={dashboardItem.href}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            pathname.startsWith(dashboardItem.href) ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
          }`}>
          <dashboardItem.icon className="w-4 h-4 shrink-0" />{dashboardItem.label}
        </Link>

        {navGroups.map((group) => {
          const GroupIcon = group.icon;
          const groupActive = group.items.some((item) => pathname.startsWith(item.href));
          const expanded = openGroup === group.id;
          return (
            <div key={group.id} data-tour={`nav-${group.id}`}>
              <button
                type="button"
                onClick={() => setOpenGroup((cur) => (cur === group.id ? null : group.id))}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  groupActive ? 'text-blue-700 dark:text-blue-400' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                <GroupIcon className="w-4 h-4 shrink-0" />
                <span className="flex-1 text-left">{group.label}</span>
                <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`} />
              </button>
              {expanded && (
                <div className="mt-1 ml-4 pl-3 border-l border-gray-100 dark:border-slate-800 space-y-1">
                  {group.items.map(({ href, label, icon: Icon }) => {
                    const active = pathname.startsWith(href);
                    return (
                      <Link key={href} href={href}
                        className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                          active ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                        }`}>
                        <Icon className="w-3.5 h-3.5 shrink-0" />{label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Premium abonelik kısayolu */}
      <Link href="/premium"
        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors mb-3 ${
          user?.is_premium ? 'text-amber-600 bg-amber-50 hover:bg-amber-100 dark:text-amber-400 dark:bg-amber-500/10 dark:hover:bg-amber-500/15' : 'text-slate-600 hover:bg-gray-50 hover:text-gray-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
        }`}>
        <Crown className="w-4 h-4 shrink-0" />{user?.is_premium ? t('premiumActive') : t('premiumGet')}
      </Link>

      {/* Admin için ayrı yönetim paneline kısayol */}
      {user?.is_admin && (
        <Link href="/admin/users"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#534AB7] bg-[#EEEDFE] hover:bg-[#e0ddfc] dark:text-[#8B82E8] dark:bg-[#211F3D] dark:hover:bg-[#2a2750] transition-colors mb-3">
          <ShieldCheck className="w-4 h-4 shrink-0" />{t('adminPanel')}
        </Link>
      )}

      <div className="border-t border-gray-100 dark:border-slate-800 pt-4">
        {/* Madde: XPBar ön yüz bileşeni — hesap geneli seviye/XP göstergesi */}
        <XPBar compact />
        <div className="flex items-center justify-between px-2 mb-3">
          <span className="text-xs font-medium text-gray-400 dark:text-slate-500">{THEME_LABEL[locale]}</span>
          <ThemeSwitch />
        </div>
        <div className="flex items-center gap-3 px-2 mb-3">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold shrink-0">{avatarLetter}</div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">{displayName}</p>
            <p className="text-xs text-gray-400 dark:text-slate-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors">
          <LogOut className="w-4 h-4 shrink-0" />{t('logout')}
        </button>
      </div>
      </aside>
    </>
  );
}
