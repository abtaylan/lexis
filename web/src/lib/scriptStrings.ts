// scriptStrings.ts — E3 "Yazı Sistemi Atölyesi" metinleri (13 dil). Mobil ve web kopyası birebir aynıdır.
export type ScriptStr = Record<'build' | 'hint' | 'right' | 'next' | 'result', string>;
const S: Record<string, ScriptStr> = {
  tr: {"build": "Parçaları sırayla seç", "hint": "İpucu göster", "right": "Doğru!", "next": "Sonraki", "result": "{total} turun {n} tanesi hatasız"},
  en: {"build": "Pick the pieces in order", "hint": "Show hint", "right": "Correct!", "next": "Next", "result": "{n} of {total} rounds without mistakes"},
  ar: {"build": "اختر الأجزاء بالترتيب", "hint": "أظهر تلميحًا", "right": "صحيح!", "next": "التالي", "result": "{n} من {total} جولات بلا أخطاء"},
  ru: {"build": "Выбирайте части по порядку", "hint": "Подсказка", "right": "Верно!", "next": "Дальше", "result": "Без ошибок: {n} из {total}"},
  de: {"build": "Wähle die Teile der Reihe nach", "hint": "Tipp zeigen", "right": "Richtig!", "next": "Weiter", "result": "{n} von {total} Runden fehlerfrei"},
  fr: {"build": "Choisis les pièces dans l’ordre", "hint": "Voir un indice", "right": "Correct !", "next": "Suivant", "result": "{n} manches sans faute sur {total}"},
  es: {"build": "Elige las piezas en orden", "hint": "Ver pista", "right": "¡Correcto!", "next": "Siguiente", "result": "{n} de {total} rondas sin errores"},
  it: {"build": "Scegli i pezzi in ordine", "hint": "Mostra indizio", "right": "Esatto!", "next": "Avanti", "result": "{n} turni su {total} senza errori"},
  ja: {"build": "パーツを順番に選ぼう", "hint": "ヒントを見る", "right": "正解！", "next": "次へ", "result": "{total}問中{n}問ノーミス"},
  pt: {"build": "Escolha as peças em ordem", "hint": "Ver dica", "right": "Correto!", "next": "Próximo", "result": "{n} de {total} rodadas sem erros"},
  nl: {"build": "Kies de delen op volgorde", "hint": "Toon hint", "right": "Goed!", "next": "Volgende", "result": "{n} van {total} rondes zonder fouten"},
  ko: {"build": "조각을 순서대로 고르세요", "hint": "힌트 보기", "right": "정답!", "next": "다음", "result": "{total}문제 중 {n}문제 무실수"},
  zh: {"build": "按顺序选择部件", "hint": "查看提示", "right": "正确！", "next": "下一个", "result": "{total}题中{n}题零错误"},
};
// Sıra scriptWorkshop.ts'deki anlam sırasıyla aynıdır.
const GLOSS: Record<string, string> = {
  tr: "kitap|su|ev|arkadaş|okul|ağaç|gökyüzü|çiçek|ekmek|süt|dağ|deniz|ay|yıldız|sevgi|öğretmen|kedi|köpek|pirinç|el|göz|yağmur|ateş|kapı|aydınlık|koru|orman|iyi|dinlenmek|erkek|sivri|huzur|yazı karakteri|alev|kaya|çok|inanmak|düşünmek|unutmak|ses|sonbahar|sormak|ara|duymak|ötmek|kalabalık|toz|gözyaşı|anne|oturmak|tarla|dağ geçidi|nehir",
  en: "book|water|house|friend|school|tree|sky|flower|bread|milk|mountain|sea|moon|star|love|teacher|cat|dog|rice|hand|eye|rain|fire|door|bright|woods|forest|good|to rest|man|sharp|peace|written character|flame|rock|many|to believe|to think|to forget|sound|autumn|to ask|between|to hear|birdcall|crowd|dust|tear|mum|to sit|field|mountain pass|river",
  ar: "كتاب|ماء|بيت|صديق|مدرسة|شجرة|سماء|زهرة|خبز|حليب|جبل|بحر|قمر|نجمة|حب|معلم|قطة|كلب|أرز|يد|عين|مطر|نار|باب|ساطع|أيكة|غابة|جيد|يستريح|رجل|حاد|سلام|حرف مكتوب|لهب|صخرة|كثير|يصدّق|يفكر|ينسى|صوت|خريف|يسأل|بين|يسمع|تغريد|حشد|غبار|دمعة|أمي|يجلس|حقل|ممر جبلي|نهر",
  ru: "книга|вода|дом|друг|школа|дерево|небо|цветок|хлеб|молоко|гора|море|луна|звезда|любовь|учитель|кошка|собака|рис|рука|глаз|дождь|огонь|дверь|светлый|роща|лес|хороший|отдыхать|мужчина|острый|покой|письменный знак|пламя|скала|много|верить|думать|забывать|звук|осень|спрашивать|между|слышать|птичий крик|толпа|пыль|слеза|мама|сидеть|поле|перевал|река",
  de: "Buch|Wasser|Haus|Freund|Schule|Baum|Himmel|Blume|Brot|Milch|Berg|Meer|Mond|Stern|Liebe|Lehrer|Katze|Hund|Reis|Hand|Auge|Regen|Feuer|Tür|hell|Gehölz|Wald|gut|ausruhen|Mann|spitz|Frieden|Schriftzeichen|Flamme|Fels|viele|glauben|denken|vergessen|Klang|Herbst|fragen|zwischen|hören|Vogelruf|Menge|Staub|Träne|Mama|sitzen|Feld|Bergpass|Fluss",
  fr: "livre|eau|maison|ami|école|arbre|ciel|fleur|pain|lait|montagne|mer|lune|étoile|amour|professeur|chat|chien|riz|main|œil|pluie|feu|porte|clair|bosquet|forêt|bon|se reposer|homme|pointu|paix|caractère écrit|flamme|rocher|beaucoup|croire|penser|oublier|son|automne|demander|entre|entendre|cri d’oiseau|foule|poussière|larme|maman|s’asseoir|champ|col|rivière",
  es: "libro|agua|casa|amigo|escuela|árbol|cielo|flor|pan|leche|montaña|mar|luna|estrella|amor|maestro|gato|perro|arroz|mano|ojo|lluvia|fuego|puerta|claro|arboleda|bosque|bueno|descansar|hombre|puntiagudo|paz|carácter escrito|llama|roca|muchos|creer|pensar|olvidar|sonido|otoño|preguntar|entre|oír|canto de ave|multitud|polvo|lágrima|mamá|sentarse|campo|puerto de montaña|río",
  it: "libro|acqua|casa|amico|scuola|albero|cielo|fiore|pane|latte|montagna|mare|luna|stella|amore|insegnante|gatto|cane|riso|mano|occhio|pioggia|fuoco|porta|luminoso|boschetto|foresta|buono|riposare|uomo|appuntito|pace|carattere scritto|fiamma|roccia|molti|credere|pensare|dimenticare|suono|autunno|chiedere|tra|udire|verso d’uccello|folla|polvere|lacrima|mamma|sedersi|campo|passo montano|fiume",
  ja: "本|水|家|友達|学校|木|空|花|パン|牛乳|山|海|月|星|愛|先生|猫|犬|米|手|目|雨|火|ドア|明るい|林|森|良い|休む|男|とがった|安らぎ|文字|炎|岩|多い|信じる|思う|忘れる|音|秋|尋ねる|間|聞く|鳴く|群衆|ほこり|涙|お母さん|座る|畑|峠|川",
  pt: "livro|água|casa|amigo|escola|árvore|céu|flor|pão|leite|montanha|mar|lua|estrela|amor|professor|gato|cachorro|arroz|mão|olho|chuva|fogo|porta|claro|bosque|floresta|bom|descansar|homem|pontiagudo|paz|caractere escrito|chama|rocha|muitos|acreditar|pensar|esquecer|som|outono|perguntar|entre|ouvir|canto de ave|multidão|poeira|lágrima|mamãe|sentar-se|campo|passo de montanha|rio",
  nl: "boek|water|huis|vriend|school|boom|lucht|bloem|brood|melk|berg|zee|maan|ster|liefde|leraar|kat|hond|rijst|hand|oog|regen|vuur|deur|helder|bosje|bos|goed|rusten|man|scherp|vrede|schriftteken|vlam|rots|veel|geloven|denken|vergeten|geluid|herfst|vragen|tussen|horen|vogelroep|menigte|stof|traan|mama|zitten|akker|bergpas|rivier",
  ko: "책|물|집|친구|학교|나무|하늘|꽃|빵|우유|산|바다|달|별|사랑|선생님|고양이|개|쌀|손|눈|비|불|문|밝다|수풀|숲|좋다|쉬다|남자|뾰족하다|평안|글자|불꽃|바위|많다|믿다|생각하다|잊다|소리|가을|묻다|사이|듣다|새 울음|군중|먼지|눈물|엄마|앉다|밭|고개|강",
  zh: "书|水|房子|朋友|学校|树|天空|花|面包|牛奶|山|海|月亮|星星|爱|老师|猫|狗|米|手|眼睛|雨|火|门|明亮|树林|森林|好|休息|男人|尖|平安|汉字|火焰|岩石|多|相信|思考|忘记|声音|秋天|问|之间|听闻|鸟鸣|人群|尘土|眼泪|妈妈|坐|旱田|山口|河",
};
export function scriptT(locale: string): ScriptStr {
  return S[locale] ?? S.en;
}
export const scriptGloss = (locale: string, concept: number) => (GLOSS[locale] ?? GLOSS.en).split('|')[concept];
