"""Deneme sonucu analizi (27 Aralık 2026). Kural tabanlı: yapay zekâ çağrısı ve kredi harcaması YOK.

Girdi: bitmiş oturum + inceleme listesi (her soru: category, topic_tag, selected, is_correct).
Çıktı: bölüm/alt beceri bazında doğruluk, puan kaybı, süre ve davranış analizi, öncelik sıralı çalışma önerileri.
Seviye tahminleri "tahmini"dir; resmi puan değildir ve arayüzde böyle etiketlenir.
"""
from __future__ import annotations

from collections import Counter

STRONG = 75   # % üstü: güçlü
WEAK = 55     # % altı: zayıf
TARGET = 70   # "bu alanı %70'e çıkarırsan" hedefi

CATEGORY_LABELS = {
    "vocab": "Kelime bilgisi", "grammar": "Dil bilgisi", "vocab_grammar": "Kelime ve dil bilgisi",
    "cloze": "Cloze (boşluk doldurma metni)", "sentence_completion": "Cümle tamamlama",
    "translation_en_tr": "Çeviri (yabancı dil → Türkçe)", "translation_tr_en": "Çeviri (Türkçe → yabancı dil)",
    "reading": "Okuduğunu anlama", "dialogue": "Diyalog tamamlama", "close_meaning": "Yakın anlamlı cümle",
    "paragraph_completion": "Paragraf tamamlama", "irrelevant_sentence": "Anlam bütünlüğünü bozan cümle",
    "listening": "Dinleme", "writing": "Yazma", "structure": "Yapı ve dil bilgisi",
}

