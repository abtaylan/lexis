// Odak Odası metinleri — 13 dil (kullanıcı kuralı: bir özellik tüm dillerde olmalı).
// {n} yer tutucusu sayı ile değiştirilir.
import type { Locale } from '@/lib/i18n';

export type FocusStrings = {
  nav: string; title: string; subtitle: string; quiet: string;
  minutes: string; join: string; joining: string; focusedToday: string; onlineNow: string;
  you: string; focusing: string; onBreak: string; takeBreak: string; resume: string; leave: string;
  timeLeft: string; doneTitle: string; doneXp: string; doneNoXp: string; again: string;
  report: string; block: string; reportSent: string; blocked: string; emptySeat: string;
  roomLabel: string; error: string; notYet: string; backToRoom: string;
};

const TR: FocusStrings = {
  nav: 'Birlikte Çalış', title: 'Birlikte Çalış', subtitle: 'Yalnız çalışma, birlikte odaklan.',
  quiet: 'Sessiz oda: sohbet yok, herkes kendi masasında çalışır.', minutes: 'dk', join: 'Odaya katıl',
  joining: 'Katılıyor…', focusedToday: 'Bugün {n} kişi odaklandı', onlineNow: 'Şu an odada {n} kişi var',
  you: 'Sen', focusing: 'Çalışıyor', onBreak: 'Molada', takeBreak: 'Mola ver', resume: 'Devam et', leave: 'Odadan ayrıl',
  timeLeft: 'Kalan süre', doneTitle: 'Harika odaklandın!', doneXp: '+{n} XP kazandın', doneNoXp: 'Bugünkü XP sınırına ulaştın, yine de harika iş!',
  again: 'Yeni oturum', report: 'Raporla', block: 'Engelle', reportSent: 'Raporun alındı.', blocked: 'Kullanıcı engellendi.',
  emptySeat: 'Boş masa', roomLabel: 'Oda', error: 'Bir sorun oluştu, tekrar dene.', notYet: 'Bu özellik bu dilde yakında gelecek.', backToRoom: 'Odaya dön',
};
const EN: FocusStrings = {
  nav: 'Study Together', title: 'Study Together', subtitle: "Don't study alone, focus together.",
  quiet: 'Quiet room: no chat, everyone works at their own desk.', minutes: 'min', join: 'Join the room',
  joining: 'Joining…', focusedToday: '{n} people focused today', onlineNow: '{n} in the room right now',
  you: 'You', focusing: 'Focusing', onBreak: 'On break', takeBreak: 'Take a break', resume: 'Resume', leave: 'Leave room',
  timeLeft: 'Time left', doneTitle: 'Great focus!', doneXp: 'You earned +{n} XP', doneNoXp: "You've hit today's XP limit, great work anyway!",
  again: 'New session', report: 'Report', block: 'Block', reportSent: 'Report received.', blocked: 'User blocked.',
  emptySeat: 'Empty desk', roomLabel: 'Room', error: 'Something went wrong, try again.', notYet: 'This feature is coming soon in this language.', backToRoom: 'Back to room',
};
const ES: FocusStrings = {
  nav: 'Estudiar juntos', title: 'Estudiar juntos', subtitle: 'No estudies solo, concéntrate en compañía.',
  quiet: 'Sala silenciosa: sin chat, cada uno en su escritorio.', minutes: 'min', join: 'Entrar a la sala',
  joining: 'Entrando…', focusedToday: '{n} personas se concentraron hoy', onlineNow: '{n} en la sala ahora',
  you: 'Tú', focusing: 'Concentrado', onBreak: 'En descanso', takeBreak: 'Descansar', resume: 'Continuar', leave: 'Salir de la sala',
  timeLeft: 'Tiempo restante', doneTitle: '¡Gran concentración!', doneXp: 'Ganaste +{n} XP', doneNoXp: 'Alcanzaste el límite de XP de hoy, ¡buen trabajo igualmente!',
  again: 'Nueva sesión', report: 'Reportar', block: 'Bloquear', reportSent: 'Reporte recibido.', blocked: 'Usuario bloqueado.',
  emptySeat: 'Escritorio libre', roomLabel: 'Sala', error: 'Algo salió mal, inténtalo de nuevo.', notYet: 'Esta función llegará pronto en este idioma.', backToRoom: 'Volver a la sala',
};
const FR: FocusStrings = {
  nav: 'Étudier ensemble', title: 'Étudier ensemble', subtitle: 'Ne travaille pas seul, concentrez-vous ensemble.',
  quiet: 'Salle silencieuse : pas de chat, chacun à son bureau.', minutes: 'min', join: 'Rejoindre la salle',
  joining: 'Connexion…', focusedToday: '{n} personnes se sont concentrées aujourd’hui', onlineNow: '{n} dans la salle en ce moment',
  you: 'Toi', focusing: 'Concentré', onBreak: 'En pause', takeBreak: 'Faire une pause', resume: 'Reprendre', leave: 'Quitter la salle',
  timeLeft: 'Temps restant', doneTitle: 'Bravo pour ta concentration !', doneXp: 'Tu as gagné +{n} XP', doneNoXp: 'Limite d’XP du jour atteinte, bravo quand même !',
  again: 'Nouvelle session', report: 'Signaler', block: 'Bloquer', reportSent: 'Signalement reçu.', blocked: 'Utilisateur bloqué.',
  emptySeat: 'Bureau libre', roomLabel: 'Salle', error: 'Un problème est survenu, réessaie.', notYet: 'Cette fonction arrive bientôt dans cette langue.', backToRoom: 'Retour à la salle',
};
const DE: FocusStrings = {
  nav: 'Gemeinsam lernen', title: 'Gemeinsam lernen', subtitle: 'Nicht allein lernen, gemeinsam fokussieren.',
  quiet: 'Ruhiger Raum: kein Chat, jeder arbeitet an seinem Platz.', minutes: 'Min.', join: 'Raum betreten',
  joining: 'Verbinde…', focusedToday: 'Heute haben sich {n} Personen konzentriert', onlineNow: 'Gerade {n} im Raum',
  you: 'Du', focusing: 'Fokussiert', onBreak: 'In der Pause', takeBreak: 'Pause machen', resume: 'Weiter', leave: 'Raum verlassen',
  timeLeft: 'Verbleibende Zeit', doneTitle: 'Starker Fokus!', doneXp: 'Du hast +{n} XP verdient', doneNoXp: 'Heutiges XP-Limit erreicht, trotzdem super!',
  again: 'Neue Sitzung', report: 'Melden', block: 'Blockieren', reportSent: 'Meldung erhalten.', blocked: 'Nutzer blockiert.',
  emptySeat: 'Freier Platz', roomLabel: 'Raum', error: 'Etwas ist schiefgelaufen, versuche es erneut.', notYet: 'Diese Funktion kommt bald in dieser Sprache.', backToRoom: 'Zurück zum Raum',
};
const IT: FocusStrings = {
  nav: 'Studiare insieme', title: 'Studiare insieme', subtitle: 'Non studiare da solo, concentrati insieme.',
  quiet: 'Stanza silenziosa: niente chat, ognuno alla sua scrivania.', minutes: 'min', join: 'Entra nella stanza',
  joining: 'Accesso…', focusedToday: 'Oggi {n} persone si sono concentrate', onlineNow: '{n} nella stanza adesso',
  you: 'Tu', focusing: 'Concentrato', onBreak: 'In pausa', takeBreak: 'Fai una pausa', resume: 'Riprendi', leave: 'Esci dalla stanza',
  timeLeft: 'Tempo rimasto', doneTitle: 'Ottima concentrazione!', doneXp: 'Hai guadagnato +{n} XP', doneNoXp: 'Hai raggiunto il limite XP di oggi, ottimo lavoro comunque!',
  again: 'Nuova sessione', report: 'Segnala', block: 'Blocca', reportSent: 'Segnalazione ricevuta.', blocked: 'Utente bloccato.',
  emptySeat: 'Scrivania libera', roomLabel: 'Stanza', error: 'Qualcosa è andato storto, riprova.', notYet: 'Questa funzione arriverà presto in questa lingua.', backToRoom: 'Torna alla stanza',
};
const PT: FocusStrings = {
  nav: 'Estudar juntos', title: 'Estudar juntos', subtitle: 'Não estude sozinho, foque em conjunto.',
  quiet: 'Sala silenciosa: sem chat, cada um na sua mesa.', minutes: 'min', join: 'Entrar na sala',
  joining: 'Entrando…', focusedToday: '{n} pessoas focaram hoje', onlineNow: '{n} na sala agora',
  you: 'Você', focusing: 'Focado', onBreak: 'Em pausa', takeBreak: 'Fazer pausa', resume: 'Continuar', leave: 'Sair da sala',
  timeLeft: 'Tempo restante', doneTitle: 'Ótimo foco!', doneXp: 'Você ganhou +{n} XP', doneNoXp: 'Você atingiu o limite de XP de hoje, ótimo trabalho mesmo assim!',
  again: 'Nova sessão', report: 'Denunciar', block: 'Bloquear', reportSent: 'Denúncia recebida.', blocked: 'Usuário bloqueado.',
  emptySeat: 'Mesa vazia', roomLabel: 'Sala', error: 'Algo deu errado, tente novamente.', notYet: 'Este recurso chegará em breve neste idioma.', backToRoom: 'Voltar à sala',
};
const NL: FocusStrings = {
  nav: 'Samen studeren', title: 'Samen studeren', subtitle: 'Studeer niet alleen, focus samen.',
  quiet: 'Stille kamer: geen chat, iedereen werkt aan zijn eigen bureau.', minutes: 'min', join: 'Kamer betreden',
  joining: 'Verbinden…', focusedToday: 'Vandaag hebben {n} mensen gefocust', onlineNow: 'Nu {n} in de kamer',
  you: 'Jij', focusing: 'Gefocust', onBreak: 'Pauze', takeBreak: 'Pauze nemen', resume: 'Verder', leave: 'Kamer verlaten',
  timeLeft: 'Resterende tijd', doneTitle: 'Goed gefocust!', doneXp: 'Je hebt +{n} XP verdiend', doneNoXp: 'Je hebt de XP-limiet van vandaag bereikt, toch goed gedaan!',
  again: 'Nieuwe sessie', report: 'Melden', block: 'Blokkeren', reportSent: 'Melding ontvangen.', blocked: 'Gebruiker geblokkeerd.',
  emptySeat: 'Leeg bureau', roomLabel: 'Kamer', error: 'Er ging iets mis, probeer het opnieuw.', notYet: 'Deze functie komt binnenkort in deze taal.', backToRoom: 'Terug naar kamer',
};
const RU: FocusStrings = {
  nav: 'Учиться вместе', title: 'Учиться вместе', subtitle: 'Не учись один, сосредоточьтесь вместе.',
  quiet: 'Тихая комната: без чата, каждый за своим столом.', minutes: 'мин', join: 'Войти в комнату',
  joining: 'Подключение…', focusedToday: 'Сегодня сосредоточились {n} чел.', onlineNow: 'Сейчас в комнате: {n}',
  you: 'Ты', focusing: 'Работает', onBreak: 'Перерыв', takeBreak: 'Сделать перерыв', resume: 'Продолжить', leave: 'Выйти из комнаты',
  timeLeft: 'Осталось времени', doneTitle: 'Отличная концентрация!', doneXp: 'Ты получил +{n} XP', doneNoXp: 'Дневной лимит XP достигнут, всё равно отлично!',
  again: 'Новая сессия', report: 'Пожаловаться', block: 'Заблокировать', reportSent: 'Жалоба получена.', blocked: 'Пользователь заблокирован.',
  emptySeat: 'Свободный стол', roomLabel: 'Комната', error: 'Что-то пошло не так, попробуй ещё раз.', notYet: 'Эта функция скоро появится на этом языке.', backToRoom: 'В комнату',
};
const AR: FocusStrings = {
  nav: 'ندرس معًا', title: 'ندرس معًا', subtitle: 'لا تدرس وحدك، ركّزوا معًا.',
  quiet: 'غرفة هادئة: بلا دردشة، كلٌّ على مكتبه.', minutes: 'د', join: 'ادخل الغرفة',
  joining: 'جارٍ الدخول…', focusedToday: 'ركّز {n} شخصًا اليوم', onlineNow: '{n} في الغرفة الآن',
  you: 'أنت', focusing: 'يركّز', onBreak: 'في استراحة', takeBreak: 'خذ استراحة', resume: 'تابع', leave: 'غادر الغرفة',
  timeLeft: 'الوقت المتبقي', doneTitle: 'تركيز رائع!', doneXp: 'ربحت +{n} XP', doneNoXp: 'بلغت حد XP اليومي، عمل رائع على أي حال!',
  again: 'جلسة جديدة', report: 'إبلاغ', block: 'حظر', reportSent: 'تم استلام البلاغ.', blocked: 'تم حظر المستخدم.',
  emptySeat: 'مكتب فارغ', roomLabel: 'غرفة', error: 'حدث خطأ، حاول مرة أخرى.', notYet: 'ستتوفر هذه الميزة قريبًا بهذه اللغة.', backToRoom: 'العودة إلى الغرفة',
};
const JA: FocusStrings = {
  nav: 'いっしょに勉強', title: 'いっしょに勉強', subtitle: 'ひとりで勉強せず、みんなで集中しよう。',
  quiet: '静かな部屋：チャットなし、それぞれの机で作業します。', minutes: '分', join: 'ルームに参加',
  joining: '参加中…', focusedToday: '今日は{n}人が集中しました', onlineNow: '現在ルームに{n}人',
  you: 'あなた', focusing: '集中中', onBreak: '休憩中', takeBreak: '休憩する', resume: '再開', leave: 'ルームを出る',
  timeLeft: '残り時間', doneTitle: '素晴らしい集中でした！', doneXp: '+{n} XP 獲得', doneNoXp: '今日のXP上限に達しました。それでもお疲れさま！',
  again: '新しいセッション', report: '報告', block: 'ブロック', reportSent: '報告を受け付けました。', blocked: 'ユーザーをブロックしました。',
  emptySeat: '空いている机', roomLabel: 'ルーム', error: '問題が発生しました。もう一度お試しください。', notYet: 'この機能はこの言語でまもなく提供されます。', backToRoom: 'ルームに戻る',
};
const KO: FocusStrings = {
  nav: '함께 공부', title: '함께 공부', subtitle: '혼자 공부하지 말고 함께 집중하세요.',
  quiet: '조용한 방: 채팅 없이 각자 자기 책상에서 공부해요.', minutes: '분', join: '룸 입장',
  joining: '입장 중…', focusedToday: '오늘 {n}명이 집중했어요', onlineNow: '지금 룸에 {n}명',
  you: '나', focusing: '집중 중', onBreak: '휴식 중', takeBreak: '쉬기', resume: '계속하기', leave: '룸 나가기',
  timeLeft: '남은 시간', doneTitle: '훌륭한 집중이었어요!', doneXp: '+{n} XP를 얻었어요', doneNoXp: '오늘의 XP 한도에 도달했어요. 그래도 잘했어요!',
  again: '새 세션', report: '신고', block: '차단', reportSent: '신고가 접수되었어요.', blocked: '사용자를 차단했어요.',
  emptySeat: '빈 책상', roomLabel: '룸', error: '문제가 발생했어요. 다시 시도해 주세요.', notYet: '이 기능은 곧 이 언어로 제공돼요.', backToRoom: '룸으로 돌아가기',
};
const ZH: FocusStrings = {
  nav: '一起学习', title: '一起学习', subtitle: '别一个人学习，一起专注。',
  quiet: '安静房间：没有聊天，每个人在自己的座位上学习。', minutes: '分钟', join: '加入房间',
  joining: '加入中…', focusedToday: '今天有 {n} 人专注过', onlineNow: '现在房间里有 {n} 人',
  you: '你', focusing: '专注中', onBreak: '休息中', takeBreak: '休息一下', resume: '继续', leave: '离开房间',
  timeLeft: '剩余时间', doneTitle: '专注得很棒！', doneXp: '你获得了 +{n} XP', doneNoXp: '你已达到今日 XP 上限，依然很棒！',
  again: '新的专注', report: '举报', block: '屏蔽', reportSent: '已收到举报。', blocked: '已屏蔽该用户。',
  emptySeat: '空座位', roomLabel: '房间', error: '出了点问题，请重试。', notYet: '此功能即将在该语言推出。', backToRoom: '返回房间',
};

