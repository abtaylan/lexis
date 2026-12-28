'use client';

// web/src/components/schedule/ExamPlanner.tsx
// 27 Aralık 2026: Program sayfasındaki "Sınav Hatırlatıcıları" yerine geçer.
// ÖSYM sınav takvimindeki sınavlar için canlı geri sayım (gün/saat/dk/sn), birden fazla sınav
// seçme, hazır ya da kendi şablonunu seçip başlangıç tarihinden sınav gününe kadar tarihli
// çalışma planı oluşturma. Veri: /exam-calendar (bkz. backend exam_calendar.py, migration 174).

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarClock, Check, ChevronDown, ChevronUp, ExternalLink, Loader2, Sparkles, Star, Trash2, X } from 'lucide-react';
import { examCalendarApi, scheduleApi } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { getErrorMessage } from '@/lib/errors';
import type { ExamCalendarItem, ExamPlan, ExamPlanItem, ScheduleTemplate } from '@/types';

export interface PlanTemplate {
  id: string;
  name: string;
  desc: string;
  accent: string;
  items: ExamPlanItem[];
}

const STR = {
  tr: {
    title: 'Sınav Takvimi',
    sub: 'Tüm sınavlar (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS) için kalan süre. Girmek istediğin sınav(lar)ı seç, şablonuna göre program otomatik oluşsun.',
    verify: 'ÖSYM takvimini aç',
    approx: 'saat yaklaşık, sınav kılavuzunda kesinleşir',
    all: 'Tümü',
    next: 'Sıradaki sınav',
    d: 'gün', h: 'saat', m: 'dk', s: 'sn',
    apply: 'Başvuru', late: 'Geç başvuru', result: 'Sonuç',
    hasPlan: 'Planım var',
    selected: 'sınav seçildi',
    customTitle: 'Listede yok mu? Kendi sınav tarihini ekle',
    customSub: 'IELTS, TOEFL, Goethe, TestDaF, DELF, TCF… sürekli tarihli sınavlar için tarihi sen gir.',
    customName: 'Sınav adı',
    customDate: 'Sınav tarihi',
    customGo: 'Devam et',
    customBad: 'Sınav adı ve gelecekte bir tarih gir.',
    create: 'Program oluştur',
    showAll: 'Tüm sınavları göster',
    showLess: 'Daha az göster',
    empty: 'Yaklaşan sınav bulunamadı.',
    loadErr: 'Sınav takvimi yüklenemedi.',
    wizTitle: 'Çalışma programını oluştur',
    step1: '1. Şablon seç',
    step2: '2. Başlangıç tarihi',
    ready: 'Hazır',
    mine: 'Benim',
    noMine: 'Henüz kendi şablonun yok. Program sayfasında bir haftalık program hazırlayıp "Şablon olarak kaydet" dersen burada görünür.',
    perWeek: 'etkinlik / hafta',
    startLabel: 'Programa başladığın gün',
    summary: 'Program {start} tarihinden sınav gününe kadar ({days} gün) oluşturulacak.',
    makePlan: 'Programı oluştur',
    creating: 'Oluşturuluyor…',
    plansTitle: 'Sınav Planlarım',
    daysLeft: 'gün kaldı',
    examDay: 'Sınav günü',
    today: 'Bugün',
    openPlan: 'Tarihli programı aç',
    closePlan: 'Kapat',
    showFull: 'Tüm programı göster',
    del: 'Planı sil',
    delConfirm: 'Bu sınav planı silinsin mi?',
    noItems: 'Bu gün için etkinlik yok',
    planBy: 'Şablon',
    weekdays: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
    locale: 'tr-TR',
    pickTpl: 'Önce bir şablon seç.',
  },
  en: {
    title: 'Exam Calendar',
    sub: 'Time left for all exams (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Pick the exam(s) you will take and a study plan is built from your template.',
    verify: 'Open the ÖSYM calendar',
    approx: 'time is approximate, confirmed in the exam guide',
    all: 'All',
    next: 'Next exam',
    d: 'days', h: 'hrs', m: 'min', s: 'sec',
    apply: 'Application', late: 'Late application', result: 'Results',
    hasPlan: 'Has plan',
    selected: 'exam(s) selected',
    customTitle: "Not listed? Add your own exam date",
    customSub: 'For rolling exams like IELTS, TOEFL, Goethe, TestDaF, DELF, TCF enter your own date.',
    customName: 'Exam name',
    customDate: 'Exam date',
    customGo: 'Continue',
    customBad: 'Enter an exam name and a future date.',
    create: 'Create plan',
    showAll: 'Show all exams',
    showLess: 'Show less',
    empty: 'No upcoming exams found.',
    loadErr: 'Could not load the exam calendar.',
    wizTitle: 'Create your study plan',
    step1: '1. Choose a template',
    step2: '2. Start date',
    ready: 'Ready-made',
    mine: 'Mine',
    noMine: 'You have no templates yet. Build a weekly schedule and tap "Save as template" and it will show up here.',
    perWeek: 'activities / week',
    startLabel: 'The day you start',
    summary: 'The plan will run from {start} to exam day ({days} days).',
    makePlan: 'Create plan',
    creating: 'Creating…',
    plansTitle: 'My Exam Plans',
    daysLeft: 'days left',
    examDay: 'Exam day',
    today: 'Today',
    openPlan: 'Open dated plan',
    closePlan: 'Close',
    showFull: 'Show full plan',
    del: 'Delete plan',
    delConfirm: 'Delete this exam plan?',
    noItems: 'Nothing scheduled',
    planBy: 'Template',
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    locale: 'en-GB',
    pickTpl: 'Pick a template first.',
  },
};