# Alan bazlı çalışma önerileri (Türkçe). Kısa, uygulanabilir, sınava özgü.
CATEGORY_TIPS: dict[str, list[str]] = {
    "vocab": [
        "Yanlış yaptığın kelimeleri 'Kelime Kartları'na ekle; aynı kelimeyi 3 farklı cümlede gör (eş anlam + collocation).",
        "Phrasal verb'leri listeyle değil, cümle içinde ve edat ile birlikte çalış (carry out, bring about, account for).",
        "Şıklarda iki kelime birbirine yakınsa anlam farkını (olumlu/olumsuz ton, resmi/gündelik) açıklamadan oku.",
    ],
    "grammar": [
        "Hata nedenini açıklamadan oku: zaman uyumu, edat, bağlaç, bağıl cümle ve passive en sık çıkan konulardır.",
        "Cümlenin ana fiilini ve öznesini önce bul; sonra boşluğa hangi yapının geldiğine karar ver.",
        "Aynı yanlışı tekrar yapmamak için yanlış sorulardan 5'er adet 'Hata Atölyesi'nde yeniden çöz.",
    ],
    "vocab_grammar": [
        "Bu blok sınavın en kalabalık bölümü: önce 20 dakikada bitirmeye çalış, zamanı okuma metinlerine bırak.",
        "Kelime ve dil bilgisi yanlışlarını ayır: kelime ise kart çalış, yapı ise konu özeti oku.",
        "Bağlaçlar (although, whereas, provided that) ve edatlar bu blokta en çok puan kaybettirir.",
    ],
    "cloze": [
        "Boşluğa bakmadan önce metnin tamamını bir kez oku; ana fikri ve paragrafın yönünü belirle.",
        "Cloze'da kelime değil, bağlantıyı ara: önceki/sonraki cümleyle zıtlık, sebep, sonuç ilişkisine bak.",
        "Bağlaç ve zamir boşluklarında önce cümlenin anlam yönünü (ek bilgi mi, zıtlık mı) belirle.",
    ],
    "sentence_completion": [
        "Cümlenin ilk yarısındaki ipuçlarını işaretle: yön bildiren bağlaç (however, since, unless) devamı belirler.",
        "Şıkları anlamdan önce dil bilgisi uyumuna göre ele (özne-fiil, zaman, olumlu/olumsuz).",
        "Mantık hatası olan şıkları ele: bağlaç doğru olsa bile anlam tutmuyorsa yanlıştır.",
    ],
    "translation_en_tr": [
        "Çeviride kelime kelime değil, yapı yapı ilerle: ana cümle, yan cümle, bağlaç.",
        "Pasif yapılar ve uzun özneli cümleler hatalıysa önce fiili bul, öznesini geriye doğru işaretle.",
        "Şıklarda çok benzer iki seçenek varsa fark genelde zaman, olumsuzluk veya bağlaç anlamıdır.",
    ],
    "translation_tr_en": [
        "Türkçe cümlenin ana fikri ve zamanını belirle, sonra İngilizcede aynı zaman/yapıyı arayan şıkkı seç.",
        "Bağlaç eşleştirmelerine dikkat: ama/oysa (but/whereas), rağmen (despite/although), -dığı için (because/since).",
        "Yanlış şıkların çoğu zamanı ya da olumsuzluğu bozar; önce bu iki noktayı kontrol et.",
    ],
    "reading": [
        "Önce soruyu oku, sonra metne dön: her soru için anahtar kelimeyi işaretleyerek ara.",
        "Metin başına süre ayır (örn. 7-8 dk) ve takıldığın soruyu işaretleyip geç; geri dönmek, orada takılı kalmaktan iyidir.",
        "'Yazara göre', 'metinden çıkarılabilir', 'kelimenin anlamı' sorularını ayrı tür olarak çalış; çıkarım soruları metinde yazanın bir adım ötesidir.",
    ],
    "dialogue": [
        "Diyalogda son konuşmacının sorusuna/ifadesine doğrudan cevap veren şıkkı seç; konu dışı ama doğru görünen şıkka dikkat.",
        "Günlük konuşma kalıplarını (I'd rather, how come, would you mind) kart olarak çalış.",
    ],
    "close_meaning": [
        "Cümleyi kendi cümlenle yeniden kur: zaman, olumsuzluk, neden-sonuç ilişkisi korunmuş mu?",
        "Aynı yapıyı farklı sözcüklerle veren şıkkı ara; anlamı eksiltilen veya abartan şık yanlıştır.",
    ],
    "paragraph_completion": [
        "Paragrafın ilk ve son cümlesini birlikte oku; eksik cümle genelde bu ikisini bağlar.",
        "Zamirler (this, such, these) ve geçiş bağlaçları (thus, in contrast) eksik cümlenin yönünü verir.",
    ],
    "irrelevant_sentence": [
        "Paragrafın ana fikrini tek cümleyle yaz; ana fikre hizmet etmeyen cümle konu dışıdır.",
        "Konuya yakın ama farklı bir ayrıntıya geçen cümleyi ara: genelde bu 'tuzak' cümledir.",
    ],
    "listening": [
        "Dinlemeden önce soruları oku; ne aradığını bilmek dikkatini yönlendirir.",
        "Sayı, tarih, isim ve zıtlık sözcüklerinde (but, however, actually) fikir değiştirme olur; bunları yakalamaya odaklan.",
        "Cevabı kaçırdığında takılma: sonraki soruya geç, kaçırılan için tahmin yap.",
    ],
    "writing": [
        "Yazmadan önce 2 dakika plan yap: giriş, 2 gelişme paragrafı, sonuç.",
        "Model cevaptaki bağlaçları ve paragraf yapısını kendi cevabınla karşılaştır.",
    ],
    "structure": [
        "Yapı ve dil bilgisi yanlışlarını konu bazlı çalış; her yanlış için kuralı tek cümleyle yaz.",
    ],
}

