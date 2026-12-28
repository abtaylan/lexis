// mobile/src/components/schedule/ExamPlanner.tsx
// 27 Aralık 2026 — web/src/components/schedule/ExamPlanner.tsx'in mobil karşılığı.
// ÖSYM takvimindeki sınavlar için canlı geri sayım, çoklu sınav seçimi, hazır ya da kendi şablonunla
// başlangıç tarihinden sınav gününe kadar tarihli çalışma planı. Eski "Sınav Hatırlatıcıları" kartının yerine geçer.
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Linking, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarClock, Check, ChevronDown, ChevronUp, Sparkles, Star, Trash2, X } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { examCalendarApi } from '@/api/examCalendar';
import { scheduleApi } from '@/api/schedule';
import type { ExamCalendarItem, ExamPlan, ExamPlanItem, ScheduleTemplate } from '@/api/types';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';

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
    sub: 'Girmek istediğin sınav(lar)ı seç, şablonuna göre program otomatik oluşsun.',
    verify: 'ÖSYM takvimini aç ↗',
    approx: 'Saat yaklaşıktır, sınav kılavuzunda kesinleşir.',
    all: 'Tümü',
    next: 'Sıradaki sınav',
    d: 'gün', h: 'sa', m: 'dk', s: 'sn',
    apply: 'Başvuru', result: 'Sonuç',
    hasPlan: 'Planım var',
    selected: 'sınav seçildi',
    customTitle: 'Listede yok mu? Kendi sınav tarihini ekle',
    customSub: 'IELTS, TOEFL, Goethe, TestDaF, DELF, TCF… sürekli tarihli sınavlar için tarihi sen gir.',
    customName: 'Sınav adı',
    customDate: 'Sınav tarihi (YYYY-AA-GG)',
    customGo: 'Devam et',
    customBad: 'Sınav adı ve gelecekte bir tarih (YYYY-AA-GG) gir.',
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
    noMine: 'Henüz kendi şablonun yok. Bir haftalık program hazırlayıp "Şablon olarak kaydet" dersen burada görünür.',
    perWeek: 'etkinlik / hafta',
    startLabel: 'Programa başladığın gün (YYYY-AA-GG)',
    today: 'Bugün',
    tomorrow: 'Yarın',
    summary: 'Program {start} tarihinden sınav gününe kadar ({days} gün) oluşturulacak.',
    makePlan: 'Programı oluştur',
    plansTitle: 'Sınav Planlarım',
    daysLeft: 'gün kaldı',
    examDay: 'Sınav günü',
    todayTag: 'Bugün',
    openPlan: 'Tarihli programı aç',
    closePlan: 'Kapat',
    showFull: 'Tüm programı göster',
    delConfirm: 'Bu sınav planı silinsin mi?',
    cancel: 'Vazgeç',
    del: 'Sil',
    noItems: 'Bu gün için etkinlik yok',
    planBy: 'Şablon',
    weekdays: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
    months: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
    badDate: 'Tarihi YYYY-AA-GG biçiminde gir.',
    pickTpl: 'Önce bir şablon seç.',
    fail: 'Plan oluşturulamadı.',
  },
  en: {
    title: 'Exam Calendar',
    sub: 'Pick the exam(s) you will take and a study plan is built from your template.',
    verify: 'Open the ÖSYM calendar ↗',
    approx: 'Time is approximate, confirmed in the exam guide.',
    all: 'All',
    next: 'Next exam',
    d: 'd', h: 'h', m: 'm', s: 's',
    apply: 'Application', result: 'Results',
    hasPlan: 'Has plan',
    selected: 'exam(s) selected',
    customTitle: 'Not listed? Add your own exam date',
    customSub: 'For rolling exams like IELTS, TOEFL, Goethe, TestDaF, DELF, TCF enter your own date.',
    customName: 'Exam name',
    customDate: 'Exam date (YYYY-MM-DD)',
    customGo: 'Continue',
    customBad: 'Enter an exam name and a future date (YYYY-MM-DD).',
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
    startLabel: 'The day you start (YYYY-MM-DD)',
    today: 'Today',
    tomorrow: 'Tomorrow',
    summary: 'The plan will run from {start} to exam day ({days} days).',
    makePlan: 'Create plan',
    plansTitle: 'My Exam Plans',
    daysLeft: 'days left',
    examDay: 'Exam day',
    todayTag: 'Today',
    openPlan: 'Open dated plan',
    closePlan: 'Close',
    showFull: 'Show full plan',
    delConfirm: 'Delete this exam plan?',
    cancel: 'Cancel',
    del: 'Delete',
    noItems: 'Nothing scheduled',
    planBy: 'Template',
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    badDate: 'Enter the date as YYYY-MM-DD.',
    pickTpl: 'Pick a template first.',
    fail: 'Could not create the plan.',
  },
};