// 27 Aralık 2026: diğer 11 dil (tr/en dışı). Eksik anahtar İngilizceye düşer.
const STR_ALL: Record<string, typeof STR.en> = {
  tr: STR.tr as typeof STR.en,
  en: STR.en,
  de: { ...STR.en, title: "Prüfungskalender", sub: "Verbleibende Zeit für alle Prüfungen (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Wähle deine Prüfung(en) – aus deiner Vorlage entsteht automatisch ein Lernplan.", verify: "ÖSYM-Kalender öffnen", approx: "Uhrzeit ungefähr, endgültig laut Prüfungshandbuch", all: "Alle", next: "Nächste Prüfung", d: "Tage", h: "Std", m: "Min", s: "Sek", apply: "Anmeldung", late: "Späte Anmeldung", result: "Ergebnis", hasPlan: "Plan vorhanden", selected: "Prüfung(en) ausgewählt", customTitle: "Nicht dabei? Eigenes Prüfungsdatum hinzufügen", customSub: "Für fortlaufende Prüfungen wie IELTS, TOEFL, Goethe, TestDaF, DELF, TCF gibst du das Datum selbst ein.", customName: "Prüfungsname", customDate: "Prüfungsdatum", customGo: "Weiter", customBad: "Gib einen Prüfungsnamen und ein Datum in der Zukunft ein.", create: "Plan erstellen", showAll: "Alle Prüfungen anzeigen", showLess: "Weniger anzeigen", empty: "Keine anstehenden Prüfungen gefunden.", loadErr: "Der Prüfungskalender konnte nicht geladen werden.", wizTitle: "Lernplan erstellen", step1: "1. Vorlage wählen", step2: "2. Startdatum", ready: "Fertig", mine: "Eigene", noMine: "Du hast noch keine eigenen Vorlagen. Erstelle einen Wochenplan und tippe auf „Als Vorlage speichern“, dann erscheint er hier.", perWeek: "Aktivitäten / Woche", startLabel: "Tag, an dem du beginnst", summary: "Der Plan läuft vom {start} bis zum Prüfungstag ({days} Tage).", makePlan: "Plan erstellen", creating: "Wird erstellt…", plansTitle: "Meine Prüfungspläne", daysLeft: "Tage übrig", examDay: "Prüfungstag", today: "Heute", openPlan: "Datierten Plan öffnen", closePlan: "Schließen", showFull: "Gesamten Plan zeigen", del: "Plan löschen", delConfirm: "Diesen Prüfungsplan löschen?", noItems: "Nichts geplant", planBy: "Vorlage", weekdays: ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"], locale: "de-DE", pickTpl: "Wähle zuerst eine Vorlage." },
  fr: { ...STR.en, title: "Calendrier des examens", sub: "Temps restant pour tous les examens (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Choisis ton ou tes examens : un plan d'étude se crée automatiquement à partir de ton modèle.", verify: "Ouvrir le calendrier ÖSYM", approx: "heure approximative, confirmée dans le guide de l'examen", all: "Tous", next: "Prochain examen", d: "jours", h: "h", m: "min", s: "s", apply: "Inscription", late: "Inscription tardive", result: "Résultats", hasPlan: "Plan créé", selected: "examen(s) sélectionné(s)", customTitle: "Pas dans la liste ? Ajoute ta propre date d'examen", customSub: "Pour les examens à dates libres comme IELTS, TOEFL, Goethe, TestDaF, DELF, TCF, saisis la date toi-même.", customName: "Nom de l'examen", customDate: "Date de l'examen", customGo: "Continuer", customBad: "Saisis un nom d'examen et une date future.", create: "Créer le plan", showAll: "Afficher tous les examens", showLess: "Afficher moins", empty: "Aucun examen à venir.", loadErr: "Impossible de charger le calendrier des examens.", wizTitle: "Créer ton plan d'étude", step1: "1. Choisir un modèle", step2: "2. Date de début", ready: "Prêts", mine: "Les miens", noMine: "Tu n'as pas encore de modèle. Crée un programme hebdomadaire puis touche « Enregistrer comme modèle » : il apparaîtra ici.", perWeek: "activités / semaine", startLabel: "Le jour où tu commences", summary: "Le plan ira du {start} au jour de l'examen ({days} jours).", makePlan: "Créer le plan", creating: "Création…", plansTitle: "Mes plans d'examen", daysLeft: "jours restants", examDay: "Jour de l'examen", today: "Aujourd'hui", openPlan: "Ouvrir le plan daté", closePlan: "Fermer", showFull: "Afficher tout le plan", del: "Supprimer le plan", delConfirm: "Supprimer ce plan d'examen ?", noItems: "Rien de prévu", planBy: "Modèle", weekdays: ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"], locale: "fr-FR", pickTpl: "Choisis d'abord un modèle." },
  es: { ...STR.en, title: "Calendario de exámenes", sub: "Tiempo restante de todos los exámenes (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Elige el examen o los exámenes y se creará un plan de estudio automático según tu plantilla.", verify: "Abrir el calendario ÖSYM", approx: "hora aproximada, se confirma en la guía del examen", all: "Todos", next: "Próximo examen", d: "días", h: "h", m: "min", s: "s", apply: "Inscripción", late: "Inscripción tardía", result: "Resultados", hasPlan: "Con plan", selected: "examen(es) seleccionado(s)", customTitle: "¿No está en la lista? Añade tu propia fecha", customSub: "Para exámenes con fechas abiertas como IELTS, TOEFL, Goethe, TestDaF, DELF, TCF, introduce la fecha tú mismo.", customName: "Nombre del examen", customDate: "Fecha del examen", customGo: "Continuar", customBad: "Introduce un nombre de examen y una fecha futura.", create: "Crear plan", showAll: "Mostrar todos los exámenes", showLess: "Mostrar menos", empty: "No hay exámenes próximos.", loadErr: "No se pudo cargar el calendario de exámenes.", wizTitle: "Crea tu plan de estudio", step1: "1. Elige una plantilla", step2: "2. Fecha de inicio", ready: "Listas", mine: "Mías", noMine: "Aún no tienes plantillas. Crea un horario semanal y pulsa «Guardar como plantilla» para verla aquí.", perWeek: "actividades / semana", startLabel: "El día en que empiezas", summary: "El plan irá del {start} al día del examen ({days} días).", makePlan: "Crear plan", creating: "Creando…", plansTitle: "Mis planes de examen", daysLeft: "días restantes", examDay: "Día del examen", today: "Hoy", openPlan: "Abrir plan con fechas", closePlan: "Cerrar", showFull: "Mostrar todo el plan", del: "Eliminar plan", delConfirm: "¿Eliminar este plan de examen?", noItems: "Nada programado", planBy: "Plantilla", weekdays: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"], locale: "es-ES", pickTpl: "Elige primero una plantilla." },
  it: { ...STR.en, title: "Calendario degli esami", sub: "Tempo rimasto per tutti gli esami (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Scegli gli esami che sosterrai: il piano di studio si crea da solo dal tuo modello.", verify: "Apri il calendario ÖSYM", approx: "orario indicativo, confermato nella guida dell'esame", all: "Tutti", next: "Prossimo esame", d: "giorni", h: "ore", m: "min", s: "s", apply: "Iscrizione", late: "Iscrizione tardiva", result: "Risultati", hasPlan: "Piano creato", selected: "esame/i selezionato/i", customTitle: "Non c'è in elenco? Aggiungi la tua data", customSub: "Per esami a date libere come IELTS, TOEFL, Goethe, TestDaF, DELF, TCF inserisci tu la data.", customName: "Nome dell'esame", customDate: "Data dell'esame", customGo: "Continua", customBad: "Inserisci il nome dell'esame e una data futura.", create: "Crea piano", showAll: "Mostra tutti gli esami", showLess: "Mostra meno", empty: "Nessun esame in arrivo.", loadErr: "Impossibile caricare il calendario degli esami.", wizTitle: "Crea il tuo piano di studio", step1: "1. Scegli un modello", step2: "2. Data di inizio", ready: "Pronti", mine: "Miei", noMine: "Non hai ancora modelli. Crea un programma settimanale e tocca «Salva come modello»: comparirà qui.", perWeek: "attività / settimana", startLabel: "Il giorno in cui inizi", summary: "Il piano andrà dal {start} al giorno dell'esame ({days} giorni).", makePlan: "Crea piano", creating: "Creazione…", plansTitle: "I miei piani d'esame", daysLeft: "giorni rimasti", examDay: "Giorno dell'esame", today: "Oggi", openPlan: "Apri il piano con date", closePlan: "Chiudi", showFull: "Mostra tutto il piano", del: "Elimina piano", delConfirm: "Eliminare questo piano d'esame?", noItems: "Niente in programma", planBy: "Modello", weekdays: ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"], locale: "it-IT", pickTpl: "Scegli prima un modello." },
  pt: { ...STR.en, title: "Calendário de exames", sub: "Tempo restante para todos os exames (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Escolha o(s) exame(s) e um plano de estudo é criado automaticamente a partir do seu modelo.", verify: "Abrir o calendário ÖSYM", approx: "horário aproximado, confirmado no guia do exame", all: "Todos", next: "Próximo exame", d: "dias", h: "h", m: "min", s: "s", apply: "Inscrição", late: "Inscrição tardia", result: "Resultados", hasPlan: "Com plano", selected: "exame(s) selecionado(s)", customTitle: "Não está na lista? Adicione sua própria data", customSub: "Para exames com datas abertas como IELTS, TOEFL, Goethe, TestDaF, DELF, TCF, informe a data você mesmo.", customName: "Nome do exame", customDate: "Data do exame", customGo: "Continuar", customBad: "Informe o nome do exame e uma data futura.", create: "Criar plano", showAll: "Mostrar todos os exames", showLess: "Mostrar menos", empty: "Nenhum exame próximo.", loadErr: "Não foi possível carregar o calendário de exames.", wizTitle: "Crie seu plano de estudo", step1: "1. Escolha um modelo", step2: "2. Data de início", ready: "Prontos", mine: "Meus", noMine: "Você ainda não tem modelos. Monte um cronograma semanal e toque em “Salvar como modelo” para vê-lo aqui.", perWeek: "atividades / semana", startLabel: "O dia em que você começa", summary: "O plano vai de {start} até o dia do exame ({days} dias).", makePlan: "Criar plano", creating: "Criando…", plansTitle: "Meus planos de exame", daysLeft: "dias restantes", examDay: "Dia do exame", today: "Hoje", openPlan: "Abrir plano com datas", closePlan: "Fechar", showFull: "Mostrar o plano completo", del: "Excluir plano", delConfirm: "Excluir este plano de exame?", noItems: "Nada programado", planBy: "Modelo", weekdays: ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"], locale: "pt-BR", pickTpl: "Escolha um modelo primeiro." },
  nl: { ...STR.en, title: "Examenkalender", sub: "Resterende tijd voor alle examens (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Kies je examen(s) en er wordt automatisch een studieplan gemaakt op basis van je sjabloon.", verify: "ÖSYM-kalender openen", approx: "tijd bij benadering, definitief in de examengids", all: "Alle", next: "Volgend examen", d: "dagen", h: "uur", m: "min", s: "sec", apply: "Aanmelding", late: "Late aanmelding", result: "Uitslag", hasPlan: "Plan aanwezig", selected: "examen(s) geselecteerd", customTitle: "Niet in de lijst? Voeg je eigen examendatum toe", customSub: "Voor examens met vrije data zoals IELTS, TOEFL, Goethe, TestDaF, DELF, TCF vul je de datum zelf in.", customName: "Naam van het examen", customDate: "Examendatum", customGo: "Doorgaan", customBad: "Vul een examennaam en een datum in de toekomst in.", create: "Plan maken", showAll: "Alle examens tonen", showLess: "Minder tonen", empty: "Geen aankomende examens gevonden.", loadErr: "De examenkalender kon niet worden geladen.", wizTitle: "Maak je studieplan", step1: "1. Kies een sjabloon", step2: "2. Startdatum", ready: "Kant-en-klaar", mine: "Mijn sjablonen", noMine: "Je hebt nog geen eigen sjablonen. Maak een weekrooster en tik op “Opslaan als sjabloon”, dan verschijnt het hier.", perWeek: "activiteiten / week", startLabel: "De dag waarop je begint", summary: "Het plan loopt van {start} tot de examendag ({days} dagen).", makePlan: "Plan maken", creating: "Bezig met maken…", plansTitle: "Mijn examenplannen", daysLeft: "dagen te gaan", examDay: "Examendag", today: "Vandaag", openPlan: "Plan met data openen", closePlan: "Sluiten", showFull: "Hele plan tonen", del: "Plan verwijderen", delConfirm: "Dit examenplan verwijderen?", noItems: "Niets gepland", planBy: "Sjabloon", weekdays: ["Zondag", "Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag"], locale: "nl-NL", pickTpl: "Kies eerst een sjabloon." },
  ru: { ...STR.en, title: "Календарь экзаменов", sub: "Оставшееся время до всех экзаменов (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Выбери экзамен(ы), и план подготовки создастся автоматически по твоему шаблону.", verify: "Открыть календарь ÖSYM", approx: "время приблизительное, уточняется в руководстве экзамена", all: "Все", next: "Ближайший экзамен", d: "дн.", h: "ч", m: "мин", s: "с", apply: "Подача заявки", late: "Поздняя подача", result: "Результаты", hasPlan: "Есть план", selected: "экзамен(ов) выбрано", customTitle: "Нет в списке? Добавь свою дату экзамена", customSub: "Для экзаменов с гибкими датами (IELTS, TOEFL, Goethe, TestDaF, DELF, TCF) введи дату сам.", customName: "Название экзамена", customDate: "Дата экзамена", customGo: "Продолжить", customBad: "Введи название экзамена и дату в будущем.", create: "Создать план", showAll: "Показать все экзамены", showLess: "Показать меньше", empty: "Предстоящих экзаменов не найдено.", loadErr: "Не удалось загрузить календарь экзаменов.", wizTitle: "Создай план подготовки", step1: "1. Выбери шаблон", step2: "2. Дата начала", ready: "Готовые", mine: "Мои", noMine: "У тебя пока нет своих шаблонов. Составь недельное расписание и нажми «Сохранить как шаблон» — он появится здесь.", perWeek: "занятий / неделя", startLabel: "День начала", summary: "План будет составлен с {start} до дня экзамена ({days} дн.).", makePlan: "Создать план", creating: "Создание…", plansTitle: "Мои планы к экзаменам", daysLeft: "дн. осталось", examDay: "День экзамена", today: "Сегодня", openPlan: "Открыть план по датам", closePlan: "Закрыть", showFull: "Показать весь план", del: "Удалить план", delConfirm: "Удалить этот план к экзамену?", noItems: "Ничего не запланировано", planBy: "Шаблон", weekdays: ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"], locale: "ru-RU", pickTpl: "Сначала выбери шаблон." },
  ar: { ...STR.en, title: "تقويم الامتحانات", sub: "الوقت المتبقي لجميع الامتحانات (ÖSYM وJLPT وHSK وTOPIK وDELE وCELI وCILS). اختر الامتحان أو الامتحانات التي ستدخلها وسيُنشأ جدول دراسة تلقائيًا بحسب قالبك.", verify: "افتح تقويم ÖSYM", approx: "الوقت تقريبي ويُحدَّد نهائيًا في دليل الامتحان", all: "الكل", next: "الامتحان القادم", d: "يوم", h: "ساعة", m: "دقيقة", s: "ثانية", apply: "التسجيل", late: "التسجيل المتأخر", result: "النتائج", hasPlan: "لديه خطة", selected: "امتحان محدد", customTitle: "غير موجود في القائمة؟ أضف موعد امتحانك", customSub: "للامتحانات ذات المواعيد المفتوحة مثل IELTS وTOEFL وGoethe وTestDaF وDELF وTCF أدخل التاريخ بنفسك.", customName: "اسم الامتحان", customDate: "تاريخ الامتحان", customGo: "متابعة", customBad: "أدخل اسم الامتحان وتاريخًا في المستقبل.", create: "إنشاء خطة", showAll: "عرض كل الامتحانات", showLess: "عرض أقل", empty: "لا توجد امتحانات قادمة.", loadErr: "تعذّر تحميل تقويم الامتحانات.", wizTitle: "أنشئ خطة الدراسة", step1: "١. اختر قالبًا", step2: "٢. تاريخ البدء", ready: "جاهزة", mine: "قوالبي", noMine: "ليس لديك قوالب بعد. أعدّ جدولًا أسبوعيًا ثم اضغط «حفظ كقالب» ليظهر هنا.", perWeek: "نشاط / أسبوع", startLabel: "يوم بدء الدراسة", summary: "ستمتد الخطة من {start} حتى يوم الامتحان ({days} يومًا).", makePlan: "إنشاء الخطة", creating: "جارٍ الإنشاء…", plansTitle: "خطط امتحاناتي", daysLeft: "يومًا متبقيًا", examDay: "يوم الامتحان", today: "اليوم", openPlan: "فتح الخطة بالتواريخ", closePlan: "إغلاق", showFull: "عرض الخطة كاملة", del: "حذف الخطة", delConfirm: "هل تريد حذف خطة هذا الامتحان؟", noItems: "لا يوجد شيء مجدول", planBy: "القالب", weekdays: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"], locale: "ar", pickTpl: "اختر قالبًا أولًا." },
  ja: { ...STR.en, title: "試験カレンダー", sub: "すべての試験（ÖSYM、JLPT、HSK、TOPIK、DELE、CELI、CILS）までの残り時間。受験する試験を選ぶと、テンプレートに沿って学習計画が自動で作成されます。", verify: "ÖSYMカレンダーを開く", approx: "時刻は目安で、試験要項で確定します", all: "すべて", next: "次の試験", d: "日", h: "時間", m: "分", s: "秒", apply: "出願", late: "追加出願", result: "結果発表", hasPlan: "計画あり", selected: "件の試験を選択中", customTitle: "一覧にない？ 試験日を自分で追加", customSub: "IELTS、TOEFL、Goethe、TestDaF、DELF、TCFなど随時受験できる試験は、日付を自分で入力してください。", customName: "試験名", customDate: "試験日", customGo: "次へ", customBad: "試験名と未来の日付を入力してください。", create: "計画を作成", showAll: "すべての試験を表示", showLess: "表示を減らす", empty: "予定されている試験はありません。", loadErr: "試験カレンダーを読み込めませんでした。", wizTitle: "学習計画を作成", step1: "1. テンプレートを選ぶ", step2: "2. 開始日", ready: "既成", mine: "マイテンプレート", noMine: "まだテンプレートがありません。週間スケジュールを作り「テンプレートとして保存」をタップするとここに表示されます。", perWeek: "アクティビティ / 週", startLabel: "学習を始める日", summary: "計画は{start}から試験当日まで（{days}日間）作成されます。", makePlan: "計画を作成", creating: "作成中…", plansTitle: "私の試験計画", daysLeft: "日前", examDay: "試験当日", today: "今日", openPlan: "日付入り計画を開く", closePlan: "閉じる", showFull: "計画をすべて表示", del: "計画を削除", delConfirm: "この試験計画を削除しますか？", noItems: "予定なし", planBy: "テンプレート", weekdays: ["日曜日", "月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日"], locale: "ja-JP", pickTpl: "先にテンプレートを選んでください。" },
  ko: { ...STR.en, title: "시험 일정", sub: "모든 시험(ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS)까지 남은 시간입니다. 응시할 시험을 선택하면 템플릿에 따라 학습 계획이 자동으로 만들어집니다.", verify: "ÖSYM 일정 열기", approx: "시간은 대략적이며 시험 안내서에서 확정됩니다", all: "전체", next: "다음 시험", d: "일", h: "시간", m: "분", s: "초", apply: "접수", late: "추가 접수", result: "성적 발표", hasPlan: "계획 있음", selected: "개 시험 선택됨", customTitle: "목록에 없나요? 시험 날짜를 직접 추가", customSub: "IELTS, TOEFL, Goethe, TestDaF, DELF, TCF처럼 상시 시행되는 시험은 날짜를 직접 입력하세요.", customName: "시험 이름", customDate: "시험 날짜", customGo: "계속", customBad: "시험 이름과 미래의 날짜를 입력하세요.", create: "계획 만들기", showAll: "모든 시험 보기", showLess: "간략히 보기", empty: "예정된 시험이 없습니다.", loadErr: "시험 일정을 불러오지 못했습니다.", wizTitle: "학습 계획 만들기", step1: "1. 템플릿 선택", step2: "2. 시작일", ready: "기본", mine: "내 템플릿", noMine: "아직 내 템플릿이 없습니다. 주간 일정을 만든 뒤 '템플릿으로 저장'을 누르면 여기에 표시됩니다.", perWeek: "활동 / 주", startLabel: "시작하는 날", summary: "계획은 {start}부터 시험 당일까지({days}일) 만들어집니다.", makePlan: "계획 만들기", creating: "만드는 중…", plansTitle: "내 시험 계획", daysLeft: "일 남음", examDay: "시험 당일", today: "오늘", openPlan: "날짜별 계획 열기", closePlan: "닫기", showFull: "전체 계획 보기", del: "계획 삭제", delConfirm: "이 시험 계획을 삭제할까요?", noItems: "예정된 활동 없음", planBy: "템플릿", weekdays: ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"], locale: "ko-KR", pickTpl: "먼저 템플릿을 선택하세요." },
  zh: { ...STR.en, title: "考试日历", sub: "所有考试（ÖSYM、JLPT、HSK、TOPIK、DELE、CELI、CILS）的剩余时间。选择你要参加的考试，系统会根据你的模板自动生成学习计划。", verify: "打开 ÖSYM 日历", approx: "时间为大致时间，以考试指南为准", all: "全部", next: "下一场考试", d: "天", h: "小时", m: "分", s: "秒", apply: "报名", late: "补报名", result: "成绩公布", hasPlan: "已有计划", selected: "场考试已选", customTitle: "列表里没有？自己添加考试日期", customSub: "IELTS、TOEFL、Goethe、TestDaF、DELF、TCF 等全年可考的考试，请自己输入日期。", customName: "考试名称", customDate: "考试日期", customGo: "继续", customBad: "请输入考试名称和一个未来的日期。", create: "创建计划", showAll: "显示全部考试", showLess: "收起", empty: "没有即将举行的考试。", loadErr: "无法加载考试日历。", wizTitle: "创建学习计划", step1: "1. 选择模板", step2: "2. 开始日期", ready: "现成模板", mine: "我的模板", noMine: "你还没有自己的模板。先做一份每周计划，点“保存为模板”，它就会出现在这里。", perWeek: "项活动 / 周", startLabel: "开始学习的日期", summary: "计划将从 {start} 排到考试当天（共 {days} 天）。", makePlan: "创建计划", creating: "正在创建…", plansTitle: "我的考试计划", daysLeft: "天后考试", examDay: "考试当天", today: "今天", openPlan: "打开带日期的计划", closePlan: "关闭", showFull: "显示完整计划", del: "删除计划", delConfirm: "删除这个考试计划吗？", noItems: "暂无安排", planBy: "模板", weekdays: ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"], locale: "zh-CN", pickTpl: "请先选择模板。" },
};

const CODE_LABEL: Record<string, string> = { yds: 'YDS', yokdil: 'YÖKDİL', 'e-yds': 'e-YDS', 'e-yokdil': 'e-YÖKDİL', 'e-tep': 'e-TEP', jlpt: 'JLPT', hsk: 'HSK', topik: 'TOPIK', dele: 'DELE', celi: 'CELI', cils: 'CILS' };
const CUSTOM_EXAMS = ['IELTS', 'TOEFL', 'Goethe-Zertifikat', 'TestDaF', 'DELF/DALF', 'TCF', 'SIELE', 'DELE', 'CILS', 'CELI', 'CAPLE', 'Celpe-Bras', 'TORFL', 'NT2', 'Arabic Proficiency', 'JLPT', 'TOPIK', 'HSK'];
const CODE_COLOR: Record<string, string> = { yds: '#185FA5', yokdil: '#534AB7', 'e-yds': '#0F6E56', 'e-yokdil': '#9A3412', 'e-tep': '#B7791F', jlpt: '#BE185D', hsk: '#B91C1C', topik: '#0369A1', dele: '#C2410C', celi: '#15803D', cils: '#6D28D9' };

function parts(ms: number) {
  const t = Math.max(0, ms);
  const days = Math.floor(t / 86400000);
  const hours = Math.floor((t % 86400000) / 3600000);
  const mins = Math.floor((t % 3600000) / 60000);
  const secs = Math.floor((t % 60000) / 1000);
  return { days, hours, mins, secs };
}

// Europe/Istanbul takvim günü (UTC+3) -> 'YYYY-MM-DD'
function istanbulDay(iso: string): string {
  return new Date(new Date(iso).getTime() + 3 * 3600000).toISOString().slice(0, 10);
}

function ymd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dayDiff(a: string, b: string): number {
  return Math.round((new Date(`${b}T00:00:00`).getTime() - new Date(`${a}T00:00:00`).getTime()) / 86400000);
}

function Tile({ v, label, dark }: { v: number; label: string; dark?: boolean }) {
  return (
    <div className={`min-w-[58px] rounded-xl px-2 py-2 text-center ${dark ? 'bg-white/10' : 'bg-slate-50 dark:bg-slate-800'}`}>
      <p className={`text-xl font-extrabold tabular-nums leading-none ${dark ? 'text-white' : 'text-gray-900 dark:text-slate-100'}`}>{String(v).padStart(2, '0')}</p>
      <p className={`mt-1 text-[10px] uppercase tracking-wide ${dark ? 'text-white/60' : 'text-gray-400 dark:text-slate-500'}`}>{label}</p>
    </div>
  );
}

function PlanWizard({ exams, templates, onClose, onDone }: {
  exams: ExamCalendarItem[];
  templates: PlanTemplate[];
  onClose: () => void;
  onDone: () => void;
}) {
  const { locale } = useLocale();
  const L = STR_ALL[locale] ?? STR.en;
  const [tab, setTab] = useState<'ready' | 'mine'>('ready');
  const [mine, setMine] = useState<ScheduleTemplate[]>([]);
  const [loadingMine, setLoadingMine] = useState(true);
  const [picked, setPicked] = useState<{ kind: 'ready' | 'custom'; id: string } | null>(null);
  const [start, setStart] = useState(ymd(new Date()));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    scheduleApi.getTemplates().then(setMine).catch(() => setMine([])).finally(() => setLoadingMine(false));
  }, []);

  const firstExamDay = istanbulDay(exams[0].exam_at);
  const earliest = exams.reduce((a, e) => (e.exam_at < a ? e.exam_at : a), exams[0].exam_at);
  const maxStart = istanbulDay(earliest);

  const chosen = useMemo(() => {
    if (!picked) return null;
    if (picked.kind === 'ready') {
      const t = templates.find((x) => x.id === picked.id);
      return t ? { name: t.name, items: t.items } : null;
    }
    const t = mine.find((x) => x.id === picked.id);
    return t ? {
      name: t.name,
      items: t.items.map((i) => ({ day_of_week: i.day_of_week, time_slot: i.time_slot, activity: i.activity, duration_min: i.duration_min, link_url: i.link_url ?? undefined })),
    } : null;
  }, [picked, templates, mine]);

  const submit = async () => {
    if (!chosen || !picked) { setError(L.pickTpl); return; }
    setBusy(true); setError('');
    try {
      for (const e of exams) {
        const isCustom = e.id.startsWith('custom:');
        await examCalendarApi.createPlan({
          ...(isCustom
            ? { custom_exam_name: e.name, custom_exam_code: e.code, custom_exam_date: istanbulDay(e.exam_at) }
            : { exam_calendar_id: e.id }),
          start_date: start > istanbulDay(e.exam_at) ? istanbulDay(e.exam_at) : start,
          template_kind: picked.kind,
          template_name: chosen.name,
          items: chosen.items,
        });
      }
      onDone();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, L.loadErr));
    } finally { setBusy(false); }
  };

  const days = Math.max(0, dayDiff(start, firstExamDay));
  const startFmt = new Date(`${start}T00:00:00`).toLocaleDateString(L.locale);

  const card = (key: string, name: string, desc: string, count: number, accent: string, isPicked: boolean, onPick: () => void, mineBadge?: boolean) => (
    <button
      key={key}
      onClick={onPick}
      className={`w-full text-left rounded-2xl border p-3 transition-colors flex items-center gap-3 ${isPicked ? 'border-[#4C6FFF] bg-[#F1F4FF] dark:bg-[#4C6FFF]/10' : 'border-gray-100 dark:border-slate-800 hover:border-gray-200 dark:hover:border-slate-700'}`}
    >
      <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${accent}1a`, color: accent }}>
        {mineBadge ? <Star className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 truncate">{name}</p>
        {desc && <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{desc}</p>}
        <p className="text-[11px] text-gray-400 dark:text-slate-500">{count} {L.perWeek}</p>
      </div>
      {isPicked && <Check className="w-4 h-4 text-[#4C6FFF] shrink-0" />}
    </button>
  );

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100 dark:border-slate-800 sticky top-0 bg-white dark:bg-slate-900 z-10">
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-slate-100">{L.wizTitle}</h2>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{exams.map((e) => e.name).join(' · ')}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800"><X className="w-4 h-4" /></button>
        </div>

        <div className="px-6 py-4 space-y-4">
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 mb-2">{L.step1}</p>
            <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 rounded-full p-1 w-fit mb-3">
              {(['ready', 'mine'] as const).map((k) => (
                <button key={k} onClick={() => setTab(k)} className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${tab === k ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 shadow-sm' : 'text-gray-500 dark:text-slate-400'}`}>
                  {k === 'ready' ? `${L.ready} (${templates.length})` : `${L.mine} (${mine.length})`}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {tab === 'ready' && templates.map((tpl) => card(tpl.id, tpl.name, tpl.desc, tpl.items.length, tpl.accent, picked?.kind === 'ready' && picked.id === tpl.id, () => setPicked({ kind: 'ready', id: tpl.id })))}
              {tab === 'mine' && (loadingMine ? (
                <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="w-4 h-4 animate-spin" /></div>
              ) : mine.length === 0 ? (
                <p className="text-xs text-gray-400 dark:text-slate-500 px-1 py-2">{L.noMine}</p>
              ) : mine.map((tpl) => card(tpl.id, tpl.name, '', tpl.items.length, '#B7791F', picked?.kind === 'custom' && picked.id === tpl.id, () => setPicked({ kind: 'custom', id: tpl.id }), true)))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 mb-2">{L.step2}</p>
            <label className="block text-[11px] text-gray-500 dark:text-slate-400 mb-1">{L.startLabel}</label>
            <input type="date" value={start} max={maxStart} onChange={(e) => setStart(e.target.value)} className="text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#4C6FFF]" />
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">{L.summary.replace('{start}', startFmt).replace('{days}', String(days))}</p>
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}
          <button onClick={submit} disabled={busy || !picked} className="w-full flex items-center justify-center gap-2 bg-[#3B5BDB] hover:bg-[#3350c4] disabled:opacity-50 text-white rounded-xl py-3 text-sm font-semibold transition-colors">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {busy ? L.creating : L.makePlan}
          </button>
        </div>
      </div>
    </div>
  );
}

function PlanCard({ plan, now, onDelete }: { plan: ExamPlan; now: number; onDelete: () => void }) {
  const { locale } = useLocale();
  const L = STR_ALL[locale] ?? STR.en;
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(false);

  const todayStr = ymd(new Date(now));
  const examDay = istanbulDay(plan.exam_at);
  const total = Math.max(1, dayDiff(plan.start_date, examDay));
  const done = Math.min(total, Math.max(0, dayDiff(plan.start_date, todayStr)));
  const pct = Math.round((done / total) * 100);
  const left = Math.max(0, dayDiff(todayStr, examDay));

  const dates = useMemo(() => {
    const out: { date: string; label: string; items: ExamPlanItem[]; isExam: boolean }[] = [];
    const n = dayDiff(plan.start_date, examDay);
    for (let i = 0; i <= n; i++) {
      const d = new Date(`${plan.start_date}T00:00:00`);
      d.setDate(d.getDate() + i);
      const key = ymd(d);
      const items = plan.items.filter((it) => it.day_of_week === d.getDay()).sort((a, b) => a.time_slot.localeCompare(b.time_slot));
      out.push({ date: key, label: `${d.toLocaleDateString(L.locale, { day: 'numeric', month: 'short' })} · ${L.weekdays[d.getDay()]}`, items: key === examDay ? [] : items, isExam: key === examDay });
    }
    return out;
  }, [plan, examDay, L]);

  const visible = full ? dates : dates.filter((x) => x.date >= todayStr).slice(0, 10);

  return (
    <div className="rounded-2xl border border-gray-100 dark:border-slate-800 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{plan.exam_name}</p>
          <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{L.planBy}: {plan.template_name}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-[#9A3412] bg-[#FDEEEA] rounded-lg px-2 py-1">{left > 0 ? `${left} ${L.daysLeft}` : L.examDay}</span>
          <button onClick={() => { if (confirm(L.delConfirm)) onDelete(); }} title={L.del} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-300 dark:text-slate-600 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"><Trash2 className="w-4 h-4" /></button>
        </div>
      </div>
      <div className="mt-3 h-2 w-full rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden"><div className="h-full rounded-full bg-[#4C6FFF]" style={{ width: `${pct}%` }} /></div>
      <button onClick={() => setOpen((o) => !o)} className="mt-3 flex items-center gap-1 text-xs font-medium text-[#3B5BDB]">
        {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}{open ? L.closePlan : L.openPlan}
      </button>
      {open && (
        <div className="mt-3 space-y-2">
          {visible.map((day) => (
            <div key={day.date} className={`rounded-xl px-3 py-2 ${day.date === todayStr ? 'bg-[#F1F4FF] dark:bg-[#4C6FFF]/10 border border-[#4C6FFF]/30' : day.isExam ? 'bg-[#FDEEEA] dark:bg-[#9A3412]/10' : 'bg-slate-50 dark:bg-slate-800'}`}>
              <p className="text-xs font-semibold text-gray-700 dark:text-slate-300">
                {day.label}{day.date === todayStr ? ` · ${L.today}` : ''}{day.isExam ? ` · ${L.examDay}` : ''}
              </p>
              {!day.isExam && (day.items.length === 0 ? (
                <p className="text-[11px] text-gray-400 dark:text-slate-500">{L.noItems}</p>
              ) : (
                <ul className="mt-1 space-y-0.5">
                  {day.items.map((it, i) => (
                    <li key={i} className="text-xs text-gray-600 dark:text-slate-400 flex items-center gap-2">
                      <span className="tabular-nums text-gray-400 dark:text-slate-500">{it.time_slot}</span>
                      {it.link_url ? <a href={it.link_url} target="_blank" rel="noopener noreferrer" className="hover:text-[#3B5BDB] underline decoration-dotted">{it.activity}</a> : <span>{it.activity}</span>}
                      <span className="text-gray-300 dark:text-slate-600">· {it.duration_min} dk</span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          ))}
          {!full && dates.length > visible.length && (
            <button onClick={() => setFull(true)} className="text-xs font-medium text-[#3B5BDB]">{L.showFull}</button>
          )}
        </div>
      )}
    </div>
  );
}

// compact: çalışma programı zaten kuruluysa takvim tek satıra iner, istenirse açılır.
export function ExamPlanner({ templates, compact = false, refreshKey = 0 }: { templates: PlanTemplate[]; compact?: boolean; refreshKey?: number }) {
  const [expanded, setExpanded] = useState(false);
  const { locale } = useLocale();
  const L = STR_ALL[locale] ?? STR.en;
  const [exams, setExams] = useState<ExamCalendarItem[]>([]);
  const [plans, setPlans] = useState<ExamPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [wizard, setWizard] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customDate, setCustomDate] = useState('');
  const [customErr, setCustomErr] = useState('');
  const [customExam, setCustomExam] = useState<ExamCalendarItem | null>(null);
  const [now, setNow] = useState(0);

  const load = useCallback(async () => {
    try {
      const [e, p] = await Promise.all([examCalendarApi.list(), examCalendarApi.plans()]);
      setExams(e); setPlans(p); setError('');
    } catch (err) {
      setError(getErrorMessage(err, L.loadErr));
    } finally { setLoading(false); }
  }, [L.loadErr]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- mount'ta veri çekme deseni (sayfadaki diğer bileşenlerle aynı)
  useEffect(() => { load(); }, [load, refreshKey]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- canlı geri sayım saati
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const planned = useMemo(() => new Set(plans.map((p) => p.exam_calendar_id)), [plans]);
  const codes = useMemo(() => Array.from(new Set(exams.map((e) => e.code))), [exams]);
  const filtered = useMemo(() => exams.filter((e) => filter === 'all' || e.code === filter), [exams, filter]);
  const shown = showAll ? filtered : filtered.slice(0, 6);
  const pickedLast = selected.length ? exams.find((e) => e.id === selected[selected.length - 1]) : undefined;
  const next = pickedLast
    ?? (filter !== 'all' ? exams.find((e) => e.code === filter) : undefined)
    ?? exams.find((e) => e.code === 'yds')
    ?? exams.find((e) => e.code === 'e-yds')
    ?? exams[0];
  const selectedExams = exams.filter((e) => selected.includes(e.id));

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const nextParts = next && now ? parts(new Date(next.exam_at).getTime() - now) : null;

  const target = exams.find((e) => planned.has(e.id)) ?? next;
  const targetDate = target ? new Date(target.exam_at).toLocaleDateString(L.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' }) : '';
  const toggleRow = compact && (
    <button
      type="button"
      onClick={() => setExpanded((v) => !v)}
      aria-expanded={expanded}
      className="w-full flex items-center justify-between gap-3 text-left bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm px-4 py-3"
    >
      <span className="flex items-center gap-2 min-w-0">
        <CalendarClock className="w-5 h-5 text-[#9A3412] shrink-0" />
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-gray-900 dark:text-slate-100">{L.title}</span>
          {target && (
            <span className="block text-xs text-gray-500 dark:text-slate-400 truncate">
              {target.name} · {targetDate}
              {now ? ` · ${parts(new Date(target.exam_at).getTime() - now).days} ${L.daysLeft}` : ''}
            </span>
          )}
        </span>
      </span>
      <span className="flex items-center gap-2 shrink-0">
        {target && planned.has(target.id) && <span className="text-[10px] font-medium text-[#0F6E56] bg-[#E1F5EE] rounded-md px-1.5 py-0.5">{L.hasPlan}</span>}
        {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </span>
    </button>
  );
  if (compact && !expanded) return <div>{toggleRow}</div>;

  return (
    <div className="space-y-4">
      {toggleRow}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5">
        <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#FDEEEA] flex items-center justify-center"><CalendarClock className="w-5 h-5 text-[#9A3412]" /></div>
            <div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-slate-100">{L.title}</h2>
              <p className="text-xs text-gray-400 dark:text-slate-500 max-w-xl">{L.sub}</p>
            </div>
          </div>
          <a href="https://www.osym.gov.tr/Sayfa/SinavTakvimi" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-gray-400 dark:text-slate-500 hover:text-[#185FA5] underline decoration-dotted">
            {L.verify}<ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-xs text-gray-400"><Loader2 className="w-4 h-4 animate-spin" /></div>
        ) : error ? (
          <p className="text-xs text-red-500">{error}</p>
        ) : exams.length === 0 ? (
          <p className="text-xs text-gray-400 dark:text-slate-500">{L.empty}</p>
        ) : (
          <>
            {next && (
              <div className="rounded-2xl bg-gradient-to-br from-[#0B1330] to-[#1E2A6B] p-4 mb-4 flex items-center justify-between flex-wrap gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-white/60">{L.next}</p>
                  <p className="text-lg font-bold text-white">{next.name}</p>
                  <p className="text-xs text-white/70">{new Date(next.exam_at).toLocaleDateString(L.locale, { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long', timeZone: 'Europe/Istanbul' })}</p>
                </div>
                {nextParts && (
                  <div className="flex gap-2">
                    <Tile dark v={nextParts.days} label={L.d} />
                    <Tile dark v={nextParts.hours} label={L.h} />
                    <Tile dark v={nextParts.mins} label={L.m} />
                    <Tile dark v={nextParts.secs} label={L.s} />
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 mb-3">
              {['all', ...codes].map((c) => (
                <button key={c} onClick={() => setFilter(c)} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filter === c ? 'bg-[#3B5BDB] text-white' : 'bg-slate-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
                  {c === 'all' ? L.all : CODE_LABEL[c] ?? c}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
              {shown.map((e) => {
                const p = now ? parts(new Date(e.exam_at).getTime() - now) : null;
                const isSel = selected.includes(e.id);
                const color = CODE_COLOR[e.code] ?? '#185FA5';
                return (
                  <button
                    key={e.id}
                    onClick={() => toggle(e.id)}
                    className={`text-left rounded-xl border p-3 transition-colors ${isSel ? 'border-[#4C6FFF] bg-[#F1F4FF] dark:bg-[#4C6FFF]/10' : 'border-gray-100 dark:border-slate-800 hover:border-gray-200 dark:hover:border-slate-700'}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold rounded-md px-1.5 py-0.5" style={{ backgroundColor: `${color}1a`, color }}>{CODE_LABEL[e.code] ?? e.code}</span>
                          <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 truncate">{e.name}</p>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                          {new Date(e.exam_at).toLocaleDateString(L.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' })}
                          {e.language ? ` · ${e.language}` : ''}
                        </p>
                        {(e.apply_start || e.result_date) && (
                          <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-0.5">
                            {e.apply_start && e.apply_end ? `${L.apply}: ${new Date(`${e.apply_start}T00:00:00`).toLocaleDateString(L.locale, { day: 'numeric', month: 'short' })} – ${new Date(`${e.apply_end}T00:00:00`).toLocaleDateString(L.locale, { day: 'numeric', month: 'short' })}` : ''}
                            {e.apply_start && e.result_date ? ' · ' : ''}
                            {e.result_date ? `${L.result}: ${new Date(`${e.result_date}T00:00:00`).toLocaleDateString(L.locale, { day: 'numeric', month: 'short' })}` : ''}
                          </p>
                        )}
                      </div>
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${isSel ? 'bg-[#4C6FFF] border-[#4C6FFF]' : planned.has(e.id) ? 'bg-[#0F6E56] border-[#0F6E56]' : 'border-gray-300 dark:border-slate-600'}`}>
                        {(isSel || planned.has(e.id)) && <Check className="w-3.5 h-3.5 text-white" />}
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold tabular-nums text-[#9A3412]">
                        {p ? `${p.days} ${L.d} ${p.hours} ${L.h} ${p.mins} ${L.m} ${String(p.secs).padStart(2, '0')} ${L.s}` : '…'}
                      </p>
                      {planned.has(e.id) && <span className="text-[10px] font-medium text-[#0F6E56] bg-[#E1F5EE] rounded-md px-1.5 py-0.5">{L.hasPlan}</span>}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
              {filtered.length > 6 ? (
                <button onClick={() => setShowAll((s) => !s)} className="text-xs font-medium text-[#3B5BDB]">{showAll ? L.showLess : `${L.showAll} (${filtered.length})`}</button>
              ) : <span />}
              <p className="text-[11px] text-gray-400 dark:text-slate-500">* {L.approx}</p>
            </div>

            {selected.length > 0 && (
              <div className="sticky bottom-3 mt-3 flex items-center justify-between gap-3 rounded-2xl bg-[#0B1330] text-white px-4 py-3 shadow-lg">
                <p className="text-sm font-medium">{selected.length} {L.selected}</p>
                <button onClick={() => setWizard(true)} className="flex items-center gap-1.5 bg-[#4C6FFF] hover:bg-[#3B5BDB] rounded-xl px-4 py-2 text-sm font-semibold transition-colors">
                  <Sparkles className="w-4 h-4" />{L.create}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {plans.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-3">{L.plansTitle}</h2>
          <div className="space-y-3">
            {plans.map((p) => (
              <PlanCard key={p.id} plan={p} now={now || Date.now()} onDelete={async () => { await examCalendarApi.deletePlan(p.id).catch(() => {}); load(); }} />
            ))}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5">
        <button onClick={() => setCustomOpen((o) => !o)} className="w-full flex items-center justify-between text-left">
          <span>
            <span className="block text-sm font-semibold text-gray-900 dark:text-slate-100">{L.customTitle}</span>
            <span className="block text-xs text-gray-500 dark:text-slate-400 mt-0.5">{L.customSub}</span>
          </span>
          {customOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>
        {customOpen && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2 items-end">
            <label className="text-xs text-gray-500 dark:text-slate-400">{L.customName}
              <input list="custom-exam-names" value={customName} onChange={(e) => setCustomName(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm text-gray-900 dark:text-slate-100" />
              <datalist id="custom-exam-names">{CUSTOM_EXAMS.map((n) => <option key={n} value={n} />)}</datalist>
            </label>
            <label className="text-xs text-gray-500 dark:text-slate-400">{L.customDate}
              <input type="date" value={customDate} onChange={(e) => setCustomDate(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm text-gray-900 dark:text-slate-100" />
            </label>
            <button
              onClick={() => {
                const name = customName.trim();
                if (!name || !customDate || customDate < ymd(new Date())) { setCustomErr(L.customBad); return; }
                setCustomErr('');
                setCustomExam({
                  id: `custom:${name}:${customDate}`, code: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, language: null,
                  exam_at: `${customDate}T09:00:00+03:00`, time_approx: true, apply_start: null, apply_end: null,
                  late_apply: null, result_date: null, source_name: '', source_url: '', verified: false,
                });
              }}
              className="bg-[#4C6FFF] hover:bg-[#3B5BDB] text-white rounded-xl px-4 py-2 text-sm font-semibold"
            >{L.customGo}</button>
            {customErr && <p className="text-xs text-red-500 sm:col-span-3">{customErr}</p>}
          </div>
        )}
      </div>

      {customExam && (
        <PlanWizard exams={[customExam]} templates={templates} onClose={() => setCustomExam(null)} onDone={() => { setCustomExam(null); setCustomName(''); setCustomDate(''); load(); }} />
      )}

      {wizard && selectedExams.length > 0 && (
        <PlanWizard exams={selectedExams} templates={templates} onClose={() => setWizard(false)} onDone={() => { setSelected([]); load(); }} />
      )}
    </div>
  );
}