# Soruya özel alt beceri (topic_tag) önerileri; yeni sınavlarda her soru etiketlenir.
TAG_TIPS: dict[str, str] = {
    "ynng": "Yes/No/Not Given: yazarın GÖRÜŞÜNÜ sorar, olguyu değil. Yazar açıkça söylemiyorsa 'Not Given'; zıt söylüyorsa 'No'. 'always', 'all' gibi aşırı kelimelere dikkat et.",
    "sentence_completion": "Cümle tamamlama: boşluğun dilbilgisel türünü (isim, fiil, sıfat) belirle; cevap metindeki ifadeyle birebir eşleşir, parafrazı soru kökünde ara.",
    "summary_completion": "Özet tamamlama: özetin önce ana fikrini kavra, sonra ilgili paragrafı bul; seçenekler arasında anlamı değil metindeki bilgiyi eşleştir.",
    "numbers_dates": "Sayı ve tarih: rakamları dikkatle dinle; 13/30, 15/50 gibi benzer sesleri ayırt etmeyi çalış. Düzeltmeler ('no, wait...') genellikle doğru cevabı verir.",
    "form_completion": "Form doldurma: soruları önceden oku, hangi bilgi türünün (isim, sayı, tarih) geleceğini tahmin et; yazım ve sayıları not ederken kontrol et.",
    "note_completion": "Not tamamlama: harf harf söylenen isimleri doğru yaz; dinlerken kelimeyi değil bilginin türünü yakala.",
    "opinion": "Görüş soruları: konuşmacının kendi görüşünü belirten ifadeleri yakala ('in my view', 'I believe'); sadece aktardığı fikirlerle karıştırma.",
    "tfng": "True/False/Not Given: 'Not Given' için metinde konunun hiç geçmediğini doğrula; 'False' metinle çelişir. İkisini karıştırıyorsan bu ayrımı çalış.",
    "matching_headings": "Başlık eşleştirme: paragrafın ana fikrini bul, ayrıntıya takılma; başlıktaki genel fikri paragrafın ilk ve son cümlesinde ara.",
    "matching_info": "Bilgi eşleştirme: soruyu parafraz ile ara; aynı kelimeyi değil aynı anlamı ara.",
    "summary_completion": "Özet tamamlama: boşluğun dil bilgisi türünü (isim/fiil/sıfat) belirle, sonra metinde parafrazı bul.",
    "mcq_detail": "Ayrıntı soruları: şıktaki mutlak ifadeler (always, only, all) çoğunlukla tuzaktır.",
    "inference": "Çıkarım: metnin söylediğinden bir adım öteye geçme; metinle desteklenen en güvenli şıkkı seç.",
    "vocab_in_context": "Bağlamdan kelime anlamı: kelimeyi çıkar, cümleyi boşluklu oku, anlam beklentini şıklarla karşılaştır.",
    "main_idea": "Ana fikir: başlık seçer gibi düşün; tek ayrıntıyı değil tüm metni kapsayan şıkkı seç.",
    "author_purpose": "Yazarın amacı: tonu (eleştirel, bilgilendirici, ikna edici) belirle; amaç fiilleri (argue, illustrate, warn).",
    "map_labeling": "Harita/plan: yön sözcüklerini (opposite, next to, behind) önceden çalış; dinlerken yerleşimi çiz.",
    "form_completion": "Form doldurma: harf harf söylenen isim ve sayıları hızlı yaz; yazım/sayı formatına dikkat.",
    "note_completion": "Not tamamlama: boşluk türünü (sayı, isim, sıfat) önceden tahmin et.",
    "tenses": "Zaman uyumu: cümledeki zaman zarfı ve yan cümle zamanıyla ana cümle zamanını eşleştir.",
    "prepositions": "Edatlar: fiil+edat ve sıfat+edat kalıplarını liste yerine cümle içinde çalış.",
    "conjunctions": "Bağlaçlar: anlam yönünü (zıtlık, sebep, sonuç, koşul) belirleyip bağlaç ailesini seç.",
    "relative_clauses": "Bağıl cümleler: who/which/whose/where seçimini öncül isme göre ve virgülün varlığına göre yap.",
    "passive": "Edilgen: özne eylemi yapıyor mu yoksa ona mı yapılıyor? Zaman + be + V3 yapısını doğrula.",
    "conditionals": "Koşul cümleleri: if cümlesinin zamanıyla ana cümlenin yapısını eşleştir (tip 0/1/2/3).",
    "articles_quantifiers": "Artikel ve niceleyiciler: sayılabilir/sayılamaz ve belirli/belirsiz ayrımını önce yap.",
    "word_formation": "Sözcük türetme: boşluğun gramer görevini (isim/fiil/sıfat/zarf) belirleyip uygun ek ailesini seç.",
    "collocations": "Eşdizim: kelimeleri tek başına değil birlikte geldiği kelimeyle öğren (make/do, heavy/strong).",
}

