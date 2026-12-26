"""
backend/app/services/tabu.py

B5 "Anlat Bakalım": yasak kelimeler, havuzdaki tanım ve örnek cümleden üretilir (13 dil, canlı yapay zekâ yok).
Saf fonksiyonlar; veritabanı erişimi yok.
"""

import re
import unicodedata

from app.services.babel_game import fold

FORBIDDEN = 5
MIN_FORBIDDEN = 2
_CJK = ("ja", "zh")
_TOKEN = re.compile(r"[^\W\d_]+(?:['’\-][^\W\d_]+)*")
_HARAKAT = re.compile("[\u064b-\u0652\u0670\u0640]")
_RUNS = re.compile(r"[一-鿿々]{1,6}|[ァ-ヺー]{2,}")
_HIRAGANA = re.compile(r"^[ぁ-ゟ]+$")

_STOP_RAW = {
    "tr": "bir bu şu ve ile için gibi çok daha olan olarak veya ama ise değil her kendi sonra önce kadar bunu onun biri şey yapmak etmek olmak",
    "en": "the a an and or but for with from that this these those is are was were be been being to of in on at by as it its he she they we you his her their our your not can could will would very some any more than then when what which who whom have has had do does did something someone",
    "de": "der die das den dem des ein eine einer einen einem und oder aber mit von für auf an in im ist sind war nicht sich auch als wie zu zum zur bei nach aus sehr man etwas jemand ich du er sie es wir ihr sein seine haben hat werden wird",
    "fr": "le la les un une des et ou mais pour avec dans sur par est sont était pas ne se qui que quoi ce cette ces son sa ses leur plus très être avoir fait faire quelque quelqu chose",
    "es": "el la los las un una unos unas y o pero para con en por de del al es son era no se que quien este esta estos su sus más muy ser estar haber hacer algo alguien",
    "it": "il lo la i gli le un uno una e o ma per con in su da di del della è sono era non si che chi questo questa suo sua più molto essere avere fare qualcosa qualcuno",
    "pt": "o a os as um uma e ou mas para com em por de do da no na é são era não se que quem este esta seu sua mais muito ser estar ter fazer algo alguém",
    "nl": "de het een en of maar voor met van in op aan is zijn was niet zich ook als hoe te bij naar uit zeer men iets iemand ik je hij ze we hun hebben heeft worden wordt",
    "ru": "и или но для с со в во на по от из за о об не что как это этот эта эти он она они мы вы его её их быть есть был очень более чем когда который которая что-то кто-то",
    "ar": "في من على إلى عن مع هو هي هم أن إن أو ثم لا ما لم لن قد كان كانت هذا هذه ذلك التي الذي كل بعض غير شيء شخص",
    "ko": "그 이 저 것 수 등 및 또는 그리고 하다 있다 없다 되다 어떤 매우 더 때 안 못",
    "ja": "こと もの する した して いる ある なる れる られる これ それ あれ その この ような ために",
    "zh": "的 了 在 是 和 或 一 个 这 那 有 不 很 把 被 与 之 他 她 它 我 你 们 着 过 地 得 就 都 也 又 人 上 下 中 一个 一种 东西 什么 我们 他们 她们",
}
_STOP_MORE = {
    "tr": "bana sana ona bize size onlar ben sen biz siz çok az hiç var yok da de mi",
    "en": "about him them me my i am im into out over under after before because if so there here also just only most such other",
    "de": "was wenn mein meine meinem meinen dein seit mit ohne hat habe hier dort noch nur schon dass weil mich mir dich dir uns gut",
    "fr": "elle il ils elles nous vous je tu mon ma mes ton ta tes notre votre au aux du en y aussi bien tout toute toutes tous ai as avons ont",
    "es": "hay hasta tengo tiene yo tú él ella ellos nosotros mi mis tu tus me te le les nos muy ya todo toda como cuando donde porque sin sobre",
    "it": "mi ti si ci vi lui lei loro noi voi io tu mio mia tuo tua al allo alla nel nella sul tutto anche come quando dove perché ho hai ha abbiamo hanno",
    "pt": "das dos nas nos ela ele eles elas eu tu você nós meu minha teu tua tem têm tenho ao aos à às também já tudo como quando onde porque sobre sem está estão",
    "nl": "wat jouw jij jou mijn zij wij u uw dit dat deze die er hier daar al nog wel geen kan kunnen zal zou over zonder erg veel om",
    "ru": "мне мой моя моё мои твой твоя я ты мне меня тебя нас вас им ему ей то так же бы ли у к за при без",
    "ar": "أنا أنت نحن عند عنده عندي لدي به له لها فيه منه إليه كما حتى بين قبل بعد",
    "ko": "하는 있는 없는 해요 있어요 했어요 합니다 입니다 나 너 우리 내 네 좀 잘",
}
_STOP = {lang: {fold(w, lang) for w in (words + " " + _STOP_MORE.get(lang, "")).split()} for lang, words in _STOP_RAW.items()}


