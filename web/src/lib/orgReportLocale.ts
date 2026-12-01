// src/lib/orgReportLocale.ts — Kurum Raporu sayfası
// (app/(app)/organizations/[orgId]/report/page.tsx) için yerel çeviri
// sözlüğü. reportLocale.ts (Kullanıcı Raporu) ile aynı desen.
import type { Locale } from '@/lib/i18n';

export interface OrgReportStrings {
  title: string;
  subtitle: string;
  weekTab: string;
  monthTab: string;
  loading: string;
  error: string;
  forbiddenError: string;
  retryBtn: string;
  newLabel: string;
  memberCountLabel: string;
  activeMemberCountLabel: string;
  sectionStudy: string;
  minutesLabel: string;
  sessionsLabel: string;
  sectionAccuracy: string;
  accuracyLabel: string;
  sectionVocabulary: string;
  newWordsLabel: string;
  sectionTopLearners: string;
  noTopLearnersLabel: string;
  xpUnit: string;
  sectionWeakTopics: string;
  noWeakTopicsLabel: string;
  attemptsUnit: string;
  sectionBadges: string;
  badgesEarnedLabel: string;
  // Faz 3 madde G (KVKK onay mekanizması) — top_learners şeffaflık notu.
  consentSummaryTpl: string;
  // İstatistik & Raporlama V2 öncelik #3, Faz 3 madde F — export/e-posta
  // kontrolü (bkz. components/reports/ReportExportMenu.tsx).
  exportFormatCsv: string;
  exportFormatXlsx: string;
  exportFormatPdf: string;
  exportDownloadBtn: string;
  exportEmailBtn: string;
  exportDownloading: string;
  exportSending: string;
  exportSentToTpl: string;
  exportErrorMsg: string;
}