// 27 Aralık 2026: diğer 11 dil (tr/en dışı). Eksik anahtar İngilizceye düşer.
const STR_ALL: Record<string, typeof STR.en> = {
  tr: STR.tr as typeof STR.en,
  en: STR.en,
  de: { ...STR.en, title: "Prüfungskalender", sub: "Verbleibende Zeit für alle Prüfungen (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Wähle deine Prüfung(en) – aus deiner Vorlage entsteht automatisch ein Lernplan.", verify: "ÖSYM-Kalender öffnen", approx: "Uhrzeit ungefähr, endgültig laut Prüfungshandbuch", all: "Alle", next: "Nächste Prüfung", d: "Tage", h: "Std", m: "Min", s: "Sek", apply: "Anmeldung", result: "Ergebnis", hasPlan: "Plan vorhanden", selected: "Prüfung(en) ausgewählt", customTitle: "Nicht dabei? Eigenes Prüfungsdatum hinzufügen", customSub: "Für fortlaufende Prüfungen wie IELTS, TOEFL, Goethe, TestDaF, DELF, TCF gibst du das Datum selbst ein.", customName: "Prüfungsname", customDate: "Prüfungsdatum (YYYY-MM-DD)", customGo: "Weiter", customBad: "Gib einen Prüfungsnamen und ein Datum in der Zukunft ein. (YYYY-MM-DD)", create: "Plan erstellen", showAll: "Alle Prüfungen anzeigen", showLess: "Weniger anzeigen", empty: "Keine anstehenden Prüfungen gefunden.", loadErr: "Der Prüfungskalender konnte nicht geladen werden.", wizTitle: "Lernplan erstellen", step1: "1. Vorlage wählen", step2: "2. Startdatum", ready: "Fertig", mine: "Eigene", noMine: "Du hast noch keine eigenen Vorlagen. Erstelle einen Wochenplan und tippe auf „Als Vorlage speichern“, dann erscheint er hier.", perWeek: "Aktivitäten / Woche", startLabel: "Tag, an dem du beginnst (YYYY-MM-DD)", summary: "Der Plan läuft vom {start} bis zum Prüfungstag ({days} Tage).", makePlan: "Plan erstellen", plansTitle: "Meine Prüfungspläne", daysLeft: "Tage übrig", examDay: "Prüfungstag", today: "Heute", openPlan: "Datierten Plan öffnen", closePlan: "Schließen", showFull: "Gesamten Plan zeigen", del: "Plan löschen", delConfirm: "Diesen Prüfungsplan löschen?", noItems: "Nichts geplant", planBy: "Vorlage", weekdays: ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"], pickTpl: "Wähle zuerst eine Vorlage.", tomorrow: "Morgen", todayTag: "Heute", cancel: "Abbrechen", months: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"], badDate: "Gib das Datum im Format JJJJ-MM-TT ein.", fail: "Der Plan konnte nicht erstellt werden." },
  fr: { ...STR.en, title: "Calendrier des examens", sub: "Temps restant pour tous les examens (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Choisis ton ou tes examens : un plan d'étude se crée automatiquement à partir de ton modèle.", verify: "Ouvrir le calendrier ÖSYM", approx: "heure approximative, confirmée dans le guide de l'examen", all: "Tous", next: "Prochain examen", d: "jours", h: "h", m: "min", s: "s", apply: "Inscription", result: "Résultats", hasPlan: "Plan créé", selected: "examen(s) sélectionné(s)", customTitle: "Pas dans la liste ? Ajoute ta propre date d'examen", customSub: "Pour les examens à dates libres comme IELTS, TOEFL, Goethe, TestDaF, DELF, TCF, saisis la date toi-même.", customName: "Nom de l'examen", customDate: "Date de l'examen (YYYY-MM-DD)", customGo: "Continuer", customBad: "Saisis un nom d'examen et une date future. (YYYY-MM-DD)", create: "Créer le plan", showAll: "Afficher tous les examens", showLess: "Afficher moins", empty: "Aucun examen à venir.", loadErr: "Impossible de charger le calendrier des examens.", wizTitle: "Créer ton plan d'étude", step1: "1. Choisir un modèle", step2: "2. Date de début", ready: "Prêts", mine: "Les miens", noMine: "Tu n'as pas encore de modèle. Crée un programme hebdomadaire puis touche « Enregistrer comme modèle » : il apparaîtra ici.", perWeek: "activités / semaine", startLabel: "Le jour où tu commences (YYYY-MM-DD)", summary: "Le plan ira du {start} au jour de l'examen ({days} jours).", makePlan: "Créer le plan", plansTitle: "Mes plans d'examen", daysLeft: "jours restants", examDay: "Jour de l'examen", today: "Aujourd'hui", openPlan: "Ouvrir le plan daté", closePlan: "Fermer", showFull: "Afficher tout le plan", del: "Supprimer le plan", delConfirm: "Supprimer ce plan d'examen ?", noItems: "Rien de prévu", planBy: "Modèle", weekdays: ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"], pickTpl: "Choisis d'abord un modèle.", tomorrow: "Demain", todayTag: "Aujourd'hui", cancel: "Annuler", months: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."], badDate: "Saisis la date au format AAAA-MM-JJ.", fail: "Impossible de créer le plan." },
  es: { ...STR.en, title: "Calendario de exámenes", sub: "Tiempo restante de todos los exámenes (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Elige el examen o los exámenes y se creará un plan de estudio automático según tu plantilla.", verify: "Abrir el calendario ÖSYM", approx: "hora aproximada, se confirma en la guía del examen", all: "Todos", next: "Próximo examen", d: "días", h: "h", m: "min", s: "s", apply: "Inscripción", result: "Resultados", hasPlan: "Con plan", selected: "examen(es) seleccionado(s)", customTitle: "¿No está en la lista? Añade tu propia fecha", customSub: "Para exámenes con fechas abiertas como IELTS, TOEFL, Goethe, TestDaF, DELF, TCF, introduce la fecha tú mismo.", customName: "Nombre del examen", customDate: "Fecha del examen (YYYY-MM-DD)", customGo: "Continuar", customBad: "Introduce un nombre de examen y una fecha futura. (YYYY-MM-DD)", create: "Crear plan", showAll: "Mostrar todos los exámenes", showLess: "Mostrar menos", empty: "No hay exámenes próximos.", loadErr: "No se pudo cargar el calendario de exámenes.", wizTitle: "Crea tu plan de estudio", step1: "1. Elige una plantilla", step2: "2. Fecha de inicio", ready: "Listas", mine: "Mías", noMine: "Aún no tienes plantillas. Crea un horario semanal y pulsa «Guardar como plantilla» para verla aquí.", perWeek: "actividades / semana", startLabel: "El día en que empiezas (YYYY-MM-DD)", summary: "El plan irá del {start} al día del examen ({days} días).", makePlan: "Crear plan", plansTitle: "Mis planes de examen", daysLeft: "días restantes", examDay: "Día del examen", today: "Hoy", openPlan: "Abrir plan con fechas", closePlan: "Cerrar", showFull: "Mostrar todo el plan", del: "Eliminar plan", delConfirm: "¿Eliminar este plan de examen?", noItems: "Nada programado", planBy: "Plantilla", weekdays: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"], pickTpl: "Elige primero una plantilla.", tomorrow: "Mañana", todayTag: "Hoy", cancel: "Cancelar", months: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"], badDate: "Introduce la fecha con el formato AAAA-MM-DD.", fail: "No se pudo crear el plan." },
  it: { ...STR.en, title: "Calendario degli esami", sub: "Tempo rimasto per tutti gli esami (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Scegli gli esami che sosterrai: il piano di studio si crea da solo dal tuo modello.", verify: "Apri il calendario ÖSYM", approx: "orario indicativo, confermato nella guida dell'esame", all: "Tutti", next: "Prossimo esame", d: "giorni", h: "ore", m: "min", s: "s", apply: "Iscrizione", result: "Risultati", hasPlan: "Piano creato", selected: "esame/i selezionato/i", customTitle: "Non c'è in elenco? Aggiungi la tua data", customSub: "Per esami a date libere come IELTS, TOEFL, Goethe, TestDaF, DELF, TCF inserisci tu la data.", customName: "Nome dell'esame", customDate: "Data dell'esame (YYYY-MM-DD)", customGo: "Continua", customBad: "Inserisci il nome dell'esame e una data futura. (YYYY-MM-DD)", create: "Crea piano", showAll: "Mostra tutti gli esami", showLess: "Mostra meno", empty: "Nessun esame in arrivo.", loadErr: "Impossibile caricare il calendario degli esami.", wizTitle: "Crea il tuo piano di studio", step1: "1. Scegli un modello", step2: "2. Data di inizio", ready: "Pronti", mine: "Miei", noMine: "Non hai ancora modelli. Crea un programma settimanale e tocca «Salva come modello»: comparirà qui.", perWeek: "attività / settimana", startLabel: "Il giorno in cui inizi (YYYY-MM-DD)", summary: "Il piano andrà dal {start} al giorno dell'esame ({days} giorni).", makePlan: "Crea piano", plansTitle: "I miei piani d'esame", daysLeft: "giorni rimasti", examDay: "Giorno dell'esame", today: "Oggi", openPlan: "Apri il piano con date", closePlan: "Chiudi", showFull: "Mostra tutto il piano", del: "Elimina piano", delConfirm: "Eliminare questo piano d'esame?", noItems: "Niente in programma", planBy: "Modello", weekdays: ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"], pickTpl: "Scegli prima un modello.", tomorrow: "Domani", todayTag: "Oggi", cancel: "Annulla", months: ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"], badDate: "Inserisci la data nel formato AAAA-MM-GG.", fail: "Impossibile creare il piano." },
  pt: { ...STR.en, title: "Calendário de exames", sub: "Tempo restante para todos os exames (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Escolha o(s) exame(s) e um plano de estudo é criado automaticamente a partir do seu modelo.", verify: "Abrir o calendário ÖSYM", approx: "horário aproximado, confirmado no guia do exame", all: "Todos", next: "Próximo exame", d: "dias", h: "h", m: "min", s: "s", apply: "Inscrição", result: "Resultados", hasPlan: "Com plano", selected: "exame(s) selecionado(s)", customTitle: "Não está na lista? Adicione sua própria data", customSub: "Para exames com datas abertas como IELTS, TOEFL, Goethe, TestDaF, DELF, TCF, informe a data você mesmo.", customName: "Nome do exame", customDate: "Data do exame (YYYY-MM-DD)", customGo: "Continuar", customBad: "Informe o nome do exame e uma data futura. (YYYY-MM-DD)", create: "Criar plano", showAll: "Mostrar todos os exames", showLess: "Mostrar menos", empty: "Nenhum exame próximo.", loadErr: "Não foi possível carregar o calendário de exames.", wizTitle: "Crie seu plano de estudo", step1: "1. Escolha um modelo", step2: "2. Data de início", ready: "Prontos", mine: "Meus", noMine: "Você ainda não tem modelos. Monte um cronograma semanal e toque em “Salvar como modelo” para vê-lo aqui.", perWeek: "atividades / semana", startLabel: "O dia em que você começa (YYYY-MM-DD)", summary: "O plano vai de {start} até o dia do exame ({days} dias).", makePlan: "Criar plano", plansTitle: "Meus planos de exame", daysLeft: "dias restantes", examDay: "Dia do exame", today: "Hoje", openPlan: "Abrir plano com datas", closePlan: "Fechar", showFull: "Mostrar o plano completo", del: "Excluir plano", delConfirm: "Excluir este plano de exame?", noItems: "Nada programado", planBy: "Modelo", weekdays: ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"], pickTpl: "Escolha um modelo primeiro.", tomorrow: "Amanhã", todayTag: "Hoje", cancel: "Cancelar", months: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"], badDate: "Informe a data no formato AAAA-MM-DD.", fail: "Não foi possível criar o plano." },
  nl: { ...STR.en, title: "Examenkalender", sub: "Resterende tijd voor alle examens (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Kies je examen(s) en er wordt automatisch een studieplan gemaakt op basis van je sjabloon.", verify: "ÖSYM-kalender openen", approx: "tijd bij benadering, definitief in de examengids", all: "Alle", next: "Volgend examen", d: "dagen", h: "uur", m: "min", s: "sec", apply: "Aanmelding", result: "Uitslag", hasPlan: "Plan aanwezig", selected: "examen(s) geselecteerd", customTitle: "Niet in de lijst? Voeg je eigen examendatum toe", customSub: "Voor examens met vrije data zoals IELTS, TOEFL, Goethe, TestDaF, DELF, TCF vul je de datum zelf in.", customName: "Naam van het examen", customDate: "Examendatum (YYYY-MM-DD)", customGo: "Doorgaan", customBad: "Vul een examennaam en een datum in de toekomst in. (YYYY-MM-DD)", create: "Plan maken", showAll: "Alle examens tonen", showLess: "Minder tonen", empty: "Geen aankomende examens gevonden.", loadErr: "De examenkalender kon niet worden geladen.", wizTitle: "Maak je studieplan", step1: "1. Kies een sjabloon", step2: "2. Startdatum", ready: "Kant-en-klaar", mine: "Mijn sjablonen", noMine: "Je hebt nog geen eigen sjablonen. Maak een weekrooster en tik op “Opslaan als sjabloon”, dan verschijnt het hier.", perWeek: "activiteiten / week", startLabel: "De dag waarop je begint (YYYY-MM-DD)", summary: "Het plan loopt van {start} tot de examendag ({days} dagen).", makePlan: "Plan maken", plansTitle: "Mijn examenplannen", daysLeft: "dagen te gaan", examDay: "Examendag", today: "Vandaag", openPlan: "Plan met data openen", closePlan: "Sluiten", showFull: "Hele plan tonen", del: "Plan verwijderen", delConfirm: "Dit examenplan verwijderen?", noItems: "Niets gepland", planBy: "Sjabloon", weekdays: ["Zondag", "Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag"], pickTpl: "Kies eerst een sjabloon.", tomorrow: "Morgen", todayTag: "Vandaag", cancel: "Annuleren", months: ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"], badDate: "Vul de datum in als JJJJ-MM-DD.", fail: "Het plan kon niet worden gemaakt." },
  ru: { ...STR.en, title: "Календарь экзаменов", sub: "Оставшееся время до всех экзаменов (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Выбери экзамен(ы), и план подготовки создастся автоматически по твоему шаблону.", verify: "Открыть календарь ÖSYM", approx: "время приблизительное, уточняется в руководстве экзамена", all: "Все", next: "Ближайший экзамен", d: "дн.", h: "ч", m: "мин", s: "с", apply: "Подача заявки", result: "Результаты", hasPlan: "Есть план", selected: "экзамен(ов) выбрано", customTitle: "Нет в списке? Добавь свою дату экзамена", customSub: "Для экзаменов с гибкими датами (IELTS, TOEFL, Goethe, TestDaF, DELF, TCF) введи дату сам.", customName: "Название экзамена", customDate: "Дата экзамена (YYYY-MM-DD)", customGo: "Продолжить", customBad: "Введи название экзамена и дату в будущем. (YYYY-MM-DD)", create: "Создать план", showAll: "Показать все экзамены", showLess: "Показать меньше", empty: "Предстоящих экзаменов не найдено.", loadErr: "Не удалось загрузить календарь экзаменов.", wizTitle: "Создай план подготовки", step1: "1. Выбери шаблон", step2: "2. Дата начала", ready: "Готовые", mine: "Мои", noMine: "У тебя пока нет своих шаблонов. Составь недельное расписание и нажми «Сохранить как шаблон» — он появится здесь.", perWeek: "занятий / неделя", startLabel: "День начала (YYYY-MM-DD)", summary: "План будет составлен с {start} до дня экзамена ({days} дн.).", makePlan: "Создать план", plansTitle: "Мои планы к экзаменам", daysLeft: "дн. осталось", examDay: "День экзамена", today: "Сегодня", openPlan: "Открыть план по датам", closePlan: "Закрыть", showFull: "Показать весь план", del: "Удалить план", delConfirm: "Удалить этот план к экзамену?", noItems: "Ничего не запланировано", planBy: "Шаблон", weekdays: ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"], pickTpl: "Сначала выбери шаблон.", tomorrow: "Завтра", todayTag: "Сегодня", cancel: "Отмена", months: ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"], badDate: "Введи дату в формате ГГГГ-ММ-ДД.", fail: "Не удалось создать план." },
  ar: { ...STR.en, title: "تقويم الامتحانات", sub: "الوقت المتبقي لجميع الامتحانات (ÖSYM وJLPT وHSK وTOPIK وDELE وCELI وCILS). اختر الامتحان أو الامتحانات التي ستدخلها وسيُنشأ جدول دراسة تلقائيًا بحسب قالبك.", verify: "افتح تقويم ÖSYM", approx: "الوقت تقريبي ويُحدَّد نهائيًا في دليل الامتحان", all: "الكل", next: "الامتحان القادم", d: "يوم", h: "ساعة", m: "دقيقة", s: "ثانية", apply: "التسجيل", result: "النتائج", hasPlan: "لديه خطة", selected: "امتحان محدد", customTitle: "غير موجود في القائمة؟ أضف موعد امتحانك", customSub: "للامتحانات ذات المواعيد المفتوحة مثل IELTS وTOEFL وGoethe وTestDaF وDELF وTCF أدخل التاريخ بنفسك.", customName: "اسم الامتحان", customDate: "تاريخ الامتحان (YYYY-MM-DD)", customGo: "متابعة", customBad: "أدخل اسم الامتحان وتاريخًا في المستقبل. (YYYY-MM-DD)", create: "إنشاء خطة", showAll: "عرض كل الامتحانات", showLess: "عرض أقل", empty: "لا توجد امتحانات قادمة.", loadErr: "تعذّر تحميل تقويم الامتحانات.", wizTitle: "أنشئ خطة الدراسة", step1: "١. اختر قالبًا", step2: "٢. تاريخ البدء", ready: "جاهزة", mine: "قوالبي", noMine: "ليس لديك قوالب بعد. أعدّ جدولًا أسبوعيًا ثم اضغط «حفظ كقالب» ليظهر هنا.", perWeek: "نشاط / أسبوع", startLabel: "يوم بدء الدراسة (YYYY-MM-DD)", summary: "ستمتد الخطة من {start} حتى يوم الامتحان ({days} يومًا).", makePlan: "إنشاء الخطة", plansTitle: "خطط امتحاناتي", daysLeft: "يومًا متبقيًا", examDay: "يوم الامتحان", today: "اليوم", openPlan: "فتح الخطة بالتواريخ", closePlan: "إغلاق", showFull: "عرض الخطة كاملة", del: "حذف الخطة", delConfirm: "هل تريد حذف خطة هذا الامتحان؟", noItems: "لا يوجد شيء مجدول", planBy: "القالب", weekdays: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"], pickTpl: "اختر قالبًا أولًا.", tomorrow: "غدًا", todayTag: "اليوم", cancel: "إلغاء", months: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"], badDate: "أدخل التاريخ بصيغة سنة-شهر-يوم (YYYY-MM-DD).", fail: "تعذّر إنشاء الخطة." },
  ja: { ...STR.en, title: "試験カレンダー", sub: "すべての試験（ÖSYM、JLPT、HSK、TOPIK、DELE、CELI、CILS）までの残り時間。受験する試験を選ぶと、テンプレートに沿って学習計画が自動で作成されます。", verify: "ÖSYMカレンダーを開く", approx: "時刻は目安で、試験要項で確定します", all: "すべて", next: "次の試験", d: "日", h: "時間", m: "分", s: "秒", apply: "出願", result: "結果発表", hasPlan: "計画あり", selected: "件の試験を選択中", customTitle: "一覧にない？ 試験日を自分で追加", customSub: "IELTS、TOEFL、Goethe、TestDaF、DELF、TCFなど随時受験できる試験は、日付を自分で入力してください。", customName: "試験名", customDate: "試験日 (YYYY-MM-DD)", customGo: "次へ", customBad: "試験名と未来の日付を入力してください。 (YYYY-MM-DD)", create: "計画を作成", showAll: "すべての試験を表示", showLess: "表示を減らす", empty: "予定されている試験はありません。", loadErr: "試験カレンダーを読み込めませんでした。", wizTitle: "学習計画を作成", step1: "1. テンプレートを選ぶ", step2: "2. 開始日", ready: "既成", mine: "マイテンプレート", noMine: "まだテンプレートがありません。週間スケジュールを作り「テンプレートとして保存」をタップするとここに表示されます。", perWeek: "アクティビティ / 週", startLabel: "学習を始める日 (YYYY-MM-DD)", summary: "計画は{start}から試験当日まで（{days}日間）作成されます。", makePlan: "計画を作成", plansTitle: "私の試験計画", daysLeft: "日前", examDay: "試験当日", today: "今日", openPlan: "日付入り計画を開く", closePlan: "閉じる", showFull: "計画をすべて表示", del: "計画を削除", delConfirm: "この試験計画を削除しますか？", noItems: "予定なし", planBy: "テンプレート", weekdays: ["日曜日", "月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日"], pickTpl: "先にテンプレートを選んでください。", tomorrow: "明日", todayTag: "今日", cancel: "キャンセル", months: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"], badDate: "日付は YYYY-MM-DD の形式で入力してください。", fail: "計画を作成できませんでした。" },
  ko: { ...STR.en, title: "시험 일정", sub: "모든 시험(ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS)까지 남은 시간입니다. 응시할 시험을 선택하면 템플릿에 따라 학습 계획이 자동으로 만들어집니다.", verify: "ÖSYM 일정 열기", approx: "시간은 대략적이며 시험 안내서에서 확정됩니다", all: "전체", next: "다음 시험", d: "일", h: "시간", m: "분", s: "초", apply: "접수", result: "성적 발표", hasPlan: "계획 있음", selected: "개 시험 선택됨", customTitle: "목록에 없나요? 시험 날짜를 직접 추가", customSub: "IELTS, TOEFL, Goethe, TestDaF, DELF, TCF처럼 상시 시행되는 시험은 날짜를 직접 입력하세요.", customName: "시험 이름", customDate: "시험 날짜 (YYYY-MM-DD)", customGo: "계속", customBad: "시험 이름과 미래의 날짜를 입력하세요. (YYYY-MM-DD)", create: "계획 만들기", showAll: "모든 시험 보기", showLess: "간략히 보기", empty: "예정된 시험이 없습니다.", loadErr: "시험 일정을 불러오지 못했습니다.", wizTitle: "학습 계획 만들기", step1: "1. 템플릿 선택", step2: "2. 시작일", ready: "기본", mine: "내 템플릿", noMine: "아직 내 템플릿이 없습니다. 주간 일정을 만든 뒤 '템플릿으로 저장'을 누르면 여기에 표시됩니다.", perWeek: "활동 / 주", startLabel: "시작하는 날 (YYYY-MM-DD)", summary: "계획은 {start}부터 시험 당일까지({days}일) 만들어집니다.", makePlan: "계획 만들기", plansTitle: "내 시험 계획", daysLeft: "일 남음", examDay: "시험 당일", today: "오늘", openPlan: "날짜별 계획 열기", closePlan: "닫기", showFull: "전체 계획 보기", del: "계획 삭제", delConfirm: "이 시험 계획을 삭제할까요?", noItems: "예정된 활동 없음", planBy: "템플릿", weekdays: ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"], pickTpl: "먼저 템플릿을 선택하세요.", tomorrow: "내일", todayTag: "오늘", cancel: "취소", months: ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"], badDate: "날짜를 YYYY-MM-DD 형식으로 입력하세요.", fail: "계획을 만들지 못했습니다." },
  zh: { ...STR.en, title: "考试日历", sub: "所有考试（ÖSYM、JLPT、HSK、TOPIK、DELE、CELI、CILS）的剩余时间。选择你要参加的考试，系统会根据你的模板自动生成学习计划。", verify: "打开 ÖSYM 日历", approx: "时间为大致时间，以考试指南为准", all: "全部", next: "下一场考试", d: "天", h: "小时", m: "分", s: "秒", apply: "报名", result: "成绩公布", hasPlan: "已有计划", selected: "场考试已选", customTitle: "列表里没有？自己添加考试日期", customSub: "IELTS、TOEFL、Goethe、TestDaF、DELF、TCF 等全年可考的考试，请自己输入日期。", customName: "考试名称", customDate: "考试日期 (YYYY-MM-DD)", customGo: "继续", customBad: "请输入考试名称和一个未来的日期。 (YYYY-MM-DD)", create: "创建计划", showAll: "显示全部考试", showLess: "收起", empty: "没有即将举行的考试。", loadErr: "无法加载考试日历。", wizTitle: "创建学习计划", step1: "1. 选择模板", step2: "2. 开始日期", ready: "现成模板", mine: "我的模板", noMine: "你还没有自己的模板。先做一份每周计划，点“保存为模板”，它就会出现在这里。", perWeek: "项活动 / 周", startLabel: "开始学习的日期 (YYYY-MM-DD)", summary: "计划将从 {start} 排到考试当天（共 {days} 天）。", makePlan: "创建计划", plansTitle: "我的考试计划", daysLeft: "天后考试", examDay: "考试当天", today: "今天", openPlan: "打开带日期的计划", closePlan: "关闭", showFull: "显示完整计划", del: "删除计划", delConfirm: "删除这个考试计划吗？", noItems: "暂无安排", planBy: "模板", weekdays: ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"], pickTpl: "请先选择模板。", tomorrow: "明天", todayTag: "今天", cancel: "取消", months: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"], badDate: "请按 YYYY-MM-DD 格式输入日期。", fail: "无法创建计划。" },
};

