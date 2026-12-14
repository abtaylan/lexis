"""YDS / YÖKDİL deneme sorusu üretimi (15 Aralık 2026) — ADMİN tetikli, kredi (Anthropic API) harcar.

Her blueprint kategorisi için gruplar halinde üretir; ardından her soru AYRICA anahtarsız çözülür
(bağımsız çözüm). Model anahtarla aynı şıkkı seçmezse soru reddedilir. Yalnızca doğrulananlar 'verified'.
Orijinal içerik: gerçek sınavdan/telifli metinden kopya YOK.
"""
from __future__ import annotations

import logging
import re

from anthropic import Anthropic

from app.core.config import settings
from app.core.database import supabase_admin
from app.services.mock_blueprints import OPTION_IDS, blueprint_for

log = logging.getLogger("mock_generator")

LANG_NAMES = {"en": "English", "de": "German", "fr": "French", "ru": "Russian", "ar": "Arabic"}
FIELD_DOMAINS = {
    "fen": "natural/engineering sciences (physics, chemistry, biology, mathematics, engineering, earth & environmental sciences, computer science)",
    "saglik": "health sciences (medicine, nursing, pharmacy, dentistry, public health, physiology, nutrition, clinical research)",
    "sosyal": "social sciences and humanities (sociology, psychology, economics, law, education, history, political science, linguistics, philosophy)",
}
CAT_INSTR = {
    "vocab": "Single-sentence vocabulary questions: choose the word/phrasal verb/collocation that best fits the blank (academic-level, YDS style).",
    "grammar": "Single-sentence grammar questions with a blank: tenses, prepositions, conjunctions, modals, conditionals, passive, relative clauses, inversion, etc.",
    "vocab_grammar": "Single-sentence fill-in-the-blank questions mixing vocabulary (about 30%) and grammar (about 70%) in academic register.",
    "cloze": "ONE cloze passage (about 150-180 words, academic) with 5 numbered blanks; return a passage field with (1)...(5) markers and exactly 5 questions, one per blank, each question_text like 'Blank (1)'.",
    "sentence_completion": "Sentence-completion questions: an incomplete sentence (often with a logical connector); options are clause/phrase endings. Test logic and grammar.",
    "translation_en_tr": "Translation questions: an English sentence (academic); the five options are TURKISH sentences; exactly one is the most accurate translation.",
    "translation_tr_en": "Translation questions: a TURKISH sentence (academic); the five options are ENGLISH sentences; exactly one is the most accurate translation.",
    "reading": "ONE reading passage (about 220-280 words, academic/expository) with exactly 5 questions (main idea, detail, inference, vocabulary-in-context, reference/purpose). Return the passage field.",
    "dialogue": "Dialogue-completion questions: a short two-person dialogue with one missing line (marked ----); options are candidate lines.",
    "close_meaning": "Closest-in-meaning questions: a sentence; the options are sentences; pick the one closest in meaning (paraphrase).",
    "paragraph_completion": "Paragraph-completion questions: a paragraph with one missing sentence (marked ----); options are candidate sentences.",
    "irrelevant_sentence": "Irrelevant-sentence questions: a paragraph of 5 numbered sentences (I)-(V) (write them all in the passage field); the question asks which sentence disrupts the flow; options are (I)-(V) written as 'I','II','III','IV','V'.",
}

_GEN_TOOL = {
    "name": "submit_group",
    "description": "Submit generated exam questions.",
    "input_schema": {
        "type": "object",
        "properties": {
            "passage": {"type": "string", "description": "Shared passage if the category needs one, else empty."},
            "questions": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "question_text": {"type": "string"},
                        "options": {"type": "array", "items": {"type": "string"}, "minItems": 5, "maxItems": 5},
                        "correct": {"type": "string", "enum": ["a", "b", "c", "d", "e"]},
                        "explanation": {"type": "string", "description": "Turkish, 1-2 sentences."},
                        "topic_tag": {"type": "string"},
                    },
                    "required": ["question_text", "options", "correct", "explanation"],
                },
            },
        },
        "required": ["questions"],
    },
}
_SOLVE_TOOL = {
    "name": "answer",
    "description": "Pick the single best option.",
    "input_schema": {"type": "object", "properties": {"choice": {"type": "string", "enum": ["a", "b", "c", "d", "e"]}}, "required": ["choice"]},
}


def _client() -> Anthropic:
    if not settings.ANTHROPIC_API_KEY:
        raise RuntimeError("ANTHROPIC_API_KEY yapılandırılmamış")
    return Anthropic(api_key=settings.ANTHROPIC_API_KEY, timeout=120.0)


def _tool_input(resp) -> dict:
    tu = next((b for b in resp.content if getattr(b, "type", None) == "tool_use"), None)
    return tu.input if tu else {}