# Tahmini seviye ölçekleri
def _ielts_band(correct: int, total: int, kind: str) -> float | None:
    """Okuma/Dinleme 40 soru için yaygın yayımlanan dönüşüm tablosu (tahmini)."""
    if total != 40:
        return None
    reading = [(39, 9.0), (37, 8.5), (35, 8.0), (33, 7.5), (30, 7.0), (27, 6.5), (23, 6.0), (19, 5.5), (15, 5.0), (13, 4.5), (10, 4.0), (8, 3.5)]
    listening = [(39, 9.0), (37, 8.5), (35, 8.0), (32, 7.5), (30, 7.0), (26, 6.5), (23, 6.0), (18, 5.5), (16, 5.0), (13, 4.5), (10, 4.0), (8, 3.5)]
    for need, band in (reading if kind == "reading" else listening):
        if correct >= need:
            return band
    return 3.0


def _cefr_from_pct(pct: float) -> str:
    return "C2" if pct >= 90 else "C1" if pct >= 78 else "B2" if pct >= 62 else "B1" if pct >= 45 else "A2" if pct >= 28 else "A1"


def _ydsm_grade(pct: float) -> str:
    """ÖSYM seviye harfi (YDS/YÖKDİL): A 90+, B 80+, C 70+, D 60+, E 50+, altı: Geçmedi."""
    for lim, g in ((90, "A"), (80, "B"), (70, "C"), (60, "D"), (50, "E")):
        if pct >= lim:
            return g
    return "Geçmedi"


def estimate_level(exam_type: str, correct: int, total: int, sections: list[dict]) -> dict:
    pct = round(100.0 * correct / total, 1) if total else 0.0
    if exam_type in ("yds", "yokdil"):
        g = _ydsm_grade(pct)
        return {"scale": "ÖSYM", "label": f"{g} seviyesi" if g != "Geçmedi" else "50 puanın altı", "score": pct,
                "detail": "ÖSYM seviye harfi (A 90+, B 80+, C 70+, D 60+, E 50+). Deneme puanı resmi puan değildir."}
    if exam_type == "ielts":
        parts = {s["category"]: s for s in sections}
        bands = {k: _ielts_band(parts[k]["correct"], parts[k]["total"], k) for k in ("reading", "listening") if k in parts}
        got = [b for b in bands.values() if b]
        if got:
            return {"scale": "IELTS band", "label": f"~{round(sum(got) / len(got) * 2) / 2:.1f}", "score": pct, "bands": bands,
                    "detail": "Okuma/Dinleme için yayımlanmış dönüşüm tablosuna göre tahmini band. Yazma değerlendirmesi dahil değil."}
    return {"scale": "CEFR", "label": _cefr_from_pct(pct), "score": pct,
            "detail": "Doğru oranına göre yaklaşık CEFR seviyesi. Resmi sonuç değildir."}


def _status(pct: float) -> str:
    return "strong" if pct >= STRONG else "weak" if pct < WEAK else "ok"


