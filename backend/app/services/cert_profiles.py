"""Diğer Sınavlar (uluslararası sertifika sınavları) için hazır deneme profilleri (27 Aralık 2026).

Her profil: bölümler (sıra, süre, soru sayısı) ve deneme sayısı. Yalnızca resmi kılavuzdan doğrulanmış
sınavlar buraya eklenir; doğrulanmayanlar eklenmez (arayüzde "yakında" görünür).
Konuşma bölümü yok. Dinleme için ses dosyası yok: metin cihazın sesli okumasıyla (web/mobil TTS) okunur.
Yazma bölümü yapay zekâ ile puanlanmaz; model cevap ve kriter listesiyle kendini değerlendirme yapılır.
"""
from __future__ import annotations

MOCKS_PER_EXAM = 10
FREE_MOCKS = {1}  # herkese açık deneme numaraları; diğerleri premium

PROFILES: dict[str, dict] = {
    "ielts": {
        "name": "IELTS Academic", "lang": "en",
        "sections": [
            {"key": "reading", "label": "Okuma (Reading)", "minutes": 60, "count": 40, "group_sizes": [13, 13, 14]},
            {"key": "listening", "label": "Dinleme (Listening)", "minutes": 30, "count": 40, "group_sizes": [10, 10, 10, 10], "tts": True},
            {"key": "writing", "label": "Yazma (Writing)", "minutes": 60, "count": 2, "writing_tasks": 2},
        ],
    },
    # 2026 formati (ETS): Okuma 30 dk, Dinleme 29 dk, Yazma 23 dk. Uyarlama: uyarlanabilir (adaptive) degil, sabit deneme;
    # "Complete the Words" ve "Build a Sentence" cevaplari secmeli sorulara cevrildi. Konusma bolumu yok.
    "toefl": {
        "name": "TOEFL iBT (2026 formatı)", "lang": "en",
        "sections": [
            {"key": "reading", "label": "Okuma (Reading)", "minutes": 30, "count": 30, "group_sizes": [10, 5, 5, 5, 5]},
            {"key": "listening", "label": "Dinleme (Listening)", "minutes": 29, "count": 30, "group_sizes": [8, 4, 4, 3, 3, 4, 4], "tts": True},
            {"key": "writing", "label": "Yazma (Writing)", "minutes": 23, "count": 7, "writing_tasks": 2},
        ],
    },
    # Goethe-Zertifikat B2 (resmi: Lesen 65 dk, Hoeren ca. 40 dk, Schreiben 75 dk; Sprechen yok). Madde sayilari Lexis uyarlamasi:
    # Lesen/Hoeren 30'ar secmeli madde, Schreiben 2 gorev (Forumsbeitrag + formelle Nachricht).
    "goethe": {
        "name": "Goethe-Zertifikat B2", "lang": "de",
        "sections": [
            {"key": "reading", "label": "Okuma (Lesen)", "minutes": 65, "count": 30, "group_sizes": [6, 6, 6, 6, 6]},
            {"key": "listening", "label": "Dinleme (Hören)", "minutes": 40, "count": 30, "group_sizes": [6, 6, 6, 6, 6], "tts": True},
            {"key": "writing", "label": "Yazma (Schreiben)", "minutes": 75, "count": 2, "writing_tasks": 2},
        ],
    },
    "dele": {
        "name": "DELE B2", "lang": "es",
        "sections": [
            {"key": "reading", "label": "Okuma (Comprensión de lectura)", "minutes": 70, "count": 36, "group_sizes": [9, 9, 9, 9]},
            {"key": "listening", "label": "Dinleme (Comprensión auditiva)", "minutes": 40, "count": 30, "group_sizes": [6, 6, 6, 6, 6], "tts": True},
            {"key": "writing", "label": "Yazma (Expresión e interacción escritas)", "minutes": 80, "count": 2, "writing_tasks": 2},
        ],
    },
    "siele": {
        "name": "SIELE Global", "lang": "es",
        "sections": [
            {"key": "reading", "label": "Okuma (Comprensión de lectura)", "minutes": 60, "count": 38, "group_sizes": [5, 5, 8, 8, 12]},
            {"key": "listening", "label": "Dinleme (Comprensión auditiva)", "minutes": 55, "count": 38, "group_sizes": [5, 5, 6, 6, 8, 8], "tts": True},
            {"key": "writing", "label": "Yazma (Expresión e interacción escritas)", "minutes": 50, "count": 2, "writing_tasks": 2},
        ],
    },
    "testdaf": {
        "name": "TestDaF", "lang": "de",
        "sections": [
            {"key": "reading", "label": "Okuma (Leseverstehen)", "minutes": 60, "count": 30, "group_sizes": [10, 10, 10]},
            {"key": "listening", "label": "Dinleme (Hörverstehen)", "minutes": 40, "count": 30, "group_sizes": [10, 10, 10], "tts": True},
            {"key": "writing", "label": "Yazma (Schriftlicher Ausdruck)", "minutes": 60, "count": 1, "writing_tasks": 1},
        ],
    },
    "delf": {
        "name": "DELF B2", "lang": "fr",
        "sections": [
            {"key": "reading", "label": "Okuma (Compréhension des écrits)", "minutes": 60, "count": 22, "group_sizes": [11, 11]},
            {"key": "listening", "label": "Dinleme (Compréhension de l'oral)", "minutes": 30, "count": 20, "group_sizes": [10, 10], "tts": True},
            {"key": "writing", "label": "Yazma (Production écrite)", "minutes": 60, "count": 1, "writing_tasks": 1},
        ],
    },
    # TCF Tout public (resmi: CO 29 soru 25 dk, Structures 18 soru 15 dk, CE 29 soru 45 dk, Expression ecrite 3 gorev 60 dk; oral haric)
    "tcf": {
        "name": "TCF Tout public", "lang": "fr",
        "sections": [
            {"key": "reading", "label": "Okuma (Compréhension écrite)", "minutes": 45, "count": 29, "group_sizes": [5, 5, 5, 5, 5, 4]},
            {"key": "listening", "label": "Dinleme (Compréhension orale)", "minutes": 25, "count": 29, "group_sizes": [5, 5, 5, 5, 5, 4], "tts": True},
            {"key": "writing", "label": "Yapılar ve Yazma (Structures + Expression écrite)", "minutes": 75, "count": 21, "writing_tasks": 3},
        ],
    },
    "celi": {
        "name": "CELI 2 (B1)", "lang": "it",
        "sections": [
            {"key": "reading", "label": "Okuma (Comprensione della lettura)", "minutes": 70, "count": 30, "group_sizes": [5, 10, 10, 5]},
            {"key": "listening", "label": "Dinleme (Comprensione dell'ascolto)", "minutes": 30, "count": 20, "group_sizes": [5, 10, 5], "tts": True},
            {"key": "writing", "label": "Yazma (Produzione scritta)", "minutes": 50, "count": 2, "writing_tasks": 2},
        ],
    },
    "cils": {
        "name": "CILS Due (B2)", "lang": "it",
        "sections": [
            {"key": "reading", "label": "Okuma (Comprensione della lettura)", "minutes": 70, "count": 30, "group_sizes": [10, 10, 10]},
            {"key": "listening", "label": "Dinleme (Ascolto)", "minutes": 30, "count": 24, "group_sizes": [8, 8, 8], "tts": True},
            {"key": "writing", "label": "Yapılar ve Yazma (Analisi delle strutture + Produzione scritta)", "minutes": 120, "count": 22, "writing_tasks": 2},
        ],
    },
    "jlpt": {
        "name": "JLPT N2", "lang": "ja",
        "sections": [
            {"key": "reading", "label": "Dil Bilgisi ve Okuma (言語知識・読解)", "minutes": 105, "count": 50, "group_sizes": [5, 5, 5, 5, 5, 5, 5, 5, 5, 5]},
            {"key": "listening", "label": "Dinleme (聴解)", "minutes": 50, "count": 24, "group_sizes": [8, 8, 8], "tts": True},
        ],
    },
    "hsk": {
        "name": "HSK 5", "lang": "zh",
        "sections": [
            {"key": "reading", "label": "Okuma (阅读)", "minutes": 45, "count": 45, "group_sizes": [5] * 9},
            {"key": "listening", "label": "Dinleme (听力)", "minutes": 35, "count": 45, "group_sizes": [5] * 9, "tts": True},
            {"key": "writing", "label": "Yapılar ve Yazma (连词成句 + 写作)", "minutes": 40, "count": 10, "writing_tasks": 2},
        ],
    },
    "topik": {
        "name": "TOPIK II", "lang": "ko",
        "sections": [
            {"key": "reading", "label": "Okuma (읽기)", "minutes": 70, "count": 50, "group_sizes": [5] * 10},
            {"key": "listening", "label": "Dinleme (듣기)", "minutes": 60, "count": 50, "group_sizes": [5] * 10, "tts": True},
            {"key": "writing", "label": "Yazma (쓰기)", "minutes": 50, "count": 4, "writing_tasks": 4},
        ],
    },
    "nt2": {
        "name": "Staatsexamen NT2 II", "lang": "nl",
        "sections": [
            {"key": "reading", "label": "Okuma (Lezen)", "minutes": 75, "count": 30, "group_sizes": [5] * 6},
            {"key": "listening", "label": "Dinleme (Luisteren)", "minutes": 60, "count": 30, "group_sizes": [5] * 6, "tts": True},
            {"key": "writing", "label": "Yazma (Schrijven)", "minutes": 100, "count": 4, "writing_tasks": 4},
        ],
    },
    "caple": {
        "name": "CAPLE DIPLE (B2)", "lang": "pt",
        "sections": [
            {"key": "reading", "label": "Okuma (Compreensão da Leitura)", "minutes": 75, "count": 24, "group_sizes": [6] * 4},
            {"key": "listening", "label": "Dinleme (Compreensão do Oral)", "minutes": 40, "count": 20, "group_sizes": [5] * 4, "tts": True},
            {"key": "writing", "label": "Yapılar ve Yazma (Competência Estrutural + Produção Escrita)", "minutes": 120, "count": 22, "writing_tasks": 2},
        ],
    },
    "celpe_bras": {
        "name": "Celpe-Bras", "lang": "pt",
        "sections": [
            {"key": "listening", "label": "Dinleme (Tarefas 1-2: compreensão oral)", "minutes": 30, "count": 12, "group_sizes": [6] * 2, "tts": True},
            {"key": "reading", "label": "Okuma (Tarefas 3-4: leitura)", "minutes": 50, "count": 12, "group_sizes": [6] * 2},
            {"key": "writing", "label": "Yazma (Produção escrita: 4 tarefas)", "minutes": 100, "count": 4, "writing_tasks": 4},
        ],
    },
    "torfl": {
        "name": "ТРКИ-2 (TORFL B2)", "lang": "ru",
        "sections": [
            {"key": "reading", "label": "Okuma (Чтение)", "minutes": 60, "count": 25, "group_sizes": [5] * 5},
            {"key": "listening", "label": "Dinleme (Аудирование)", "minutes": 35, "count": 20, "group_sizes": [5] * 4, "tts": True},
            {"key": "writing", "label": "Dil bilgisi ve Yazma (Лексика. Грамматика + Письмо)", "minutes": 110, "count": 22, "writing_tasks": 2},
        ],
    },
    "arabic_prof": {
        "name": "Arapça Yeterlilik (ALPT tarzı, MSA)", "lang": "ar",
        "sections": [
            {"key": "reading", "label": "Okuma (القراءة)", "minutes": 45, "count": 20, "group_sizes": [5] * 4},
            {"key": "listening", "label": "Dinleme (الاستماع)", "minutes": 35, "count": 20, "group_sizes": [5] * 4, "tts": True},
            {"key": "writing", "label": "Dil bilgisi ve Yazma (القواعد + الكتابة)", "minutes": 90, "count": 22, "writing_tasks": 2},
        ],
    },
}