export const ORG_REPORT_L: Record<Locale, OrgReportStrings> = {
  tr: {
    title: 'Kurum Raporu', subtitle: 'Kurumunuzun bu dönemki genel ilerlemesi — bir önceki döneme kıyasla.',
    weekTab: 'Bu Hafta', monthTab: 'Bu Ay',
    loading: 'Yükleniyor…', error: 'Rapor yüklenemedi.',
    forbiddenError: 'Bu raporu görmek için kurum yöneticisi olmanız gerekiyor.',
    retryBtn: 'Tekrar dene', newLabel: 'Yeni',
    memberCountLabel: 'Toplam üye', activeMemberCountLabel: 'Bu dönem aktif üye',
    sectionStudy: 'Çalışma Süresi', minutesLabel: 'dakika (kurum toplamı)', sessionsLabel: 'oturum',
    sectionAccuracy: 'Doğruluk Oranı', accuracyLabel: 'Kurum genelinde doğruluk',
    sectionVocabulary: 'Kelime Hazinesi', newWordsLabel: 'Bu dönem eklenen kelime (toplam)',
    sectionTopLearners: 'En Aktif Üyeler', noTopLearnersLabel: 'Bu dönem henüz XP kazanan üye yok.', xpUnit: 'XP',
    consentSummaryTpl: '{consented}/{total} üye bu raporda isimli görünmeyi onayladı.',
    sectionWeakTopics: 'Kurum Genelinde Zayıf Konular', noWeakTopicsLabel: 'Henüz yeterli veri yok.', attemptsUnit: 'deneme',
    sectionBadges: 'Rozetler', badgesEarnedLabel: 'Bu dönem kazanılan rozet (kurum toplamı)',
    exportFormatCsv: 'CSV', exportFormatXlsx: 'Excel', exportFormatPdf: 'PDF',
    exportDownloadBtn: 'İndir', exportEmailBtn: 'E-posta ile Gönder',
    exportDownloading: 'İndiriliyor…', exportSending: 'Gönderiliyor…',
    exportSentToTpl: '{email} adresine gönderildi',
    exportErrorMsg: 'Bir şeyler ters gitti, lütfen tekrar dene.',
  },
  en: {
    title: 'Organization Report', subtitle: "Your organization's overall progress this period, compared to the previous one.",
    weekTab: 'This Week', monthTab: 'This Month',
    loading: 'Loading…', error: 'Could not load the report.',
    forbiddenError: 'You need to be an organization manager to view this report.',
    retryBtn: 'Try again', newLabel: 'New',
    memberCountLabel: 'Total members', activeMemberCountLabel: 'Active members this period',
    sectionStudy: 'Study Time', minutesLabel: 'minutes (org total)', sessionsLabel: 'sessions',
    sectionAccuracy: 'Accuracy Rate', accuracyLabel: 'Org-wide accuracy',
    sectionVocabulary: 'Vocabulary', newWordsLabel: 'Words added this period (total)',
    sectionTopLearners: 'Top Learners', noTopLearnersLabel: 'No member has earned XP this period yet.', xpUnit: 'XP',
    consentSummaryTpl: '{consented}/{total} members have consented to appear by name in this report.',
    sectionWeakTopics: 'Weakest Topics Org-Wide', noWeakTopicsLabel: 'Not enough data yet.', attemptsUnit: 'attempts',
    sectionBadges: 'Badges', badgesEarnedLabel: 'Badges earned this period (org total)',
    exportFormatCsv: 'CSV', exportFormatXlsx: 'Excel', exportFormatPdf: 'PDF',
    exportDownloadBtn: 'Download', exportEmailBtn: 'Email It',
    exportDownloading: 'Downloading…', exportSending: 'Sending…',
    exportSentToTpl: 'Sent to {email}',
    exportErrorMsg: 'Something went wrong, please try again.',
  },
  ko: {
    title: '조직 리포트', subtitle: "이번 기간 조직의 전체 진행 상황을 이전 기간과 비교해 보여 줍니다.",
    weekTab: '이번 주', monthTab: '이번 달',
    loading: '불러오는 중…', error: '리포트를 불러오지 못했습니다.',
    forbiddenError: '이 리포트를 보려면 조직 관리자여야 합니다.',
    retryBtn: '다시 시도', newLabel: '신규',
    memberCountLabel: '전체 멤버', activeMemberCountLabel: '이번 기간 활성 멤버',
    sectionStudy: '학습 시간', minutesLabel: '분(조직 합계)', sessionsLabel: '세션',
    sectionAccuracy: '정답률', accuracyLabel: '조직 전체 정답률',
    sectionVocabulary: '어휘', newWordsLabel: '이번 기간 추가된 단어(합계)',
    sectionTopLearners: '상위 학습자', noTopLearnersLabel: '이번 기간에 XP를 얻은 멤버가 아직 없습니다.', xpUnit: 'XP',
    consentSummaryTpl: '멤버 {consented}/{total}명이 이 리포트에 이름 표시에 동의했습니다.',
    sectionWeakTopics: '조직 전체 취약 주제', noWeakTopicsLabel: '아직 데이터가 충분하지 않습니다.', attemptsUnit: '회 시도',
    sectionBadges: '배지', badgesEarnedLabel: '이번 기간 획득 배지(조직 합계)',
    exportFormatCsv: 'CSV', exportFormatXlsx: 'Excel', exportFormatPdf: 'PDF',
    exportDownloadBtn: '다운로드', exportEmailBtn: '이메일로 보내기',
    exportDownloading: '다운로드 중…', exportSending: '보내는 중…',
    exportSentToTpl: '{email}로 전송됨',
    exportErrorMsg: '문제가 발생했습니다. 다시 시도해 주세요.',
  },
  zh: {
    title: '组织报告', subtitle: "你的组织本期的整体进展，并与上一期对比。",
    weekTab: '本周', monthTab: '本月',
    loading: '加载中…', error: '无法加载报告。',
    forbiddenError: '你需要是组织管理员才能查看此报告。',
    retryBtn: '重试', newLabel: '新',
    memberCountLabel: '成员总数', activeMemberCountLabel: '本期活跃成员',
    sectionStudy: '学习时间', minutesLabel: '分钟（组织合计）', sessionsLabel: '次学习',
    sectionAccuracy: '正确率', accuracyLabel: '组织整体正确率',
    sectionVocabulary: '词汇', newWordsLabel: '本期新增单词（合计）',
    sectionTopLearners: '优秀学习者', noTopLearnersLabel: '本期还没有成员获得 XP。', xpUnit: 'XP',
    consentSummaryTpl: '{consented}/{total} 名成员已同意在此报告中显示姓名。',
    sectionWeakTopics: '组织整体最薄弱主题', noWeakTopicsLabel: '数据还不够。', attemptsUnit: '次尝试',
    sectionBadges: '徽章', badgesEarnedLabel: '本期获得的徽章（组织合计）',
    exportFormatCsv: 'CSV', exportFormatXlsx: 'Excel', exportFormatPdf: 'PDF',
    exportDownloadBtn: '下载', exportEmailBtn: '通过邮件发送',
    exportDownloading: '下载中…', exportSending: '发送中…',
    exportSentToTpl: '已发送至 {email}',
    exportErrorMsg: '出了点问题，请重试。',
  },
  nl: { title: "Organisatierapport", subtitle: "De algemene voortgang van je organisatie in deze periode, vergeleken met de vorige.", weekTab: "Deze week", monthTab: "Deze maand", loading: "Laden…", error: "Het rapport kon niet worden geladen.", forbiddenError: "Je moet organisatiebeheerder zijn om dit rapport te bekijken.", retryBtn: "Opnieuw proberen", newLabel: "Nieuw", memberCountLabel: "Totaal aantal leden", activeMemberCountLabel: "Actieve leden in deze periode", sectionStudy: "Studietijd", minutesLabel: "minuten (totaal organisatie)", sessionsLabel: "sessies", sectionAccuracy: "Nauwkeurigheid", accuracyLabel: "Nauwkeurigheid organisatiebreed", sectionVocabulary: "Woordenschat", newWordsLabel: "Woorden toegevoegd in deze periode (totaal)", sectionTopLearners: "Beste leerlingen", noTopLearnersLabel: "Nog geen lid heeft XP verdiend in deze periode.", xpUnit: "XP", consentSummaryTpl: "{consented}/{total} leden hebben toestemming gegeven om bij naam in dit rapport te verschijnen.", sectionWeakTopics: "Zwakste onderwerpen organisatiebreed", noWeakTopicsLabel: "Nog niet genoeg gegevens.", attemptsUnit: "pogingen", sectionBadges: "Badges", badgesEarnedLabel: "Badges verdiend in deze periode (totaal organisatie)", exportFormatCsv: "CSV", exportFormatXlsx: "Excel", exportFormatPdf: "PDF", exportDownloadBtn: "Downloaden", exportEmailBtn: "Per e-mail sturen", exportDownloading: "Downloaden…", exportSending: "Verzenden…", exportSentToTpl: "Verzonden naar {email}", exportErrorMsg: "Er is iets misgegaan, probeer het opnieuw." },
  de: {
    title: 'Organisationsbericht', subtitle: 'Der Gesamtfortschritt deiner Organisation in diesem Zeitraum im Vergleich zum vorherigen.',
    weekTab: 'Diese Woche', monthTab: 'Dieser Monat',
    loading: 'Lädt…', error: 'Bericht konnte nicht geladen werden.',
    forbiddenError: 'Du musst Organisationsmanager sein, um diesen Bericht zu sehen.',
    retryBtn: 'Erneut versuchen', newLabel: 'Neu',
    memberCountLabel: 'Mitglieder insgesamt', activeMemberCountLabel: 'Aktive Mitglieder in diesem Zeitraum',
    sectionStudy: 'Lernzeit', minutesLabel: 'Minuten (Organisation gesamt)', sessionsLabel: 'Sitzungen',
    sectionAccuracy: 'Genauigkeit', accuracyLabel: 'Organisationsweite Genauigkeit',
    sectionVocabulary: 'Wortschatz', newWordsLabel: 'In diesem Zeitraum hinzugefügte Wörter (gesamt)',
    sectionTopLearners: 'Aktivste Mitglieder', noTopLearnersLabel: 'Noch kein Mitglied hat in diesem Zeitraum XP verdient.', xpUnit: 'XP',
    consentSummaryTpl: '{consented}/{total} Mitglieder haben zugestimmt, in diesem Bericht namentlich zu erscheinen.',
    sectionWeakTopics: 'Schwächste Themen (organisationsweit)', noWeakTopicsLabel: 'Noch nicht genug Daten.', attemptsUnit: 'Versuche',
    sectionBadges: 'Abzeichen', badgesEarnedLabel: 'In diesem Zeitraum verdiente Abzeichen (Organisation gesamt)',
    exportFormatCsv: 'CSV', exportFormatXlsx: 'Excel', exportFormatPdf: 'PDF',
    exportDownloadBtn: 'Herunterladen', exportEmailBtn: 'Per E-Mail senden',
    exportDownloading: 'Wird heruntergeladen…', exportSending: 'Wird gesendet…',
    exportSentToTpl: 'An {email} gesendet',
    exportErrorMsg: 'Etwas ist schiefgelaufen, bitte versuche es erneut.',
  },
  fr: {
    title: "Rapport d'organisation", subtitle: "La progression globale de ton organisation sur cette période, comparée à la précédente.",
    weekTab: 'Cette semaine', monthTab: 'Ce mois-ci',
    loading: 'Chargement…', error: 'Impossible de charger le rapport.',
    forbiddenError: 'Tu dois être gestionnaire de l\'organisation pour voir ce rapport.',
    retryBtn: 'Réessayer', newLabel: 'Nouveau',
    memberCountLabel: 'Membres au total', activeMemberCountLabel: 'Membres actifs cette période',
    sectionStudy: "Temps d'étude", minutesLabel: "minutes (total de l'organisation)", sessionsLabel: 'sessions',
    sectionAccuracy: 'Taux de précision', accuracyLabel: "Précision à l'échelle de l'organisation",
    sectionVocabulary: 'Vocabulaire', newWordsLabel: 'Mots ajoutés cette période (total)',
    sectionTopLearners: 'Membres les plus actifs', noTopLearnersLabel: "Aucun membre n'a encore gagné d'XP cette période.", xpUnit: 'XP',
    consentSummaryTpl: '{consented}/{total} membres ont consenti à apparaître nommément dans ce rapport.',
    sectionWeakTopics: "Sujets les plus faibles de l'organisation", noWeakTopicsLabel: 'Pas encore assez de données.', attemptsUnit: 'essais',
    sectionBadges: 'Badges', badgesEarnedLabel: "Badges obtenus cette période (total de l'organisation)",
    exportFormatCsv: 'CSV', exportFormatXlsx: 'Excel', exportFormatPdf: 'PDF',
    exportDownloadBtn: 'Télécharger', exportEmailBtn: 'Envoyer par e-mail',
    exportDownloading: 'Téléchargement…', exportSending: 'Envoi…',
    exportSentToTpl: 'Envoyé à {email}',
    exportErrorMsg: 'Une erreur s\'est produite, réessaie.',
  },
  es: {
    title: 'Informe de la Organización', subtitle: 'El progreso general de tu organización en este periodo, comparado con el anterior.',
    weekTab: 'Esta semana', monthTab: 'Este mes',
    loading: 'Cargando…', error: 'No se pudo cargar el informe.',
    forbiddenError: 'Debes ser administrador de la organización para ver este informe.',
    retryBtn: 'Reintentar', newLabel: 'Nuevo',
    memberCountLabel: 'Miembros totales', activeMemberCountLabel: 'Miembros activos este periodo',
    sectionStudy: 'Tiempo de estudio', minutesLabel: 'minutos (total de la organización)', sessionsLabel: 'sesiones',
    sectionAccuracy: 'Tasa de precisión', accuracyLabel: 'Precisión de toda la organización',
    sectionVocabulary: 'Vocabulario', newWordsLabel: 'Palabras añadidas este periodo (total)',
    sectionTopLearners: 'Miembros más activos', noTopLearnersLabel: 'Ningún miembro ha ganado XP este periodo todavía.', xpUnit: 'XP',
    consentSummaryTpl: '{consented}/{total} miembros han dado su consentimiento para aparecer con su nombre en este informe.',
    sectionWeakTopics: 'Temas más débiles de la organización', noWeakTopicsLabel: 'Aún no hay suficientes datos.', attemptsUnit: 'intentos',
    sectionBadges: 'Insignias', badgesEarnedLabel: 'Insignias obtenidas este periodo (total de la organización)',
    exportFormatCsv: 'CSV', exportFormatXlsx: 'Excel', exportFormatPdf: 'PDF',
    exportDownloadBtn: 'Descargar', exportEmailBtn: 'Enviar por correo',
    exportDownloading: 'Descargando…', exportSending: 'Enviando…',
    exportSentToTpl: 'Enviado a {email}',
    exportErrorMsg: 'Algo salió mal, inténtalo de nuevo.',
  },
  it: {
    title: "Report dell'Organizzazione", subtitle: "L'andamento generale della tua organizzazione in questo periodo, rispetto al precedente.",
    weekTab: 'Questa settimana', monthTab: 'Questo mese',
    loading: 'Caricamento…', error: 'Impossibile caricare il report.',
    forbiddenError: 'Devi essere un amministratore dell\'organizzazione per vedere questo report.',
    retryBtn: 'Riprova', newLabel: 'Nuovo',
    memberCountLabel: 'Membri totali', activeMemberCountLabel: 'Membri attivi in questo periodo',
    sectionStudy: 'Tempo di studio', minutesLabel: "minuti (totale organizzazione)", sessionsLabel: 'sessioni',
    sectionAccuracy: 'Tasso di precisione', accuracyLabel: "Precisione a livello di organizzazione",
    sectionVocabulary: 'Vocabolario', newWordsLabel: 'Parole aggiunte in questo periodo (totale)',
    sectionTopLearners: 'Membri più attivi', noTopLearnersLabel: 'Nessun membro ha ancora guadagnato XP in questo periodo.', xpUnit: 'XP',
    consentSummaryTpl: '{consented}/{total} membri hanno acconsentito a comparire con il proprio nome in questo report.',
    sectionWeakTopics: "Argomenti più deboli dell'organizzazione", noWeakTopicsLabel: 'Non ci sono ancora abbastanza dati.', attemptsUnit: 'tentativi',
    sectionBadges: 'Badge', badgesEarnedLabel: "Badge ottenuti in questo periodo (totale organizzazione)",
    exportFormatCsv: 'CSV', exportFormatXlsx: 'Excel', exportFormatPdf: 'PDF',
    exportDownloadBtn: 'Scarica', exportEmailBtn: 'Invia via email',
    exportDownloading: 'Download in corso…', exportSending: 'Invio in corso…',
    exportSentToTpl: 'Inviato a {email}',
    exportErrorMsg: 'Qualcosa è andato storto, riprova.',
  },
  ar: {
    title: 'تقرير المؤسسة', subtitle: 'التقدم العام لمؤسستك في هذه الفترة، مقارنة بالفترة السابقة.',
    weekTab: 'هذا الأسبوع', monthTab: 'هذا الشهر',
    loading: 'جارٍ التحميل…', error: 'تعذر تحميل التقرير.',
    forbiddenError: 'يجب أن تكون مديرًا في المؤسسة لعرض هذا التقرير.',
    retryBtn: 'إعادة المحاولة', newLabel: 'جديد',
    memberCountLabel: 'إجمالي الأعضاء', activeMemberCountLabel: 'الأعضاء النشطون هذه الفترة',
    sectionStudy: 'وقت الدراسة', minutesLabel: 'دقيقة (إجمالي المؤسسة)', sessionsLabel: 'جلسة',
    sectionAccuracy: 'نسبة الدقة', accuracyLabel: 'الدقة على مستوى المؤسسة',
    sectionVocabulary: 'المفردات', newWordsLabel: 'الكلمات المضافة هذه الفترة (الإجمالي)',
    sectionTopLearners: 'الأعضاء الأكثر نشاطًا', noTopLearnersLabel: 'لم يكتسب أي عضو XP بعد في هذه الفترة.', xpUnit: 'XP',
    consentSummaryTpl: '{consented}/{total} من الأعضاء وافقوا على الظهور بالاسم في هذا التقرير.',
    sectionWeakTopics: 'أضعف المواضيع على مستوى المؤسسة', noWeakTopicsLabel: 'لا توجد بيانات كافية بعد.', attemptsUnit: 'محاولة',
    sectionBadges: 'الأوسمة', badgesEarnedLabel: 'الأوسمة المكتسبة هذه الفترة (إجمالي المؤسسة)',
    exportFormatCsv: 'CSV', exportFormatXlsx: 'Excel', exportFormatPdf: 'PDF',
    exportDownloadBtn: 'تنزيل', exportEmailBtn: 'إرسال بالبريد الإلكتروني',
    exportDownloading: 'جارٍ التنزيل…', exportSending: 'جارٍ الإرسال…',
    exportSentToTpl: 'تم الإرسال إلى {email}',
    exportErrorMsg: 'حدث خطأ ما، يرجى المحاولة مرة أخرى.',
  },
  ru: {
    title: 'Отчёт организации', subtitle: 'Общий прогресс твоей организации за этот период по сравнению с предыдущим.',
    weekTab: 'Эта неделя', monthTab: 'Этот месяц',
    loading: 'Загрузка…', error: 'Не удалось загрузить отчёт.',
    forbiddenError: 'Чтобы увидеть этот отчёт, нужно быть менеджером организации.',
    retryBtn: 'Повторить', newLabel: 'Новое',
    memberCountLabel: 'Всего участников', activeMemberCountLabel: 'Активные участники за этот период',
    sectionStudy: 'Время учёбы', minutesLabel: 'минут (всего по организации)', sessionsLabel: 'сессий',
    sectionAccuracy: 'Точность', accuracyLabel: 'Точность по всей организации',
    sectionVocabulary: 'Словарный запас', newWordsLabel: 'Слов добавлено за этот период (всего)',
    sectionTopLearners: 'Самые активные участники', noTopLearnersLabel: 'Пока ни один участник не заработал XP за этот период.', xpUnit: 'XP',
    consentSummaryTpl: '{consented}/{total} участников дали согласие на отображение по имени в этом отчёте.',
    sectionWeakTopics: 'Самые слабые темы по организации', noWeakTopicsLabel: 'Пока недостаточно данных.', attemptsUnit: 'попыток',
    sectionBadges: 'Значки', badgesEarnedLabel: 'Значков получено за этот период (всего по организации)',
    exportFormatCsv: 'CSV', exportFormatXlsx: 'Excel', exportFormatPdf: 'PDF',
    exportDownloadBtn: 'Скачать', exportEmailBtn: 'Отправить по почте',
    exportDownloading: 'Скачивание…', exportSending: 'Отправка…',
    exportSentToTpl: 'Отправлено на {email}',
    exportErrorMsg: 'Что-то пошло не так, попробуй ещё раз.',
  },
  ja: {
    title: '組織レポート', subtitle: '前期間と比較した、あなたの組織全体の今期の進捗。',
    weekTab: '今週', monthTab: '今月',
    loading: '読み込み中…', error: 'レポートを読み込めませんでした。',
    forbiddenError: 'このレポートを見るには組織の管理者である必要があります。',
    retryBtn: '再試行', newLabel: '新規',
    memberCountLabel: '総メンバー数', activeMemberCountLabel: '今期のアクティブメンバー',
    sectionStudy: '学習時間', minutesLabel: '分（組織合計）', sessionsLabel: 'セッション',
    sectionAccuracy: '正答率', accuracyLabel: '組織全体の正答率',
    sectionVocabulary: '語彙', newWordsLabel: '今期追加された単語（合計）',
    sectionTopLearners: '最も活発なメンバー', noTopLearnersLabel: '今期まだXPを獲得したメンバーはいません。', xpUnit: 'XP',
    consentSummaryTpl: '{consented}/{total} 人のメンバーがこのレポートに氏名を表示することに同意しました。',
    sectionWeakTopics: '組織全体の弱いトピック', noWeakTopicsLabel: 'まだ十分なデータがありません。', attemptsUnit: '回',
    sectionBadges: 'バッジ', badgesEarnedLabel: '今期獲得したバッジ（組織合計）',
    exportFormatCsv: 'CSV', exportFormatXlsx: 'Excel', exportFormatPdf: 'PDF',
    exportDownloadBtn: 'ダウンロード', exportEmailBtn: 'メールで送信',
    exportDownloading: 'ダウンロード中…', exportSending: '送信中…',
    exportSentToTpl: '{email} に送信しました',
    exportErrorMsg: '問題が発生しました。もう一度お試しください。',
  },
  pt: {
    title: 'Relatório da Organização', subtitle: 'O progresso geral da tua organização neste período, em comparação com o anterior.',
    weekTab: 'Esta Semana', monthTab: 'Este Mês',
    loading: 'A carregar…', error: 'Não foi possível carregar o relatório.',
    forbiddenError: 'Precisas de ser administrador da organização para ver este relatório.',
    retryBtn: 'Tentar novamente', newLabel: 'Novo',
    memberCountLabel: 'Total de membros', activeMemberCountLabel: 'Membros ativos neste período',
    sectionStudy: 'Tempo de Estudo', minutesLabel: 'minutos (total da organização)', sessionsLabel: 'sessões',
    sectionAccuracy: 'Taxa de Precisão', accuracyLabel: 'Precisão em toda a organização',
    sectionVocabulary: 'Vocabulário', newWordsLabel: 'Palavras adicionadas neste período (total)',
    sectionTopLearners: 'Membros Mais Ativos', noTopLearnersLabel: 'Ainda nenhum membro ganhou XP neste período.', xpUnit: 'XP',
    consentSummaryTpl: '{consented}/{total} membros consentiram em aparecer com o nome neste relatório.',
    sectionWeakTopics: 'Tópicos Mais Fracos da Organização', noWeakTopicsLabel: 'Ainda não há dados suficientes.', attemptsUnit: 'tentativas',
    sectionBadges: 'Insígnias', badgesEarnedLabel: 'Insígnias conquistadas neste período (total da organização)',
    exportFormatCsv: 'CSV', exportFormatXlsx: 'Excel', exportFormatPdf: 'PDF',
    exportDownloadBtn: 'Transferir', exportEmailBtn: 'Enviar por email',
    exportDownloading: 'A transferir…', exportSending: 'A enviar…',
    exportSentToTpl: 'Enviado para {email}',
    exportErrorMsg: 'Algo correu mal, tenta novamente.',
  },
};