const CODE_LABEL: Record<string, string> = { yds: 'YDS', yokdil: 'YÖKDİL', 'e-yds': 'e-YDS', 'e-yokdil': 'e-YÖKDİL', 'e-tep': 'e-TEP', jlpt: 'JLPT', hsk: 'HSK', topik: 'TOPIK', dele: 'DELE', celi: 'CELI', cils: 'CILS' };
const CUSTOM_EXAMS = ['IELTS', 'TOEFL', 'Goethe-Zertifikat', 'TestDaF', 'DELF/DALF', 'TCF', 'SIELE', 'CAPLE', 'Celpe-Bras', 'TORFL', 'NT2', 'Arabic Proficiency', 'DELE', 'CILS', 'CELI', 'JLPT', 'TOPIK', 'HSK'];
const CODE_COLOR: Record<string, string> = { yds: '#185FA5', yokdil: '#534AB7', 'e-yds': '#0F6E56', 'e-yokdil': '#9A3412', 'e-tep': '#B7791F', jlpt: '#BE185D', hsk: '#B91C1C', topik: '#0369A1', dele: '#C2410C', celi: '#15803D', cils: '#6D28D9' };

function parts(ms: number) {
  const t = Math.max(0, ms);
  return {
    days: Math.floor(t / 86400000),
    hours: Math.floor((t % 86400000) / 3600000),
    mins: Math.floor((t % 3600000) / 60000),
    secs: Math.floor((t % 60000) / 1000),
  };
}