def generate_group(exam_type: str, lang: str, field: str | None, category: str, n: int, avoid: list[str]) -> dict:
    lname = LANG_NAMES.get(lang, "English")
    dom = f" Topic domain: {FIELD_DOMAINS[field]}." if field else " Topics: general academic/everyday-academic content."
    exam = "YÖKDİL" if exam_type == "yokdil" else "YDS"
    count_line = "" if CAT_INSTR[category].startswith("ONE") else f" Produce exactly {n} questions."
    prompt = (
        f"You write original {exam} ({lname} proficiency, ÖSYM Turkey) exam questions at C1 difficulty. "
        f"Category: {category}. {CAT_INSTR[category]}{count_line}{dom}\n"
        "Rules: exactly 5 options per question, exactly one unambiguously correct; plausible distractors of similar length; "
        f"question content in {lname} unless the category says Turkish; explanation in Turkish (1-2 sentences). "
        "Entirely original (no copying of real exams or copyrighted text). Vary topics and structures. "
        f"Do not reuse these stems/topics: {'; '.join(avoid[-12:]) or 'none'}. Answer only via submit_group."
    )
    resp = _client().messages.create(
        model=settings.ANTHROPIC_MODEL, max_tokens=4096, tools=[_GEN_TOOL],
        tool_choice={"type": "tool", "name": "submit_group"}, messages=[{"role": "user", "content": prompt}],
    )
    return _tool_input(resp)


def solve_blind(exam_type: str, passage: str | None, q: dict) -> str | None:
    opts = "\n".join(f"{OPTION_IDS[i]}) {t}" for i, t in enumerate(q["options"]))
    prompt = (
        "Solve this exam question independently. Choose the single best option.\n\n"
        + (f"Passage:\n{passage}\n\n" if passage else "")
        + f"Question: {q['question_text']}\n{opts}\n\nAnswer only via the answer tool."
    )
    try:
        resp = _client().messages.create(
            model=settings.ANTHROPIC_MODEL, max_tokens=256, tools=[_SOLVE_TOOL],
            tool_choice={"type": "tool", "name": "answer"}, messages=[{"role": "user", "content": prompt}],
        )
        return _tool_input(resp).get("choice")
    except Exception as exc:
        log.warning("solve_blind failed: %s", exc)
        return None


def _norm(t: str) -> str:
    return re.sub(r"\W+", " ", t.lower()).strip()


def generate_mock(exam_type: str, lang: str, field: str | None, mock_no: int, pool: str = "practice", live_exam_id: str | None = None) -> dict:
    """Tek bir 80'lik deneme üretir. Zaten tamamlanmışsa dokunmaz. Yarım kalmışsa eksik kategorileri tamamlar."""
    q = supabase_admin.table("mock_questions").select("category,question_text,status").eq("exam_type", exam_type).eq("lang", lang).eq("pool", pool)
    q = q.eq("live_exam_id", live_exam_id) if live_exam_id else q.eq("mock_no", mock_no)
    q = q.eq("field", field) if field else q.is_("field", "null")
    have = q.execute().data or []
    have_ok = {}
    for r in have:
        if r["status"] == "verified":
            have_ok[r["category"]] = have_ok.get(r["category"], 0) + 1
    stats = {"added": 0, "rejected": 0}
    pos = 0
    for cat, need, group in blueprint_for(exam_type):
        start_pos = pos
        pos += need
        missing = need - have_ok.get(cat, 0)
        attempts = 0
        while missing > 0 and attempts < 4:
            attempts += 1
            try:
                data = generate_group(exam_type, lang, field, cat, min(missing, group) if group > 1 else missing, [r["question_text"] for r in have[-30:]])
            except Exception as exc:
                log.warning("generate_group %s failed: %s", cat, exc)
                continue
            passage = (data.get("passage") or "").strip() or None
            rows = []
            for item in data.get("questions") or []:
                opts = item.get("options") or []
                if len(opts) != 5 or item.get("correct") not in OPTION_IDS or not item.get("question_text"):
                    continue
                if len(set(map(_norm, opts))) < 5:
                    continue
                if solve_blind(exam_type, passage, item) != item["correct"]:
                    stats["rejected"] += 1
                    continue
                rows.append(item)
            if group > 1 and len(rows) < group:  # grup (ortak metin) bütün gelmeli
                stats["rejected"] += len(rows)
                continue
            rows = rows[:missing]
            gk = f"{exam_type}-{field or 'x'}-{mock_no}-{cat}-{attempts}"
            to_ins = []
            for item in rows:
                p = start_pos + have_ok.get(cat, 0) + len(to_ins) + 1
                to_ins.append({
                    "exam_type": exam_type, "lang": lang, "field": field, "category": cat, "pool": pool,
                    "mock_no": None if live_exam_id else mock_no, "live_exam_id": live_exam_id, "position": p,
                    "group_key": gk if group > 1 else None, "passage": passage if group > 1 or cat in ("irrelevant_sentence",) else None,
                    "question_text": item["question_text"],
                    "options": [{"id": OPTION_IDS[i], "text": t} for i, t in enumerate(item["options"])],
                    "correct_option": item["correct"], "explanation": item.get("explanation"), "topic_tag": item.get("topic_tag"),
                    "status": "verified", "ai_verdict": "blind_solve_match",
                })
            if to_ins:
                supabase_admin.table("mock_questions").insert(to_ins).execute()
                have_ok[cat] = have_ok.get(cat, 0) + len(to_ins)
                stats["added"] += len(to_ins)
                missing -= len(to_ins)
    stats["verified_total"] = sum(have_ok.values())
    return stats