export const FOCUS_STRINGS: Record<Locale, FocusStrings> = {
  tr: TR, en: EN, es: ES, fr: FR, de: DE, it: IT, pt: PT, nl: NL, ru: RU, ar: AR, ja: JA, ko: KO, zh: ZH,
};

export const fillN = (s: string, n: number) => s.replace('{n}', String(n));

// Oda boyutu (4/8/12 kişilik) — 13 dil
export const ROOM_SIZES = [4, 8, 12] as const;
export const ROOM_SIZE_STRINGS: Record<Locale, { roomSize: string; seatsOf: string }> = {
  tr: { roomSize: 'Oda boyutu', seatsOf: '{n} kişilik' },
  en: { roomSize: 'Room size', seatsOf: '{n} seats' },
  es: { roomSize: 'Tamaño de la sala', seatsOf: '{n} puestos' },
  fr: { roomSize: 'Taille de la salle', seatsOf: '{n} places' },
  de: { roomSize: 'Raumgröße', seatsOf: '{n} Plätze' },
  it: { roomSize: 'Dimensione della stanza', seatsOf: '{n} posti' },
  pt: { roomSize: 'Tamanho da sala', seatsOf: '{n} lugares' },
  nl: { roomSize: 'Kamergrootte', seatsOf: '{n} plaatsen' },
  ru: { roomSize: 'Размер комнаты', seatsOf: '{n} мест' },
  ar: { roomSize: 'حجم الغرفة', seatsOf: '{n} مقاعد' },
  ja: { roomSize: 'ルームの人数', seatsOf: '{n}人席' },
  ko: { roomSize: '방 크기', seatsOf: '{n}석' },
  zh: { roomSize: '房间大小', seatsOf: '{n}人间' },
};