// Europe/Istanbul takvim günü (UTC+3) -> 'YYYY-MM-DD' (Intl/timeZone'a bağımlı olmadan)
function istanbulDay(iso: string): string {
  return new Date(new Date(iso).getTime() + 3 * 3600000).toISOString().slice(0, 10);
}

function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function dayDiff(a: string, b: string): number {
  return Math.round((new Date(`${b}T00:00:00`).getTime() - new Date(`${a}T00:00:00`).getTime()) / 86400000);
}

function fmt(day: string, L: typeof STR.tr, withYear = true): string {
  const [y, m, d] = day.split('-').map(Number);
  return `${d} ${L.months[m - 1]}${withYear ? ` ${y}` : ''}`;
}

function Tile({ v, label }: { v: number; label: string }) {
  return (
    <View style={{ minWidth: 54, borderRadius: radius.md, paddingVertical: 8, paddingHorizontal: 6, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center' }}>
      <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>{String(v).padStart(2, '0')}</Text>
      <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 10, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

function PlanWizard({ visible, exams, templates, onClose, onDone }: {
  visible: boolean;
  exams: ExamCalendarItem[];
  templates: PlanTemplate[];
  onClose: () => void;
  onDone: () => void;
}) {
  const { locale } = useLocale();
  const L = STR_ALL[locale] ?? STR.en;
  const c = useThemeColors();
  const [tab, setTab] = useState<'ready' | 'mine'>('ready');
  const [mine, setMine] = useState<ScheduleTemplate[]>([]);
  const [loadingMine, setLoadingMine] = useState(true);
  const [picked, setPicked] = useState<{ kind: 'ready' | 'custom'; id: string } | null>(null);
  const [start, setStart] = useState(ymd(new Date()));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setLoadingMine(true);
    scheduleApi.getTemplates().then(setMine).catch(() => setMine([])).finally(() => setLoadingMine(false));
  }, [visible]);

  if (exams.length === 0) return null;
  const firstDay = istanbulDay(exams[0].exam_at);
  const earliestDay = exams.map((e) => istanbulDay(e.exam_at)).sort()[0];

  const chosen = (() => {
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
  })();

  const validStart = /^\d{4}-\d{2}-\d{2}$/.test(start) && !Number.isNaN(new Date(`${start}T00:00:00`).getTime());
  const days = validStart ? Math.max(0, dayDiff(start, firstDay)) : 0;

  const submit = async () => {
    if (!chosen || !picked) { setError(L.pickTpl); return; }
    if (!validStart) { setError(L.badDate); return; }
    setBusy(true); setError('');
    try {
      for (const e of exams) {
        const day = istanbulDay(e.exam_at);
        const isCustom = e.id.startsWith('custom:');
        await examCalendarApi.createPlan({
          ...(isCustom
            ? { custom_exam_name: e.name, custom_exam_code: e.code, custom_exam_date: day }
            : { exam_calendar_id: e.id }),
          start_date: start > day ? day : start,
          template_kind: picked.kind,
          template_name: chosen.name,
          items: chosen.items,
        });
      }
      onDone();
      onClose();
    } catch {
      setError(L.fail);
    } finally { setBusy(false); }
  };

  const tomorrow = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return ymd(d); })();

  const row = (key: string, name: string, desc: string, count: number, accent: string, isPicked: boolean, onPress: () => void, isMine?: boolean) => (
    <Pressable key={key} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderWidth: isPicked ? 2 : 1, borderColor: isPicked ? c.primary : c.border, borderRadius: radius.md, padding: spacing.sm, marginBottom: spacing.xs }}>
      <View style={{ width: 36, height: 36, borderRadius: radius.md, backgroundColor: `${accent}22`, alignItems: 'center', justifyContent: 'center' }}>
        {isMine ? <Star color={accent} size={16} /> : <Sparkles color={accent} size={16} />}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: c.text, fontWeight: '700', fontSize: 13 }}>{name}</Text>
        {!!desc && <Text style={{ color: c.textMuted, fontSize: 11 }}>{desc}</Text>}
        <Text style={{ color: c.textMuted, fontSize: 10, opacity: 0.85 }}>{count} {L.perWeek}</Text>
      </View>
      {isPicked && <Check color={c.primary} size={18} />}
    </Pressable>
  );

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }}>
        <ScrollView style={{ maxHeight: '92%', backgroundColor: c.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg }} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: c.text, fontSize: 16, fontWeight: '800' }}>{L.wizTitle}</Text>
              <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2 }}>{exams.map((e) => e.name).join(' · ')}</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}><X color={c.textMuted} size={20} /></Pressable>
          </View>

          <Text style={{ color: c.textSecondary, fontSize: 12, fontWeight: '700', marginTop: spacing.md, marginBottom: spacing.xs }}>{L.step1}</Text>
          <View style={{ flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.sm }}>
            {(['ready', 'mine'] as const).map((k) => (
              <Pressable key={k} onPress={() => setTab(k)} style={{ paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, backgroundColor: tab === k ? c.primary : c.border }}>
                <Text style={{ color: tab === k ? '#fff' : c.textSecondary, fontSize: 12, fontWeight: '700' }}>
                  {k === 'ready' ? `${L.ready} (${templates.length})` : `${L.mine} (${mine.length})`}
                </Text>
              </Pressable>
            ))}
          </View>
          {tab === 'ready' && templates.map((tpl) => row(tpl.id, tpl.name, tpl.desc, tpl.items.length, tpl.accent, picked?.kind === 'ready' && picked.id === tpl.id, () => setPicked({ kind: 'ready', id: tpl.id })))}
          {tab === 'mine' && (loadingMine ? (
            <Text style={{ color: c.textMuted, fontSize: 12 }}>…</Text>
          ) : mine.length === 0 ? (
            <Text style={{ color: c.textMuted, fontSize: 12 }}>{L.noMine}</Text>
          ) : mine.map((tpl) => row(tpl.id, tpl.name, '', tpl.items.length, '#B7791F', picked?.kind === 'custom' && picked.id === tpl.id, () => setPicked({ kind: 'custom', id: tpl.id }), true)))}

          <Text style={{ color: c.textSecondary, fontSize: 12, fontWeight: '700', marginTop: spacing.md, marginBottom: spacing.xs }}>{L.step2}</Text>
          <View style={{ flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.xs }}>
            {[{ label: L.today, v: ymd(new Date()) }, { label: L.tomorrow, v: tomorrow }].map((q) => (
              <Pressable key={q.label} onPress={() => setStart(q.v)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: start === q.v ? c.primary : c.border }}>
                <Text style={{ color: start === q.v ? c.primary : c.textSecondary, fontSize: 12, fontWeight: '600' }}>{q.label}</Text>
              </Pressable>
            ))}
          </View>
          <TextField placeholder={L.startLabel} value={start} onChangeText={setStart} keyboardType="numbers-and-punctuation" />
          {validStart && start <= earliestDay && (
            <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 4 }}>
              {L.summary.replace('{start}', fmt(start, L)).replace('{days}', String(days))}
            </Text>
          )}

          {!!error && <Text style={{ color: c.danger, fontSize: 12, marginTop: spacing.sm }}>{error}</Text>}
          <View style={{ marginTop: spacing.md }}>
            <Button title={L.makePlan} onPress={submit} loading={busy} disabled={!picked} />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

