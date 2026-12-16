# Sosyal 3: eksik 77-79 (konu dışı cümle). Sosyal 4: #6 yinelenen şık.
IRR_OPTS = {"A": "I", "B": "II", "C": "III", "D": "IV", "E": "V"}
NEW = {
 ("sosyal", 3): [
  {"question_number": 77, "question_type": "irrelevant_sentence", "passage": None,
   "stem": "(I) Public libraries have long served as shared spaces where residents access books, newspapers, and community programs. (II) Enzymes lower the activation energy of chemical reactions inside living cells. (III) In many neighborhoods, reading rooms also host language classes and homework clubs for children. (IV) Such services make libraries important sites of informal education and social contact. (V) Local archives therefore often treat library records as evidence of how communities valued learning.",
   "options": IRR_OPTS, "correct_answer": "B",
   "explanation": "I, III, IV ve V. cümleler halk kütüphanelerinin toplumsal ve eğitsel işlevlerini anlatır; II. cümle hücre içi enzimlerin tepkime enerjisine değinerek konu bütünlüğünü bozar."},
  {"question_number": 78, "question_type": "irrelevant_sentence", "passage": None,
   "stem": "(I) Traditional markets often reveal how a city organizes trade, kinship networks, and daily routines. (II) Vendors who return to the same stalls for generations build trust that written contracts cannot easily replace. (III) Shoppers, in turn, rely on repeated face-to-face exchanges to judge quality and fair prices. (IV) These habits show that markets are social institutions as much as economic ones. (V) Light travels at a finite speed that is the same for every observer in empty space.",
   "options": IRR_OPTS, "correct_answer": "E",
   "explanation": "I, II, III ve IV. cümleler geleneksel pazarların ekonomik ve toplumsal rolünü anlatır; V. cümle ışığın hızına değinerek paragrafın akışını bozar."},
  {"question_number": 79, "question_type": "irrelevant_sentence", "passage": None,
   "stem": "(I) Folk tales are passed on orally, and each telling can slightly change characters, settings, and moral lessons. (II) Collectors who record these stories must decide whether to preserve a single version or compare many. (III) The boiling point of water falls as altitude increases and air pressure drops. (IV) Comparing versions often shows how a community adapts shared themes to its own history. (V) Folklore studies therefore treat variation as evidence of a living tradition rather than as error.",
   "options": IRR_OPTS, "correct_answer": "C",
   "explanation": "I, II, IV ve V. cümleler halk hikâyelerinin sözlü aktarımı ve varyasyonları üzerinedir; III. cümle suyun kaynama noktasıyla ilgili olduğundan konu bütünlüğünü bozar."},
 ],
}
FIX = {
 ("sosyal", 4): {6: {"options": {"A": "welcome", "B": "hostile", "C": "perilous", "D": "barren", "E": "negligible"}}},
}


# 16 Aralık 2026: Arapça denemelerde yinelenen şıkların düzeltilmesi (çeldirici olarak farklı harekeli/çekimli biçim)
FIX[("yds_ar", 4)] = {9: {"options": {"A": "أربعِ", "B": "أربعٌ", "C": "أربعةَ", "D": "أربعَ", "E": "أربعٍ"}}}
FIX[("sosyal_ar", 4)] = {16: {"options": {"A": "تَعْمَلُ", "B": "تَعْمَلْنَ", "C": "يَعْمَلونَ", "D": "يَعْمَلانِ", "E": "اعْمَلوا"}}}