def _clean(text: str, lang: str) -> str:
    s = unicodedata.normalize("NFKC", text or "")
    return _HARAKAT.sub("", s) if lang == "ar" else s


def _related(token: str, target: str, lang: str) -> bool:
    """Kelimenin kendisi ya da çekimli/türemiş biçimi mi? Bunlar zaten yasaktır, listede yer harcamaz."""
    if not token or not target:
        return False
    if token in target or target in token:
        return min(len(token), len(target)) >= (1 if lang in _CJK else 3)
    if lang in _CJK:
        return any(ch in target for ch in token if "一" <= ch <= "鿿")
    stem = max(4, len(target) - 2)
    return len(target) >= 4 and token[:stem] == target[:stem]


def _scan_cjk(text: str, vocab: set[str], lang: str) -> list[str]:
    """Boşluksuz diller: havuzdaki kelimeleri metin içinde en uzun eşleşmeyle bulur."""
    found, i = [], 0
    while i < len(text):
        for size in range(6, 0, -1):
            piece = text[i : i + size]
            if len(piece) == size and piece in vocab and not (_HIRAGANA.match(piece) and size < 3):
                found.append(piece)
                i += size
                break
        else:
            i += 1
    return found + (_RUNS.findall(text) if lang == "ja" else [])


def _scan_spaced(text: str, vocab: set[str], lang: str) -> list[str]:
    out = []
    for token in _TOKEN.findall(text):
        if lang == "ko":  # "학교에" -> havuzdaki "학교"
            token = next((token[:n] for n in range(len(token), 1, -1) if token[:n] in vocab), token)
        out.append(token if lang == "de" else token.lower() if lang != "tr" else token.replace("I", "ı").replace("İ", "i").lower())
    return out


def forbidden_words(word: str, definition: str, example: str, vocab: set[str], lang: str) -> list[str]:
    """En çok FORBIDDEN yasak kelime; yeterli aday yoksa boş liste (o kart kullanılmaz)."""
    target = fold(_clean(word, lang), lang)
    scan = _scan_cjk if lang in _CJK else _scan_spaced
    folded_vocab = {fold(v, lang) for v in vocab} if lang not in _CJK else set()
    ranked: list[tuple[tuple, str, str]] = []
    for source, text in enumerate((definition, example)):
        for pos, token in enumerate(scan(_clean(text, lang), vocab, lang)):
            key = fold(token, lang)
            short = 1 if lang in (*_CJK, "ko") else 2 if lang == "ar" else 3
            if len(key) < short or key in _STOP.get(lang, set()) or _related(key, target, lang):
                continue
            known = token in vocab or key in folded_vocab
            single = lang in _CJK and len(key) < 2
            ranked.append(((single, not known, source, pos), key, token))
    out: list[str] = []
    keys: list[str] = []
    for _, key, token in sorted(ranked):
        if any(_related(key, k, lang) for k in keys):
            continue
        keys.append(key)
        out.append(token)
        if len(out) == FORBIDDEN:
            break
    return out if len(out) >= MIN_FORBIDDEN else []