function PlanCard({ plan, now, onDelete }: { plan: ExamPlan; now: number; onDelete: () => void }) {
  const { locale } = useLocale();
  const L = STR_ALL[locale] ?? STR.en;
  const c = useThemeColors();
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
      out.push({ date: key, label: `${fmt(key, L, false)} · ${L.weekdays[d.getDay()]}`, items: key === examDay ? [] : items, isExam: key === examDay });
    }
    return out;
  }, [plan, examDay, L]);

  const visible = full ? dates : dates.filter((x) => x.date >= todayStr).slice(0, 10);

  return (
    <View style={{ borderWidth: 1, borderColor: c.border, borderRadius: radius.md, padding: spacing.sm, marginBottom: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontWeight: '800', fontSize: 14 }}>{plan.exam_name}</Text>
          <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2 }}>{L.planBy}: {plan.template_name}</Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 6 }}>
          <View style={{ backgroundColor: c.dangerSoft, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 3 }}>
            <Text style={{ color: c.danger, fontSize: 11, fontWeight: '700' }}>{left > 0 ? `${left} ${L.daysLeft}` : L.examDay}</Text>
          </View>
          <Pressable
            hitSlop={8}
            onPress={() => Alert.alert(L.delConfirm, '', [{ text: L.cancel, style: 'cancel' }, { text: L.del, style: 'destructive', onPress: onDelete }])}
          >
            <Trash2 color={c.textMuted} size={15} />
          </Pressable>
        </View>
      </View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: c.border, marginTop: spacing.sm, overflow: 'hidden' }}>
        <View style={{ height: 6, width: `${pct}%`, backgroundColor: c.primary }} />
      </View>
      <Pressable onPress={() => setOpen((o) => !o)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.sm }}>
        {open ? <ChevronUp color={c.primary} size={14} /> : <ChevronDown color={c.primary} size={14} />}
        <Text style={{ color: c.primary, fontSize: 12, fontWeight: '700' }}>{open ? L.closePlan : L.openPlan}</Text>
      </Pressable>
      {open && (
        <View style={{ marginTop: spacing.sm, gap: spacing.xs }}>
          {visible.map((day) => (
            <View key={day.date} style={{ borderRadius: radius.md, padding: spacing.sm, backgroundColor: day.date === todayStr ? c.primarySoft : day.isExam ? c.dangerSoft : c.border + '55' }}>
              <Text style={{ color: c.text, fontSize: 12, fontWeight: '700' }}>
                {day.label}{day.date === todayStr ? ` · ${L.todayTag}` : ''}{day.isExam ? ` · ${L.examDay}` : ''}
              </Text>
              {!day.isExam && (day.items.length === 0 ? (
                <Text style={{ color: c.textMuted, fontSize: 11 }}>{L.noItems}</Text>
              ) : day.items.map((it, i) => (
                <Text key={i} style={{ color: c.textSecondary, fontSize: 12, marginTop: 2 }}>
                  {it.time_slot}  {it.activity} · {it.duration_min} dk
                </Text>
              )))}
            </View>
          ))}
          {!full && dates.length > visible.length && (
            <Pressable onPress={() => setFull(true)}><Text style={{ color: c.primary, fontSize: 12, fontWeight: '700' }}>{L.showFull}</Text></Pressable>
          )}
        </View>
      )}
    </View>
  );
}