def analyze(exam_type: str, review: list[dict], elapsed_sec: int, limit_sec: int) -> dict:
    total = len(review)
    correct = sum(1 for r in review if r.get("is_correct"))
    unanswered = sum(1 for r in review if not r.get("selected"))
    cat: dict[str, dict] = {}
    tags: dict[str, dict] = {}
    for r in review:
        if r.get("category") == "writing":
            continue
        c = cat.setdefault(r["category"], {"category": r["category"], "correct": 0, "total": 0, "unanswered": 0})
        c["total"] += 1
        c["correct"] += 1 if r.get("is_correct") else 0
        c["unanswered"] += 0 if r.get("selected") else 1
        t = r.get("topic_tag")
        if t:
            tg = tags.setdefault(t, {"tag": t, "correct": 0, "total": 0})
            tg["total"] += 1
            tg["correct"] += 1 if r.get("is_correct") else 0
    scored_total = sum(c["total"] for c in cat.values()) or 1
    sections = []
    for c in cat.values():
        pct = round(100.0 * c["correct"] / c["total"], 1) if c["total"] else 0.0
        lost = c["total"] - c["correct"]
        gain = max(0.0, TARGET / 100 * c["total"] - c["correct"])
        sections.append({**c, "label": CATEGORY_LABELS.get(c["category"], c["category"]), "pct": pct, "status": _status(pct),
                         "lost": lost, "potential_gain_pts": round(100.0 * gain / scored_total, 1)})
    sections.sort(key=lambda s: (s["pct"], -s["lost"]))
    skills = [{**t, "pct": round(100.0 * t["correct"] / t["total"], 1), "tip": TAG_TIPS.get(t["tag"])} for t in tags.values() if t["total"] >= 2]
    skills.sort(key=lambda s: s["pct"])

    # süre ve davranış
    pace = round(elapsed_sec / total, 1) if total else 0
    time_notes: list[str] = []
    ran_out = limit_sec and elapsed_sec >= 0.97 * limit_sec and unanswered >= max(3, 0.08 * total)
    if ran_out:
        time_notes.append(f"Süre doldu ve {unanswered} soru boş kaldı. Takıldığın soruyu işaretleyip geçmek bu puanı kurtarırdı; yanlış doğruyu götürmüyorsa boş bırakma, tahmin et.")
    elif unanswered:
        time_notes.append(f"{unanswered} soruyu boş bıraktın. Bu sınavda boş bırakmak kazandırmaz; bilmediğin soruda elemeyle tahmin et.")
    if limit_sec and total:
        ideal = limit_sec / total
        if elapsed_sec < 0.5 * limit_sec and correct < 0.8 * total:
            time_notes.append(f"Sınavı sürenin yarısında bitirdin (soru başına ~{pace:.0f} sn). Kalan zamanı yanlışlarını kontrol etmeye ayır.")
        elif pace > 1.15 * ideal and not ran_out:
            time_notes.append(f"Soru başına ortalama {pace:.0f} sn harcadın (hedef ~{ideal:.0f} sn). Zor soruyu işaretleyip geçerek hızlanabilirsin.")
    sel = [r["selected"] for r in review if r.get("selected")]
    behavior: list[str] = []
    if len(sel) >= 20:
        top, cnt = Counter(sel).most_common(1)[0]
        if cnt / len(sel) >= 0.4:
            behavior.append(f"Cevapların %{round(100 * cnt / len(sel))}'ini '{top.upper()}' şıkkına verdin. Emin olmadığın sorularda tahmin ederken bir şıkka yığılmamaya çalış.")

    weak = [s for s in sections if s["status"] == "weak"]
    strong = [s for s in sections if s["status"] == "strong"]
    priorities = []
    for s in sorted(sections, key=lambda x: -x["potential_gain_pts"])[:4]:
        if s["potential_gain_pts"] <= 0:
            continue
        priorities.append({
            "category": s["category"], "label": s["label"], "pct": s["pct"], "lost": s["lost"],
            "potential_gain_pts": s["potential_gain_pts"],
            "why": f"{s['total']} sorudan {s['lost']}'ini kaçırdın; bu alanı %{TARGET}'e çıkarırsan toplam puanın yaklaşık +{s['potential_gain_pts']} artar.",
            "tips": CATEGORY_TIPS.get(s["category"], [])[:3],
        })
    level = estimate_level(exam_type, correct, total, sections)
    pct = round(100.0 * correct / total, 1) if total else 0.0
    if not total:
        headline = "Sonuç hesaplanamadı."
    elif weak:
        headline = f"Genel doğruluğun %{pct}. En çok puan kaybettiğin alan: {priorities[0]['label'] if priorities else weak[0]['label']}."
    else:
        headline = f"Genel doğruluğun %{pct}. Belirgin bir zayıf alanın yok; yanlışlarını gözden geçirip hız ve dikkat üzerine çalışabilirsin."
    plan = []
    for p in priorities[:3]:
        plan.append(f"{p['label']}: yanlışlarını gözden geçir, ardından bu alanda 15-20 soruluk kısa pratik çöz.")
    if unanswered or ran_out:
        plan.append("Sınav süresini yönetmek için bir sonraki denemede takıldığın soruyu işaretleyip geç.")
    plan.append("Bir hafta sonra aynı alandan yeni bir deneme çözüp ilerlemeni karşılaştır.")
    return {
        "headline": headline, "level": level,
        "overall": {"correct": correct, "total": total, "unanswered": unanswered, "pct": pct},
        "sections": sections, "skills": skills, "strengths": [s["label"] for s in strong[:3]],
        "weaknesses": [s["label"] for s in weak[:3]], "priorities": priorities,
        "time": {"elapsed_sec": elapsed_sec, "limit_sec": limit_sec, "pace_sec": pace, "notes": time_notes},
        "behavior": behavior, "plan": plan,
    }