// compact: çalışma programı zaten kuruluysa takvim tek satıra iner, istenirse açılır.
export function ExamPlanner({ templates, compact = false }: { templates: PlanTemplate[]; compact?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const { locale } = useLocale();
  const L = STR_ALL[locale] ?? STR.en;
  const c = useThemeColors();
  const qc = useQueryClient();
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [wizard, setWizard] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customDate, setCustomDate] = useState('');
  const [customErr, setCustomErr] = useState('');
  const [customExam, setCustomExam] = useState<ExamCalendarItem | null>(null);
  const [now, setNow] = useState(Date.now());

  const { data: exams = [], isLoading, isError } = useQuery({ queryKey: ['exam-calendar'], queryFn: examCalendarApi.list });
  const { data: plans = [] } = useQuery({ queryKey: ['exam-plans'], queryFn: examCalendarApi.plans });

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => examCalendarApi.deletePlan(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['exam-plans'] }),
  });

  const planned = useMemo(() => new Set(plans.map((p) => p.exam_calendar_id)), [plans]);
  const codes = useMemo(() => Array.from(new Set(exams.map((e) => e.code))), [exams]);
  const filtered = exams.filter((e) => filter === 'all' || e.code === filter);
  const shown = showAll ? filtered : filtered.slice(0, 6);
  const pickedLast = selected.length ? exams.find((e) => e.id === selected[selected.length - 1]) : undefined;
  const next = pickedLast
    ?? (filter !== 'all' ? exams.find((e) => e.code === filter) : undefined)
    ?? exams.find((e) => e.code === 'yds')
    ?? exams.find((e) => e.code === 'e-yds')
    ?? exams[0];
  const nextParts = next ? parts(new Date(next.exam_at).getTime() - now) : null;
  const selectedExams = exams.filter((e) => selected.includes(e.id));
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const target = exams.find((e) => planned.has(e.id)) ?? next;
  const toggleRow = compact && (
    <Card style={{ marginBottom: spacing.md }}>
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}
      >
        <CalendarClock color={c.danger} size={18} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontSize: 14, fontWeight: '800' }}>{L.title}</Text>
          {target && (
            <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2 }}>
              {target.name} · {fmt(istanbulDay(target.exam_at), L)} · {parts(new Date(target.exam_at).getTime() - now).days} {L.daysLeft}
            </Text>
          )}
        </View>
        {target && planned.has(target.id) && <Check color={c.success} size={16} />}
        {expanded ? <ChevronUp color={c.textMuted} size={16} /> : <ChevronDown color={c.textMuted} size={16} />}
      </Pressable>
    </Card>
  );
  if (compact && !expanded) return <View style={{ marginBottom: spacing.sm }}>{toggleRow}</View>;

  return (
    <View style={{ marginBottom: spacing.lg }}>
      {toggleRow}
      <Card style={{ marginBottom: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm }}>
          <View style={{ width: 34, height: 34, borderRadius: radius.md, backgroundColor: c.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
            <CalendarClock color={c.danger} size={18} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.text, fontSize: 14, fontWeight: '800' }}>{L.title}</Text>
            <Text style={{ color: c.textMuted, fontSize: 11 }}>{L.sub}</Text>
          </View>
        </View>
        <Pressable onPress={() => Linking.openURL('https://www.osym.gov.tr/Sayfa/SinavTakvimi')}>
          <Text style={{ color: c.textMuted, fontSize: 11, textDecorationLine: 'underline', marginBottom: spacing.sm }}>{L.verify}</Text>
        </Pressable>

        {isLoading ? (
          <Text style={{ color: c.textMuted, fontSize: 12 }}>…</Text>
        ) : isError ? (
          <Text style={{ color: c.danger, fontSize: 12 }}>{L.loadErr}</Text>
        ) : exams.length === 0 ? (
          <Text style={{ color: c.textMuted, fontSize: 12 }}>{L.empty}</Text>
        ) : (
          <>
            {next && nextParts && (
              <View style={{ backgroundColor: '#0B1330', borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md }}>
                <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10, letterSpacing: 0.6, textTransform: 'uppercase' }}>{L.next}</Text>
                <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800', marginTop: 2 }}>{next.name}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, marginBottom: spacing.sm }}>{fmt(istanbulDay(next.exam_at), L)}</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Tile v={nextParts.days} label={L.d} />
                  <Tile v={nextParts.hours} label={L.h} />
                  <Tile v={nextParts.mins} label={L.m} />
                  <Tile v={nextParts.secs} label={L.s} />
                </View>
              </View>
            )}

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.sm }}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {['all', ...codes].map((k) => (
                  <Pressable key={k} onPress={() => setFilter(k)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: filter === k ? c.primary : c.border }}>
                    <Text style={{ color: filter === k ? '#fff' : c.textSecondary, fontSize: 12, fontWeight: '700' }}>{k === 'all' ? L.all : CODE_LABEL[k] ?? k}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <View style={{ gap: spacing.xs }}>
              {shown.map((e) => {
                const p = parts(new Date(e.exam_at).getTime() - now);
                const isSel = selected.includes(e.id);
                const color = CODE_COLOR[e.code] ?? '#185FA5';
                return (
                  <Pressable key={e.id} onPress={() => toggle(e.id)} style={{ borderWidth: isSel ? 2 : 1, borderColor: isSel ? c.primary : c.border, borderRadius: radius.md, padding: spacing.sm }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm }}>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <View style={{ backgroundColor: `${color}22`, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                            <Text style={{ color, fontSize: 10, fontWeight: '800' }}>{CODE_LABEL[e.code] ?? e.code}</Text>
                          </View>
                          <Text style={{ color: c.text, fontSize: 13, fontWeight: '700', flexShrink: 1 }}>{e.name}</Text>
                        </View>
                        <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 3 }}>
                          {fmt(istanbulDay(e.exam_at), L)}{e.language ? ` · ${e.language}` : ''}
                        </Text>
                        {(e.apply_start && e.apply_end) || e.result_date ? (
                          <Text style={{ color: c.textMuted, fontSize: 10, marginTop: 1 }}>
                            {e.apply_start && e.apply_end ? `${L.apply}: ${fmt(e.apply_start, L, false)} – ${fmt(e.apply_end, L, false)}` : ''}
                            {e.apply_start && e.apply_end && e.result_date ? ' · ' : ''}
                            {e.result_date ? `${L.result}: ${fmt(e.result_date, L, false)}` : ''}
                          </Text>
                        ) : null}
                      </View>
                      <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 1, borderColor: isSel ? c.primary : planned.has(e.id) ? c.success : c.border, backgroundColor: isSel ? c.primary : planned.has(e.id) ? c.success : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                        {(isSel || planned.has(e.id)) && <Check color="#fff" size={14} />}
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                      <Text style={{ color: c.danger, fontSize: 12, fontWeight: '700' }}>
                        {`${p.days} ${L.d} ${p.hours} ${L.h} ${p.mins} ${L.m} ${String(p.secs).padStart(2, '0')} ${L.s}`}
                      </Text>
                      {planned.has(e.id) && (
                        <View style={{ backgroundColor: c.successSoft, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                          <Text style={{ color: c.success, fontSize: 10, fontWeight: '700' }}>{L.hasPlan}</Text>
                        </View>
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {filtered.length > 6 && (
              <Pressable onPress={() => setShowAll((s) => !s)} style={{ marginTop: spacing.sm }}>
                <Text style={{ color: c.primary, fontSize: 12, fontWeight: '700' }}>{showAll ? L.showLess : `${L.showAll} (${filtered.length})`}</Text>
              </Pressable>
            )}
            <Text style={{ color: c.textMuted, fontSize: 10, marginTop: spacing.sm }}>* {L.approx}</Text>

            {selected.length > 0 && (
              <View style={{ marginTop: spacing.md, backgroundColor: '#0B1330', borderRadius: radius.lg, padding: spacing.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13, marginLeft: 6 }}>{selected.length} {L.selected}</Text>
                <Pressable onPress={() => setWizard(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#4C6FFF', borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 9 }}>
                  <Sparkles color="#fff" size={14} />
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>{L.create}</Text>
                </Pressable>
              </View>
            )}
          </>
        )}
      </Card>

      <Card style={{ marginBottom: spacing.md }}>
        <Pressable onPress={() => setCustomOpen((o) => !o)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.text, fontSize: 13, fontWeight: '800' }}>{L.customTitle}</Text>
            <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2 }}>{L.customSub}</Text>
          </View>
          {customOpen ? <ChevronUp color={c.textMuted} size={16} /> : <ChevronDown color={c.textMuted} size={16} />}
        </Pressable>
        {customOpen && (
          <View style={{ marginTop: spacing.sm, gap: spacing.xs }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {CUSTOM_EXAMS.map((n) => (
                  <Pressable key={n} onPress={() => setCustomName(n)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: customName === n ? c.primary : c.border }}>
                    <Text style={{ color: customName === n ? '#fff' : c.textSecondary, fontSize: 12, fontWeight: '700' }}>{n}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
            <TextField placeholder={L.customName} value={customName} onChangeText={setCustomName} />
            <TextField placeholder={L.customDate} value={customDate} onChangeText={setCustomDate} keyboardType="numbers-and-punctuation" />
            {!!customErr && <Text style={{ color: c.danger, fontSize: 12 }}>{customErr}</Text>}
            <Button
              title={L.customGo}
              onPress={() => {
                const name = customName.trim();
                if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(customDate) || customDate < ymd(new Date())) { setCustomErr(L.customBad); return; }
                setCustomErr('');
                setCustomExam({
                  id: `custom:${name}:${customDate}`, code: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, language: null,
                  exam_at: `${customDate}T09:00:00+03:00`, time_approx: true, apply_start: null, apply_end: null,
                  late_apply: null, result_date: null, source_name: '', source_url: '', verified: false,
                });
              }}
            />
          </View>
        )}
      </Card>

      {plans.length > 0 && (
        <Card>
          <Text style={{ color: c.text, fontSize: 14, fontWeight: '800', marginBottom: spacing.sm }}>{L.plansTitle}</Text>
          {plans.map((p) => (
            <PlanCard key={p.id} plan={p} now={now} onDelete={() => deleteMutation.mutate(p.id)} />
          ))}
        </Card>
      )}

      <PlanWizard
        visible={!!customExam}
        exams={customExam ? [customExam] : []}
        templates={templates}
        onClose={() => setCustomExam(null)}
        onDone={() => { setCustomExam(null); setCustomName(''); setCustomDate(''); qc.invalidateQueries({ queryKey: ['exam-plans'] }); qc.invalidateQueries({ queryKey: ['exam-reminders'] }); }}
      />

      <PlanWizard
        visible={wizard && selectedExams.length > 0}
        exams={selectedExams}
        templates={templates}
        onClose={() => setWizard(false)}
        onDone={() => { setSelected([]); qc.invalidateQueries({ queryKey: ['exam-plans'] }); qc.invalidateQueries({ queryKey: ['exam-reminders'] }); }}
      />
    </View>
  );
}
